import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/rate-limit", () => ({ takeRateLimitToken: vi.fn(async () => true) }));
vi.mock("@/lib/turnstile/verify", () => ({ verifyTurnstileToken: vi.fn(async () => true) }));
vi.mock("@/lib/crm/capture", () => ({ captureCrmLead: vi.fn(async () => "captured-key") }));
vi.mock("@/lib/crm/notifications", () => ({ deliverCapturedForm: vi.fn(async () => undefined) }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

import { POST as review } from "@/app/api/review/route";
import sitemap from "@/app/sitemap";
import { captureCrmLead } from "@/lib/crm/capture";
import { deliverCapturedForm } from "@/lib/crm/notifications";
import { VIDEO_REVIEWS, WRITTEN_REVIEWS, GOOGLE_REVIEWS_URL } from "@/lib/reviews";
import { CLIENT_REVIEWS } from "@/lib/schema";
import { GOOGLE_BUSINESS_PROFILE_URL, SITE_URL } from "@/lib/site";
import { testimonialSchema } from "@/lib/validators/testimonial";
import { takeRateLimitToken } from "@/lib/utils/rate-limit";
import { verifyTurnstileToken } from "@/lib/turnstile/verify";

const read = (...p: string[]) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");

const valid = {
  name: "Marisol Vega",
  business: "Vega Hauling",
  built: "A new site with tap-to-call and a text-back when a call is missed.",
  changed: "I stopped losing jobs to voicemail on the days I am under a truck.",
  quote: "People find me and book without me answering the phone. That changed my week.",
  publish_ok: "yes",
  name_ok: "yes"
};

function request(body: Record<string, unknown>, overrides: { origin?: string | null; contentType?: string } = {}) {
  const origin = overrides.origin === undefined ? "https://www.chaoticallyorganizedai.com" : overrides.origin;
  const contentType = overrides.contentType ?? "application/json";
  return {
    url: "https://www.chaoticallyorganizedai.com/api/review",
    headers: {
      get: (name: string) =>
        ({ origin, "content-type": contentType } as Record<string, string | null>)[name.toLowerCase()] ?? null
    },
    json: async () => body
  } as unknown as Request;
}

describe("testimonial validator", () => {
  it("accepts a complete answer and defaults anonymous publishing", () => {
    const parsed = testimonialSchema.parse(valid);
    expect(parsed.name_ok).toBe("yes");
    expect(testimonialSchema.parse({ ...valid, name_ok: undefined }).name_ok).toBe("no");
    expect(parsed.highlights).toEqual([]);
  });

  it("refuses a submission without publishing permission", () => {
    expect(testimonialSchema.safeParse({ ...valid, publish_ok: "no" }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...valid, publish_ok: undefined }).success).toBe(false);
  });

  it("refuses a quote too short to be worth quoting", () => {
    expect(testimonialSchema.safeParse({ ...valid, quote: "Great." }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...valid, changed: "Fine." }).success).toBe(false);
  });
});

describe("review route", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("COAI_CRM_ENABLED", "true");
    vi.stubEnv("COAI_IDEMPOTENT_DELIVERY_ENABLED", "false");
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("stores the answer and records the permission it was given", async () => {
    const response = await review(request({ ...valid, highlights: ["The website itself"] }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });

    const fields = vi.mocked(captureCrmLead).mock.calls[0][1];
    expect(fields).toMatchObject({
      form_type: "testimonial",
      business_name: "Vega Hauling",
      publish_permission: "yes",
      name_permission: "yes",
      highlights: "The website itself"
    });
    expect(fields).not.toHaveProperty("turnstileToken");
    expect(deliverCapturedForm).toHaveBeenCalledOnce();
  });

  it("never stores or delivers a submission that refused permission", async () => {
    const response = await review(request({ ...valid, publish_ok: "no" }));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toContain("completely fine");
    expect(captureCrmLead).not.toHaveBeenCalled();
    expect(deliverCapturedForm).not.toHaveBeenCalled();
  });

  it.each(["company", "contact_reference"])("rejects a filled %s trap without a receipt", async (field) => {
    const response = await review(request({ ...valid, [field]: "autofill" }));
    expect(response.status).toBe(400);
    expect(await response.json()).not.toHaveProperty("ok");
    expect(captureCrmLead).not.toHaveBeenCalled();
  });

  it("rejects a wrong content type, a foreign origin and a failed verification", async () => {
    expect((await review(request(valid, { contentType: "text/plain" }))).status).toBe(415);
    expect((await review(request(valid, { origin: "https://spam.example" }))).status).toBe(403);
    vi.mocked(verifyTurnstileToken).mockResolvedValueOnce(false);
    expect((await review(request(valid))).status).toBe(400);
    expect(captureCrmLead).not.toHaveBeenCalled();
  });

  it("rate limits a client who keeps resubmitting", async () => {
    vi.mocked(takeRateLimitToken).mockResolvedValueOnce(false);
    expect((await review(request(valid))).status).toBe(429);
    expect(takeRateLimitToken).toHaveBeenCalledWith(expect.stringContaining("review:"), 4, 60_000);
  });
});

