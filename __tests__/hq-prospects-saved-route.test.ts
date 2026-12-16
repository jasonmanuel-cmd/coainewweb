// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";
import { PublicError } from "@/lib/public-error";

const requireHqOwner = vi.fn();
const saveProspect = vi.fn();
const updateProspect = vi.fn();
vi.mock("@/lib/crm/auth", () => ({ requireHqOwner: () => requireHqOwner() }));
vi.mock("@/lib/crm/prospect-store", async (orig) => ({
  ...(await orig<typeof import("@/lib/crm/prospect-store")>()),
  saveProspect: (...a: unknown[]) => saveProspect(...a),
  updateProspect: (...a: unknown[]) => updateProspect(...a),
  listProspects: async () => []
}));
import { GET, PATCH, POST } from "@/app/api/hq/prospects/saved/route";

const send = (method: string, body: unknown) => new Request("http://localhost/api/hq/prospects/saved", { method, headers: { "content-type": "application/json", origin: "http://localhost" }, body: JSON.stringify(body) });
const valid = { place_id: "p1", name: "Joe", score: 50, suggested_offers: ["presence"] };

beforeEach(() => {
  requireHqOwner.mockReset().mockResolvedValue(undefined);
  saveProspect.mockReset().mockImplementation(async (p) => ({ ...p, status: "new" }));
  updateProspect.mockReset().mockResolvedValue(true);
});

describe("/api/hq/prospects/saved", () => {
  it("is owner-only on every method", async () => {
    requireHqOwner.mockRejectedValue(new PublicError("Sign in to your owner account.", 401));
    expect((await GET(new Request("http://localhost/api/hq/prospects/saved"))).status).toBe(401);
    expect((await POST(send("POST", valid))).status).toBe(401);
    expect((await PATCH(send("PATCH", { place_id: "p1", status: "skip" }))).status).toBe(401);
    expect(saveProspect).not.toHaveBeenCalled();
    expect(updateProspect).not.toHaveBeenCalled();
  });
  it("saves a valid prospect", async () => {
    const res = await POST(send("POST", valid));
    expect(res.status).toBe(200);
    expect(saveProspect).toHaveBeenCalledWith(expect.objectContaining({ place_id: "p1", score: 50 }));
  });
  it("rejects bad input and unknown offers or statuses", async () => {
    expect((await POST(send("POST", { ...valid, score: 500 }))).status).toBe(400);
    expect((await POST(send("POST", { ...valid, suggested_offers: ["free-money"] }))).status).toBe(400);
    expect((await PATCH(send("PATCH", { place_id: "p1", status: "emailed" }))).status).toBe(400);
  });
  it("404s when the prospect does not exist", async () => {
    updateProspect.mockResolvedValue(false);
    expect((await PATCH(send("PATCH", { place_id: "zz", status: "skip" }))).status).toBe(404);
  });
  it("blocks cross-site writes", async () => {
    const evil = new Request("http://localhost/api/hq/prospects/saved", { method: "POST", headers: { "content-type": "application/json", origin: "https://evil.example" }, body: JSON.stringify(valid) });
    expect((await POST(evil)).status).toBe(403);
  });
});
