import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/rate-limit", () => ({ takeRateLimitToken: vi.fn(async () => true) }));
vi.mock("@/lib/turnstile/verify", () => ({ verifyTurnstileToken: vi.fn(async () => true) }));
vi.mock("@/lib/crm/capture", () => ({ captureCrmLead: vi.fn(async () => "captured-key") }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
const net = vi.hoisted(() => ({ deliverWithSafetyNet: vi.fn() }));
vi.mock("@/lib/delivery-safety-net", () => net);
import { POST as callback } from "@/app/api/callback/route";
import { POST as contact } from "@/app/api/contact/route";
import { POST as intake } from "@/app/api/intake/route";

const request = (route: string, fields: Record<string, unknown>) =>
  ({
    url: `https://www.chaoticallyorganizedai.com/api/${route}`,
    headers: { get: (n: string) => (({ origin: "https://www.chaoticallyorganizedai.com", "content-type": "application/json" } as Record<string, string>)[n.toLowerCase()] ?? null) },
    json: async () => fields
  }) as unknown as Request;

const contactBody = { first_name: "T", business_name: "E", phone: "6615550100", email: "t@example.com", business_website: "none", sms_consent: "no" };
const intakeBody = { ...contactBody, form_type: "diagnostic_intake", industry: "trades", website_type: "none" };
const callbackBody = { first_name: "T", phone: "6615550100" };

describe.each([
  ["contact", contact, contactBody],
  ["intake", intake, intakeBody],
  ["callback", callback, callbackBody]
] as const)("%s route and the safety net", (name, handler, body) => {
  beforeEach(() => { vi.stubEnv("NODE_ENV", "production"); vi.stubEnv("COAI_IDEMPOTENT_DELIVERY_ENABLED", "false"); net.deliverWithSafetyNet.mockReset(); });
  afterEach(() => vi.unstubAllEnvs());

  it("answers {ok:true} for a normal delivery", async () => {
    net.deliverWithSafetyNet.mockResolvedValue({ queued: false });
    const response = await handler(request(name, body));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
  });

  it("answers {ok:true, queued:true} when the submission was saved for replay", async () => {
    net.deliverWithSafetyNet.mockResolvedValue({ queued: true });
    const response = await handler(request(name, body));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, queued: true });
  });

  it("still tells the visitor when it could neither deliver nor save", async () => {
    net.deliverWithSafetyNet.mockRejectedValue(new Error("provider down"));
    const response = await handler(request(name, body));
    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(await response.json()).not.toHaveProperty("ok");
  });
});
