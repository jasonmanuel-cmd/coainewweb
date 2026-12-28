import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/utils/rate-limit", () => ({ takeRateLimitToken: vi.fn(async () => true) }));
vi.mock("@/lib/turnstile/verify", () => ({ verifyTurnstileToken: vi.fn(async () => true) }));
vi.mock("@/lib/crm/capture", () => ({ captureCrmLead: vi.fn(async () => "captured-key") }));
vi.mock("@/lib/crm/notifications", () => ({ deliverCapturedForm: vi.fn(async () => undefined) }));
vi.mock("@/lib/delivery-queue", () => ({ queueAvailable: () => false, dueCount: vi.fn(), enqueueDelivery: vi.fn(), replayDueDeliveries: vi.fn() }));
vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn(), captureMessage: vi.fn() }));
import { POST as callback } from "@/app/api/callback/route";
import { deliverCapturedForm } from "@/lib/crm/notifications";
import { ownerAlertEnabled, ownerAlertMessage, sendOwnerLeadAlert } from "@/lib/owner-alert";

function request(route: string, fields: Record<string, unknown>) {
  return {
    url: `https://www.chaoticallyorganizedai.com/api/${route}`,
    headers: { get: (name: string) => (({ origin: "https://www.chaoticallyorganizedai.com", "content-type": "application/json" } as Record<string, string>)[name.toLowerCase()] ?? null) },
    json: async () => fields
  } as unknown as Request;
}

const resendCalls = (fetchMock: ReturnType<typeof vi.fn>) =>
  fetchMock.mock.calls.filter(([url]) => String(url) === "https://api.resend.com/emails");

describe("owner lead alert", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("COAI_CRM_ENABLED", "true");
    vi.stubEnv("COAI_IDEMPOTENT_DELIVERY_ENABLED", "false");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("COAI_OWNER_ALERT_FROM", "COAI Leads <leads@example.com>");
    vi.stubEnv("COAI_OWNER_ALERT_ENABLED", "true");
    fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => { vi.clearAllMocks(); vi.restoreAllMocks(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("is off unless switched on with a key and a sender", () => {
    expect(ownerAlertEnabled()).toBe(true);
    vi.stubEnv("COAI_OWNER_ALERT_ENABLED", "");
    expect(ownerAlertEnabled()).toBe(false);
    vi.stubEnv("COAI_OWNER_ALERT_ENABLED", "true");
    vi.stubEnv("COAI_OWNER_ALERT_FROM", "");
    vi.stubEnv("COAI_AUTOREPLY_FROM", "");
    expect(ownerAlertEnabled()).toBe(false);
    vi.stubEnv("COAI_AUTOREPLY_FROM", "COAI <hello@example.com>");
    expect(ownerAlertEnabled()).toBe(true);
  });

  it("puts the lead's details in a plain message with a one-line subject", () => {
    const { subject, text } = ownerAlertMessage("intake", { business_name: "Webb\r\n& Son", first_name: "Pat", phone: "6615550100", missed_calls: "5" }, new Date("2026-12-27T20:00:00Z"));
    expect(subject).toBe("New COAI lead (intake): Webb & Son");
    expect(text).toContain("Phone: 6615550100");
    expect(text).toContain("Missed calls / week: 5");
    expect(text).toContain("Dec 27, 2026");
  });

  it("emails the owner and sets reply-to only for a real address", async () => {
    await sendOwnerLeadAlert("contact", { first_name: "Pat", email: "pat@example.com" });
    const [, init] = resendCalls(fetchMock)[0];
    const body = JSON.parse(String((init as RequestInit).body));
    expect(body.to).toEqual(["chaoticallyorganizedai@gmail.com"]);
    expect(body.reply_to).toBe("pat@example.com");
    fetchMock.mockClear();
    await sendOwnerLeadAlert("callback", { first_name: "Pat", email: "" });
    expect(JSON.parse(String((resendCalls(fetchMock)[0][1] as RequestInit).body))).not.toHaveProperty("reply_to");
  });

  it("never throws when the provider refuses or is unreachable", async () => {
    fetchMock.mockResolvedValueOnce(new Response("no", { status: 403 }));
    await expect(sendOwnerLeadAlert("intake", { first_name: "Pat" })).resolves.toBeUndefined();
    fetchMock.mockRejectedValueOnce(new Error("down"));
    await expect(sendOwnerLeadAlert("intake", { first_name: "Pat" })).resolves.toBeUndefined();
  });

  it("alerts the owner from the callback route even when Formspree delivery fails", async () => {
    vi.mocked(deliverCapturedForm).mockRejectedValueOnce(new Error("formspree down"));
    const response = await callback(request("callback", { first_name: "Sam", phone: "6615550100" }));
    expect(response.status).toBeGreaterThanOrEqual(500);
    expect(resendCalls(fetchMock)).toHaveLength(1);
  });

  it("sends nothing when switched off", async () => {
    vi.stubEnv("COAI_OWNER_ALERT_ENABLED", "false");
    expect((await callback(request("callback", { first_name: "Sam", phone: "6615550100" }))).status).toBe(200);
    expect(resendCalls(fetchMock)).toHaveLength(0);
  });
});
