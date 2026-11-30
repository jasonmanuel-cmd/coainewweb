import { buildPsiQuery } from "@/lib/pagespeed-insights";
import { normalizeWebsiteUrl } from "@/lib/utils/normalize-website-url";
import { assertUrlSafeForServerFetch } from "@/lib/utils/safe-fetch-url";

export type AuditResult = {
  performanceScore: number;
  schemaScore: number;
  issueCount: number;
  recommendations: string[];
  raw: Record<string, unknown>;
};

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

type PageSpeedInsightsResponse = {
  lighthouseResult?: {
    categories?: { performance?: { score?: number } };
  };
};

const PSI_ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
/**
 * A mobile Lighthouse run over four categories usually takes 25-60s. The audit
 * route allows 60s of wall clock, so PageSpeed gets a hard 20s here: when Google
 * is slow the request still returns the HTML findings instead of being killed by
 * the platform timeout (which is what broke the live scan before).
 */
const PSI_TIMEOUT_MS = 20_000;
const HTML_TIMEOUT_MS = 15_000;
const UNREACHABLE_MESSAGE = "The site did not return public HTML. Check the address and try again.";

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const MAX_REDIRECT_HOPS = 4;

/** Guarded so tests on DOMs without AbortSignal.timeout still run. */
function timeoutSignal(ms: number): AbortSignal | undefined {
  return typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
    ? AbortSignal.timeout(ms)
    : undefined;
}

/**
 * Fetch a user-supplied URL without ever following a redirect to an
 * unvalidated host: every hop is re-checked with assertUrlSafeForServerFetch,
 * so a public site cannot bounce the server into a private network target
 * (SSRF via redirect — the pre-PR-#21 fetch followed redirects silently).
 */
async function fetchWithSafeRedirects(url: string): Promise<Response> {
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop++) {
    assertUrlSafeForServerFetch(current);
    const response = await fetch(current, {
      cache: "no-store",
      redirect: "manual",
      signal: timeoutSignal(HTML_TIMEOUT_MS)
    });
    const status = response.status;
    if (!REDIRECT_STATUSES.has(status)) return response;
    const location = response.headers?.get?.("location");
    if (!location) return response; // malformed redirect; treat as the final answer
    try {
      current = new URL(location, current).toString();
    } catch {
      return response; // unresolvable Location header; stop following
    }
  }
  throw new Error(`Too many redirects (>${MAX_REDIRECT_HOPS}) fetching ${url}`);
}

type PageSpeedOutcome = {
  performance: number;
  data: PageSpeedInsightsResponse;
  error: string | null;
};

async function fetchPageSpeed(targetUrl: string): Promise<PageSpeedOutcome> {
  const query = buildPsiQuery({
    url: targetUrl,
    strategy: "mobile",
    apiKey: process.env.PAGESPEED_API_KEY
  });
  try {
    const response = await fetch(`${PSI_ENDPOINT}?${query.toString()}`, {
      cache: "no-store",
      signal: timeoutSignal(PSI_TIMEOUT_MS)
    });
    if (!response.ok) {
      // Google's error body can name the project and quota; it stays in server logs only.
      console.error("[audit] PageSpeed request failed", response.status, (await response.text()).slice(0, 180));
      return {
        performance: 0,
        data: {},
        error: `PageSpeed data was unavailable (HTTP ${response.status}).`
      };
    }
    const data = (await response.json()) as PageSpeedInsightsResponse;
    return {
      performance: Number(data?.lighthouseResult?.categories?.performance?.score ?? 0) * 100,
      data,
      error: null
    };
  } catch (error) {
    console.error("[audit] PageSpeed request error", error instanceof Error ? error.message : "unknown");
    return { performance: 0, data: {}, error: "PageSpeed data was unavailable." };
  }
}

type HtmlOutcome = {
  html: string;
  reached: boolean;
};

async function fetchSiteHtml(targetUrl: string): Promise<HtmlOutcome> {
  try {
    const response = await fetchWithSafeRedirects(targetUrl);
    if (!response.ok) return { html: "", reached: false };
    return { html: await response.text(), reached: true };
  } catch {
    return { html: "", reached: false };
  }
}

export async function runAudit(url: string): Promise<AuditResult> {
  let targetUrl: string;
  try {
    targetUrl = normalizeWebsiteUrl(url);
  } catch {
    targetUrl = "";
  }
  if (!targetUrl) {
    return {
      performanceScore: 0,
      schemaScore: 0,
      issueCount: 1,
      recommendations: ["Invalid website URL."],
      raw: { auditError: "Invalid URL", siteHtmlLoaded: false }
    };
  }
  // Reject private/loopback targets before doing any work, so the caller gets a clear 400
  // instead of an audit that quietly reports the site as having no schema.
  assertUrlSafeForServerFetch(targetUrl);

  // Both reads run at once: the HTML check is fast and must not wait on Google.
  const [psi, site] = await Promise.all([fetchPageSpeed(targetUrl), fetchSiteHtml(targetUrl)]);
  const perf = psi.performance;
  const html = site.html;

  const hasJsonLd = /application\/ld\+json/i.test(html);
  const hasCanonical = /rel=["']canonical["']/i.test(html);
  const hasMetaDescription = /name=["']description["']/i.test(html);
  const hasServiceSchema = /ProfessionalService|LocalBusiness|Organization/.test(html);

  const schemaSignals = [hasJsonLd, hasCanonical, hasMetaDescription, hasServiceSchema];
  // An unreachable site has no measurable signals; reporting them as "missing" would be a
  // fabricated finding, so the score stays 0 and the message says the page never loaded.
  const schemaScore = site.reached ? (schemaSignals.filter(Boolean).length / schemaSignals.length) * 100 : 0;

  const issues = [
    psi.error && `Performance API issue: ${psi.error}`,
    !site.reached && UNREACHABLE_MESSAGE,
    site.reached && !hasJsonLd && "Missing JSON-LD schema layer.",
    site.reached && !hasServiceSchema && "No ProfessionalService/LocalBusiness entity found.",
    site.reached && !hasCanonical && "Missing canonical tag.",
    site.reached && !hasMetaDescription && "Missing meta description.",
    !psi.error && perf < 90 && "Performance below 90."
  ].filter(Boolean) as string[];

  return {
    performanceScore: clampScore(perf),
    schemaScore: clampScore(schemaScore),
    issueCount: issues.length,
    recommendations: issues.length ? issues : ["No critical violations detected."],
    raw: { ...psi.data, targetUrl, auditError: psi.error, siteHtmlLoaded: site.reached }
  };
}
