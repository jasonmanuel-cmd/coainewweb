import { describe, it, expect, vi, beforeEach } from "vitest";
import { PublicError } from "@/lib/public-error";

const requireHqOwner = vi.fn();
const searchPlaces = vi.fn();
vi.mock("@/lib/crm/auth", () => ({ requireHqOwner: () => requireHqOwner() }));
vi.mock("@/lib/prospect/places", async (orig) => ({ ...(await orig<typeof import("@/lib/prospect/places")>()), searchPlaces: (...a: unknown[]) => searchPlaces(...a) }));
vi.mock("@/lib/scan/deep-scan", () => ({ deepScan: vi.fn(async () => { throw new Error("no network in tests"); }) }));

import { POST } from "@/app/api/hq/prospects/route";

const req = (body: unknown) => new Request("http://localhost/api/hq/prospects", { method: "POST", headers: { "content-type": "application/json", origin: "http://localhost" }, body: JSON.stringify(body) });

beforeEach(() => {
  requireHqOwner.mockReset();
  searchPlaces.mockReset();
});

describe("POST /api/hq/prospects", () => {
  it("refuses signed-out callers before searching", async () => {
    requireHqOwner.mockRejectedValue(new PublicError("Sign in to your owner account.", 401));
    const res = await POST(req({ query: "roofer" }));
    expect(res.status).toBe(401);
    expect(searchPlaces).not.toHaveBeenCalled();
  });
  it("rejects a too-short query", async () => {
    requireHqOwner.mockResolvedValue(undefined);
    expect((await POST(req({ query: "a" }))).status).toBe(400);
  });
  it("returns ranked results and skips closed businesses", async () => {
    requireHqOwner.mockResolvedValue(undefined);
    const mk = (id: string, over = {}) => ({ placeId: id, name: id, address: "", phone: "1", website: "", websiteKind: "none", rating: 5, reviewCount: 50, mapsUrl: "", status: "OPERATIONAL", ...over });
    searchPlaces.mockResolvedValue([mk("healthy", { website: "https://h.com", websiteKind: "own" }), mk("nosite"), mk("closed", { status: "CLOSED_PERMANENTLY" })]);
    const body = await (await POST(req({ query: "roofer", area: "Bakersfield" }))).json();
    expect(body.results.map((r: { placeId: string }) => r.placeId)).toEqual(["nosite", "healthy"]);
    expect(searchPlaces).toHaveBeenCalledWith("roofer in Bakersfield");
  });
});