describe("published reviews", () => {
  it("shows exactly the quotes already on the site, so nothing drifts", () => {
    expect(WRITTEN_REVIEWS).toBe(CLIENT_REVIEWS);
    expect(WRITTEN_REVIEWS.length).toBeGreaterThanOrEqual(6);
    for (const review of WRITTEN_REVIEWS) {
      expect(review.body.length).toBeGreaterThan(40);
      expect(review.author.length).toBeGreaterThan(0);
    }
  });

  it("renders no video section until a real video file exists", () => {
    expect(VIDEO_REVIEWS).toEqual([]);
    const page = read("app", "reviews", "page.tsx");
    expect(page).toContain("{VIDEO_REVIEWS.length > 0 ?");
    // A video entry must point at a file we control, not a third-party player.
    expect(page).toContain('preload="none"');
  });

  it("links the Google profile and the intake form from the page", () => {
    const page = read("app", "reviews", "page.tsx");
    expect(GOOGLE_REVIEWS_URL).toBe(GOOGLE_BUSINESS_PROFILE_URL);
    expect(page).toContain("GOOGLE_BUSINESS_PROFILE_URL");
    expect(page).toContain('href="/review"');
    expect(page).toContain("<LocalHero");
    expect(page).toContain("<ClosingCta");
  });

  it("publishes no self-serving review markup", () => {
    const page = read("app", "reviews", "page.tsx");
    expect(page).not.toContain("AggregateRating");
    expect(page).not.toContain('"@type": "Review"');
  });
});

describe("the form we send clients", () => {
  const page = read("app", "review", "page.tsx");
  const form = read("components", "forms", "TestimonialForm.tsx");

  it("is a link a client can open without an account, kept out of search", () => {
    expect(page).toContain("robots: { index: false, follow: false }");
    expect(page).toContain("<TestimonialForm />");
    expect(page).not.toContain("sign in");
    expect(page).not.toContain("Create account");
  });

  it("asks for permission in the form itself and posts to the guarded route", () => {
    expect(form).toContain('name="publish_ok"');
    expect(form).toContain("required");
    expect(form).toContain('fetch("/api/review"');
    expect(form).toContain("submissionIdentity(\"testimonial\")");
    expect(form).toContain("AbortSignal.timeout(25_000)");
    expect(form).toContain("<TurnstileField");
  });

  it("shows the rules and a way out if the client is unhappy", () => {
    expect(page).toContain("REVIEW_RULES");
    expect(page).toContain("We would rather fix it than");
    expect(read("lib", "reviews.ts")).toContain("You can withdraw it later");
  });
});

describe("review asks after a submission", () => {
  it("offers the testimonial and Google links on the thank-you page", () => {
    const page = read("app", "thank-you", "page.tsx");
    expect(page).toContain('href="/review"');
    expect(page).toContain("GOOGLE_BUSINESS_PROFILE_URL");
  });

  it("offers the same on the diagnostic confirmation page", () => {
    const page = read("app", "intake", "confirmation", "page.tsx");
    expect(page).toContain('href="/review"');
    expect(page).toContain("GOOGLE_BUSINESS_PROFILE_URL");
  });
});

describe("indexing", () => {
  it("publishes /reviews and keeps the client form out of the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${SITE_URL}/reviews`);
    expect(urls).not.toContain(`${SITE_URL}/review`);
  });

  it("links the page from the footer", () => {
    expect(read("components", "revamp", "RevampFooter.tsx")).toContain('href="/reviews"');
  });
});
