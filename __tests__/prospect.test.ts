import { describe, it, expect, afterEach, vi } from "vitest";
import { assessProspect } from "@/lib/prospect/assess";
import { classifyWebsite, normalizePlace, searchPlaces, type Prospect } from "@/lib/prospect/places";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const base: Prospect = { placeId: "p1", name: "Joe's Roofing", address: "1 Main St", phone: "(661) 555-0100", website: "https://joesroofing.com", websiteKind: "own", rating: 4.8, reviewCount: 120, mapsUrl: "", status: "OPERATIONAL" };

describe("classifyWebsite", () => {
  it("separates owned sites from social pages", () => {
    expect(classifyWebsite("")).toBe("none");
    expect(classifyWebsite("https://www.facebook.com/joesroofing")).toBe("social");
    expect(classifyWebsite("https://joes.business.site/")).toBe("social");
    expect(classifyWebsite("https://joesroofing.com")).toBe("own");
    expect(classifyWebsite("https://notfacebook.com")).toBe("own");
  });
});

describe("normalizePlace", () => {
  it("maps the Places response and drops entries without id or name", () => {
    expect(normalizePlace({ id: "a", displayName: { text: "A" }, websiteUri: "https://a.com", userRatingCount: 3 })?.reviewCount).toBe(3);
    expect(normalizePlace({ displayName: { text: "A" } })).toBeNull();
  });
});

describe("assessProspect", () => {
  it("ranks a business with no website and no phone highest, citing evidence", () => {
    const a = assessProspect({ ...base, website: "", websiteKind: "none", phone: "", reviewCount: 2, rating: 5 });
    expect(a.reasons.map((r) => r.code)).toEqual(expect.arrayContaining(["no-website", "no-phone", "few-reviews"]));
    expect(a.reasons.every((r) => r.evidence.length > 5)).toBe(true);
    expect(a.suggestedOffers).toEqual(expect.arrayContaining(["presence", "missed-call"]));
    expect(a.score).toBeGreaterThan(60);
  });
  it("gives a healthy, reviewed business a low score", () => {
    expect(assessProspect(base).score).toBe(0);
  });
  it("flags a poor reputation only with enough reviews", () => {
    expect(assessProspect({ ...base, rating: 2.9, reviewCount: 40 }).reasons[0].code).toBe("poor-reputation");
    expect(assessProspect({ ...base, rating: 2.9, reviewCount: 3 }).reasons.map((r) => r.code)).not.toContain("poor-reputation");
  });
  it("flags a site that did not load", () => {
    const scan = { reachable: false, url: "https://joesroofing.com/", findings: [], scores: { seo: 0, aeo: 0, geo: 0, overall: 0 }, platform: "custom", platformLabel: "x" } as never;
    expect(assessProspect(base, scan).reasons[0].code).toBe("site-down");
  });
});

describe("searchPlaces", () => {
  it("fails clearly without a key", async () => {
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "");
    await expect(searchPlaces("roofer")).rejects.toThrow(/GOOGLE_PLACES_API_KEY/);
  });
  it("sends the field mask and key, and parses places", async () => {
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "test-key");
    const spy = vi.fn(async () => new Response(JSON.stringify({ places: [{ id: "x", displayName: { text: "X Co" } }] }), { status: 200 }));
    vi.stubGlobal("fetch", spy);
    const out = await searchPlaces("roofer in Bakersfield");
    expect(out[0].name).toBe("X Co");
    const init = (spy.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect((init.headers as Record<string, string>)["x-goog-fieldmask"]).toContain("places.websiteUri");
  });
});
