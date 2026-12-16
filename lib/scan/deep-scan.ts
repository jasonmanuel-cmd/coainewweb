import { normalizeWebsiteUrl } from "../utils/normalize-website-url";
import { assertUrlSafeForServerFetch } from "../utils/safe-fetch-url";
import { PLATFORM_LABEL, analyzeHtml, detectPlatform, parseRobots, type OnPage, type Platform, type RobotsInfo } from "./analyze";
import { safeGet } from "./safe-get";

export type Severity = "high" | "medium" | "low" | "ok";
export type Category = "SEO" | "AEO" | "GEO" | "Technical" | "Conversion";

export type Finding = {
  id: string;
  category: Category;
  severity: Severity;
  title: string;
  /** What the scanner actually observed. Never inferred. */
  evidence: string;
  fix: string;
};

export type ScanReport = {
  url: string;
  finalUrl: string;
  reachable: boolean;
  https: boolean;
  platform: Platform;
  platformLabel: string;
  robots: RobotsInfo & { url: string };
  llmsTxt: boolean;
  sitemap: boolean;
  onPage: OnPage | null;
  findings: Finding[];
  scores: { seo: number; aeo: number; geo: number; overall: number };
  scannedAt: string;
};

const WEIGHT: Record<Severity, number> = { high: 18, medium: 9, low: 4, ok: 0 };

export function buildFindings(input: {
  reachable: boolean;
  https: boolean;
  platform: Platform;
  robots: RobotsInfo;
  llmsTxt: boolean;
  sitemap: boolean;
  onPage: OnPage | null;
}): Finding[] {
  const f: Finding[] = [];
  const add = (x: Finding) => f.push(x);
  const { reachable, https, platform, robots, llmsTxt, sitemap, onPage: p } = input;

  if (!reachable || !p) {
    add({ id: "unreachable", category: "Technical", severity: "high", title: "Website did not load", evidence: "The page could not be fetched (timeout, error status or blocked).", fix: "Confirm the site is live. If it is, check hosting and any bot blocking." });
    return f;
  }

  if (!https) add({ id: "no-https", category: "Technical", severity: "high", title: "Site is not served over HTTPS", evidence: "The final URL after redirects starts with http://.", fix: "Install a certificate and force HTTPS. Browsers warn visitors on plain HTTP." });
  if (p.noindex) add({ id: "noindex", category: "SEO", severity: "high", title: "Page tells search engines not to index it", evidence: "A robots meta tag containing noindex was found on the home page.", fix: "Remove noindex unless the page is meant to be hidden." });
  if (robots.blocksAll) add({ id: "robots-blocks-all", category: "SEO", severity: "high", title: "robots.txt blocks all crawlers", evidence: "User-agent: * with Disallow: / was found.", fix: "Remove the blanket Disallow so search engines and AI tools can read the site." });

  if (!robots.present) add({ id: "no-robots", category: "SEO", severity: "medium", title: "No robots.txt file", evidence: "/robots.txt returned no usable file.", fix: "Add a robots.txt that allows crawling and lists the sitemap." });
  if (robots.blockedAiCrawlers.length) add({ id: "ai-blocked", category: "AEO", severity: "medium", title: "AI crawlers are blocked in robots.txt", evidence: `Blocked: ${robots.blockedAiCrawlers.join(", ")}.`, fix: "If the goal is to be cited by AI answers, allow these agents. This is the owner's choice." });
  if (!llmsTxt) add({ id: "no-llms", category: "AEO", severity: "low", title: "No llms.txt file", evidence: "/llms.txt returned no file. Note: it is an emerging convention and no major AI vendor has confirmed it changes citations.", fix: "Add a short llms.txt summarizing who the business is, services and service area. Low cost, unproven payoff." });
  if (!sitemap && !robots.sitemaps.length) add({ id: "no-sitemap", category: "SEO", severity: "medium", title: "No sitemap found", evidence: "/sitemap.xml returned nothing and robots.txt lists no Sitemap line.", fix: "Publish a sitemap.xml and reference it in robots.txt." });

  if (!p.title) add({ id: "no-title", category: "SEO", severity: "high", title: "Missing page title", evidence: "No <title> tag.", fix: "Write a unique title with the service and city." });
  else if (p.title.length < 20 || p.title.length > 70) add({ id: "title-length", category: "SEO", severity: "low", title: "Page title length is off", evidence: `Title is ${p.title.length} characters: "${p.title.slice(0, 80)}".`, fix: "Aim for roughly 30 to 60 characters that include the service and city." });
  if (!p.metaDescription) add({ id: "no-meta-desc", category: "SEO", severity: "medium", title: "No meta description", evidence: "No description meta tag on the home page.", fix: "Add a 120 to 155 character summary written for a searcher." });
  if (p.h1Count === 0) add({ id: "no-h1", category: "SEO", severity: "medium", title: "No H1 heading", evidence: "No <h1> found in the served HTML.", fix: "Add one clear H1 naming the service and area." });
  else if (p.h1Count > 1) add({ id: "multi-h1", category: "SEO", severity: "low", title: "More than one H1", evidence: `${p.h1Count} H1 tags found.`, fix: "Use a single H1 and H2s below it." });
  if (!p.canonical) add({ id: "no-canonical", category: "SEO", severity: "low", title: "No canonical tag", evidence: "No rel=canonical link.", fix: "Add a canonical URL to avoid duplicate-page confusion." });
  if (!p.viewport) add({ id: "no-viewport", category: "Technical", severity: "high", title: "Not set up for mobile", evidence: "No viewport meta tag.", fix: "Add a responsive viewport tag and confirm the layout works on phones." });
  if (!p.ogTags) add({ id: "no-og", category: "SEO", severity: "low", title: "No social preview tags", evidence: "No og:title found.", fix: "Add Open Graph tags so links look right when shared." });
  if (p.wordCount < 150) add({ id: "thin-content", category: "SEO", severity: "medium", title: "Very little readable text", evidence: `About ${p.wordCount} words in the served HTML. If the site renders text with JavaScript, crawlers may see even less.`, fix: "Add real service, area and FAQ text that is in the HTML." });
  if (p.imageCount > 0 && p.imagesMissingAlt / p.imageCount > 0.5) add({ id: "alt-missing", category: "SEO", severity: "low", title: "Most images have no alt text", evidence: `${p.imagesMissingAlt} of ${p.imageCount} images have no alt text.`, fix: "Describe key images in plain words." });

  if (!p.hasLocalBusinessSchema) add({ id: "no-localbusiness-schema", category: "GEO", severity: "high", title: "No LocalBusiness structured data", evidence: p.jsonLdTypes.length ? `JSON-LD found, but only: ${p.jsonLdTypes.join(", ")}.` : "No JSON-LD found.", fix: "Add LocalBusiness JSON-LD with name, address, phone, hours and service area." });
  else {
    const missing = [!p.schemaHasAddress && "address", !p.schemaHasPhone && "telephone", !p.schemaHasHours && "opening hours", !p.schemaHasSameAs && "sameAs profiles"].filter(Boolean) as string[];
    if (missing.length) add({ id: "schema-incomplete", category: "GEO", severity: "medium", title: "LocalBusiness data is incomplete", evidence: `Schema present but missing: ${missing.join(", ")}.`, fix: "Fill the missing fields so they match the Google Business Profile exactly." });
  }
  if (!p.mapEmbed && !p.schemaHasAddress) add({ id: "no-location-signal", category: "GEO", severity: "low", title: "No visible location signal", evidence: "No map embed or structured address found on the home page.", fix: "Show the address or service area as text and link the Google Business Profile." });
  if (!p.socialLinks.length) add({ id: "no-social", category: "GEO", severity: "low", title: "No social or review profile links", evidence: "No links to Facebook, Instagram, Yelp, LinkedIn or similar on the home page.", fix: "Link the real profiles so search tools can tie them to the business." });

  if (!p.telLinks.length) add({ id: "no-tel", category: "Conversion", severity: "medium", title: "Phone number is not tap-to-call", evidence: "No tel: link found.", fix: "Wrap the phone number in a tel: link." });
  if (!p.hasForm) add({ id: "no-form", category: "Conversion", severity: "low", title: "No contact form on the home page", evidence: "No <form> in the served HTML.", fix: "Add a short request form or a clear booking link." });

  if (platform === "wix" || platform === "godaddy" || platform === "weebly") add({ id: "builder-limits", category: "Technical", severity: "low", title: `Built on ${PLATFORM_LABEL[platform]}`, evidence: "Detected from page source markers.", fix: "Rented platform: limited control over markup, speed and schema. Candidate for a rebuild if growth matters." });

  if (!f.length) add({ id: "clean", category: "Technical", severity: "ok", title: "No major issues found in these checks", evidence: "All checks passed.", fix: "Keep it current." });
  return f;
}

