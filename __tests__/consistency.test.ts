import { describe, it, expect } from "vitest";
import { analyzeHtml } from "@/lib/scan/analyze";
import { extractNap, normalizePhone } from "@/lib/scan/nap";
import { checkConsistency, normalizeName, splitGoogleAddress } from "@/lib/prospect/consistency";
import { assessProspect } from "@/lib/prospect/assess";
import type { Prospect } from "@/lib/prospect/places";
import type { ScanReport } from "@/lib/scan/deep-scan";

const prospect: Prospect = { placeId: "p", name: "Joe's Roofing LLC", address: "1234 Main Street, Bakersfield, CA 93301, USA", phone: "(661) 555-0100", website: "https://joesroofing.com", websiteKind: "own", rating: 4.8, reviewCount: 90, mapsUrl: "", status: "OPERATIONAL" };

function scanOf(html: string): ScanReport {
  const onPage = analyzeHtml(html);
  return { url: "https://joesroofing.com/", finalUrl: "https://joesroofing.com/", reachable: true, https: true, platform: "custom", platformLabel: "Custom", robots: { present: true, sitemaps: [], blocksAll: false, blockedAiCrawlers: [], url: "" }, llmsTxt: true, sitemap: true, onPage, findings: [], scores: { seo: 90, aeo: 90, geo: 90, overall: 90 }, scannedAt: "" };
}
const ids = (html: string) => Object.fromEntries(checkConsistency(prospect, scanOf(html)).map((c) => [c.id, c.status]));

describe("normalizers", () => {
  it("normalizes phones and names", () => {
    expect(normalizePhone("+1 (661) 555-0100")).toBe("6615550100");
    expect(normalizePhone("555-0100")).toBe("");
    expect(normalizeName("Joe's Roofing, LLC")).toBe(normalizeName("joes roofing"));
  });
  it("splits a Google address", () => expect(splitGoogleAddress("1234 Main Street, Bakersfield, CA 93301, USA")).toEqual({ street: "1234 main st", zip: "93301" }));
});

describe("extractNap", () => {
  it("reads schema, tel links and visible text", () => {
    const html = `<html><title>Joe's Roofing</title><script type="application/ld+json">{"@type":"Roofing","name":"Joe's Roofing","telephone":"+1-661-555-0100","address":{"streetAddress":"1234 Main St","postalCode":"93301"}}</script><body><h1>Joe's Roofing</h1><a href="tel:6615550199">call</a> Visit 1234 Main Street, Bakersfield 93301</body></html>`;
    const n = analyzeHtml(html).nap;
    expect(n.schemaName).toBe("Joe's Roofing");
    expect(n.phones).toEqual(expect.arrayContaining(["6615550100", "6615550199"]));
    expect(n.addresses.some((a) => a.startsWith("1234 main"))).toBe(true);
    expect(n.zips).toContain("93301");
    expect(extractNap("", [], "").phones).toEqual([]);
  });
});

describe("checkConsistency", () => {
  it("matches when homepage agrees with Google", () => {
    const r = ids(`<html><title>Joe's Roofing | Bakersfield</title><body><h1>Joe's Roofing</h1>Call (661) 555-0100. 1234 Main St, Bakersfield</body></html>`);
    expect(r).toMatchObject({ phone: "match", name: "match", address: "match" });
  });
  it("flags a different phone and address", () => {
    const r = ids(`<html><title>Joe's Roofing</title><body>Call 661-555-0999. 77 Oak Avenue, Bakersfield</body></html>`);
    expect(r).toMatchObject({ phone: "mismatch", address: "mismatch" });
  });
  it("reports missing, not mismatch, when the site shows nothing", () => {
    const r = ids(`<html><title>Joe's Roofing</title><body>Welcome</body></html>`);
    expect(r).toMatchObject({ phone: "missing", address: "missing" });
  });
  it("flags a structured-data phone that disagrees with Google", () => {
    const r = ids(`<html><title>Joe's Roofing</title><script type="application/ld+json">{"@type":"Roofing","telephone":"661-555-0777"}</script></html>`);
    expect(r["schema-phone"]).toBe("mismatch");
  });
  it("returns nothing when the site did not load", () => {
    expect(checkConsistency(prospect, { ...scanOf("<html></html>"), reachable: false })).toEqual([]);
    expect(checkConsistency(prospect, null)).toEqual([]);
  });
});

describe("assessProspect with consistency", () => {
  it("adds evidence-backed reasons for mismatches", () => {
    const a = assessProspect(prospect, scanOf(`<html><title>Joe's Roofing</title><body>Call 661-555-0999. 77 Oak Avenue</body></html>`));
    const codes = a.reasons.map((r) => r.code);
    expect(codes).toEqual(expect.arrayContaining(["inconsistent-phone", "inconsistent-address"]));
    expect(a.consistency.length).toBeGreaterThan(0);
  });
  it("adds none when everything agrees", () => {
    const a = assessProspect(prospect, scanOf(`<html><title>Joe's Roofing</title><body>(661) 555-0100 1234 Main St</body></html>`));
    expect(a.reasons.filter((r) => r.code.startsWith("inconsistent"))).toEqual([]);
  });
});
