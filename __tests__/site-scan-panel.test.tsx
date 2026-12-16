import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteScanPanel } from "@/components/revamp/SiteScanPanel";
import { analyzeHtml } from "@/lib/scan/analyze";
import { buildFindings, scoreFindings, type ScanReport } from "@/lib/scan/deep-scan";

function report(): ScanReport {
  const robots = { present: false, sitemaps: [], blocksAll: false, blockedAiCrawlers: [] };
  const onPage = analyzeHtml("<html><head><title>Joe</title></head><body>hi</body></html>");
  const findings = buildFindings({ reachable: true, https: true, platform: "wix", robots, llmsTxt: false, sitemap: false, onPage });
  return { url: "https://joe.com/", finalUrl: "https://www.joe.com/", reachable: true, https: true, platform: "wix", platformLabel: "Wix", robots: { ...robots, url: "https://www.joe.com/robots.txt" }, llmsTxt: false, sitemap: false, onPage, findings, scores: scoreFindings(findings), scannedAt: "2026-01-01T00:00:00Z" };
}

describe("SiteScanPanel", () => {
  const html = renderToStaticMarkup(<SiteScanPanel report={report()} />);
  it("shows platform, files and evidence", () => {
    expect(html).toContain("Built on: Wix");
    expect(html).toContain("robots.txt");
    expect(html).toContain("No robots.txt file");
    expect(html).toContain("Fix:");
  });
  it("lists high severity before low", () => {
    expect(html.indexOf("sev-high")).toBeLessThan(html.indexOf("sev-low"));
  });
  it("never promises rankings", () => {
    expect(html).toContain("does not guarantee rankings");
  });
});