export function scoreFindings(findings: Finding[]) {
  const sub = (cats: Category[]) => Math.max(0, 100 - findings.filter((x) => cats.includes(x.category)).reduce((s, x) => s + WEIGHT[x.severity], 0));
  const seo = sub(["SEO", "Technical"]);
  const aeo = sub(["AEO", "SEO"]);
  const geo = sub(["GEO"]);
  const overall = Math.max(0, 100 - findings.reduce((s, x) => s + WEIGHT[x.severity], 0));
  return { seo, aeo, geo, overall };
}

export async function deepScan(input: string): Promise<ScanReport> {
  const url = normalizeWebsiteUrl(input);
  assertUrlSafeForServerFetch(url);

  const home = await safeGet(url, 15_000);
  // Use the origin the site actually lives on (apex often redirects to www).
  const origin = new URL(home.finalUrl).origin;
  const [robotsRes, llms, sitemapRes] = await Promise.all([
    safeGet(`${origin}/robots.txt`, 8_000),
    safeGet(`${origin}/llms.txt`, 8_000),
    safeGet(`${origin}/sitemap.xml`, 8_000)
  ]);

  const looksHtml = (s: string) => /<html|<!doctype/i.test(s.slice(0, 400));
  const reachable = home.ok && home.text.length > 0;
  const https = home.finalUrl.startsWith("https://");
  const platform = reachable ? detectPlatform(home.text, home.headers) : "custom";
  // A soft-404 page served at /robots.txt is HTML, not a robots file.
  const robots = robotsRes.ok && !looksHtml(robotsRes.text) ? parseRobots(robotsRes.text) : { present: false, sitemaps: [], blocksAll: false, blockedAiCrawlers: [] };
  const llmsTxt = llms.ok && !looksHtml(llms.text) && llms.text.trim().length > 0;
  const sitemap = sitemapRes.ok && /<urlset|<sitemapindex/i.test(sitemapRes.text);
  const onPage = reachable ? analyzeHtml(home.text) : null;

  const findings = buildFindings({ reachable, https, platform, robots, llmsTxt, sitemap, onPage });
  return {
    url,
    finalUrl: home.finalUrl,
    reachable,
    https,
    platform,
    platformLabel: PLATFORM_LABEL[platform],
    robots: { ...robots, url: `${origin}/robots.txt` },
    llmsTxt,
    sitemap,
    onPage,
    findings,
    scores: scoreFindings(findings),
    scannedAt: new Date().toISOString()
  };
}
