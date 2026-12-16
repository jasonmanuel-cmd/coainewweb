import { describe, it, expect, afterEach, vi } from "vitest";

// Hermetic DNS: public names resolve to a public IP; "rebind.test" resolves to a private one.
vi.mock("node:dns/promises", () => ({
  lookup: async (host: string) => (host === "rebind.test" ? [{ address: "10.0.0.5", family: 4 }] : [{ address: "93.184.216.34", family: 4 }])
}));
import { analyzeHtml, detectPlatform, parseRobots } from "@/lib/scan/analyze";
import { buildFindings, deepScan, scoreFindings } from "@/lib/scan/deep-scan";

afterEach(() => {
  vi.unstubAllGlobals();
});

const WP = `<html lang="en"><head><title>Joe's Plumbing</title><meta name="generator" content="WordPress 6.4"><link href="/wp-content/themes/x.css"></head><body><h1>Plumber</h1><a href="tel:+16615550100">Call</a></body></html>`;
const WIX = `<html><head><title>x</title><script src="https://static.parastorage.com/a.js"></script></head></html>`;

describe("detectPlatform", () => {
  it("finds WordPress", () => expect(detectPlatform(WP)).toBe("wordpress"));
  it("finds Wix", () => expect(detectPlatform(WIX)).toBe("wix"));
  it("finds Next.js by asset path", () => expect(detectPlatform(`<script src="/_next/static/a.js">`)).toBe("nextjs"));
  it("falls back to custom", () => expect(detectPlatform("<html></html>")).toBe("custom"));
});

describe("parseRobots", () => {
  it("reads sitemaps and AI blocks", () => {
    const r = parseRobots("User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nAllow: /\nSitemap: https://a.com/sitemap.xml");
    expect(r.blockedAiCrawlers).toEqual(["GPTBot"]);
    expect(r.blocksAll).toBe(false);
    expect(r.sitemaps).toEqual(["https://a.com/sitemap.xml"]);
  });
  it("detects a blanket block", () => expect(parseRobots("User-agent: *\nDisallow: /").blocksAll).toBe(true));
  it("treats Disallow: with no path as allow", () => expect(parseRobots("User-agent: *\nDisallow:").blocksAll).toBe(false));
  it("handles shared agent groups", () => expect(parseRobots("User-agent: GPTBot\nUser-agent: ClaudeBot\nDisallow: /").blockedAiCrawlers).toEqual(["GPTBot", "ClaudeBot"]));
});

describe("analyzeHtml", () => {
  it("reads LocalBusiness JSON-LD completeness", () => {
    const html = `<script type="application/ld+json">{"@context":"https://schema.org","@type":"Plumber","address":{},"telephone":"1"}</script>`;
    const p = analyzeHtml(html);
    expect(p.hasLocalBusinessSchema).toBe(true);
    expect(p.schemaHasAddress && p.schemaHasPhone).toBe(true);
    expect(p.schemaHasHours).toBe(false);
  });
  it("survives malformed JSON-LD", () => expect(analyzeHtml(`<script type="application/ld+json">{bad</script>`).jsonLdTypes).toEqual([]));
});

describe("findings", () => {
  const base = { reachable: true, https: true, platform: "custom" as const, robots: { present: true, sitemaps: [], blocksAll: false, blockedAiCrawlers: [] }, llmsTxt: true, sitemap: true };
  it("flags an unreachable site and stops", () => {
    const f = buildFindings({ ...base, reachable: false, onPage: null });
    expect(f.map((x) => x.id)).toEqual(["unreachable"]);
  });
  it("flags a bare WordPress page", () => {
    const f = buildFindings({ ...base, platform: "wordpress", onPage: analyzeHtml(WP) });
    const ids = f.map((x) => x.id);
    expect(ids).toContain("no-localbusiness-schema");
    expect(ids).toContain("no-meta-desc");
    expect(ids).not.toContain("no-tel");
    expect(scoreFindings(f).overall).toBeLessThan(100);
  });
  it("every finding carries evidence and a fix", () => {
    for (const x of buildFindings({ ...base, onPage: analyzeHtml("<html></html>") })) {
      expect(x.evidence.length).toBeGreaterThan(5);
      expect(x.fix.length).toBeGreaterThan(5);
    }
  });
});

describe("deepScan", () => {
  it("rejects loopback targets before any fetch", async () => {
    const spy = vi.fn();
    vi.stubGlobal("fetch", spy);
    await expect(deepScan("http://127.0.0.1/")).rejects.toThrow();
    expect(spy).not.toHaveBeenCalled();
  });
  it("treats an HTML soft-404 at /robots.txt as missing and refuses redirects to private hosts", async () => {
    const res = (body: string, status = 200, headers: Record<string, string> = {}) => new Response(body, { status, headers });
    vi.stubGlobal("fetch", vi.fn(async (u: string) => {
      if (u.endsWith("/robots.txt")) return res("<html><body>Not found</body></html>");
      if (u.endsWith("/llms.txt")) return res("", 404);
      if (u.endsWith("/sitemap.xml")) return res("", 302, { location: "http://169.254.169.254/x" });
      return res(WP);
    }));
    const r = await deepScan("example.com");
    expect(r.robots.present).toBe(false);
    expect(r.sitemap).toBe(false);
    expect(r.platform).toBe("wordpress");
  });
  it("refuses a public-looking name that resolves to a private address", async () => {
    const spy = vi.fn();
    vi.stubGlobal("fetch", spy);
    const r = await deepScan("rebind.test");
    expect(r.reachable).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
});
