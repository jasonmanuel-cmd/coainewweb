/** Pure analysis helpers: no network, fully testable with fixtures. */

export type Platform = "wordpress" | "wix" | "squarespace" | "godaddy" | "shopify" | "weebly" | "webflow" | "nextjs" | "custom";

export const PLATFORM_LABEL: Record<Platform, string> = {
  wordpress: "WordPress",
  wix: "Wix",
  squarespace: "Squarespace",
  godaddy: "GoDaddy Website Builder",
  shopify: "Shopify",
  weebly: "Weebly",
  webflow: "Webflow",
  nextjs: "Custom (Next.js)",
  custom: "Custom or unidentified"
};

export function detectPlatform(html: string, headers: Record<string, string> = {}): Platform {
  const h = html.toLowerCase();
  const gen = /<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)["']/i.exec(html)?.[1]?.toLowerCase() ?? "";
  if (gen.includes("wordpress") || h.includes("/wp-content/") || h.includes("/wp-includes/")) return "wordpress";
  if (gen.includes("wix") || h.includes("static.parastorage.com") || h.includes("wixstatic.com") || "x-wix-request-id" in headers) return "wix";
  if (gen.includes("squarespace") || h.includes("static1.squarespace.com") || h.includes("squarespace-cdn.com")) return "squarespace";
  if (h.includes("img1.wsimg.com") || h.includes("godaddy.com/websites") || gen.includes("godaddy")) return "godaddy";
  if (h.includes("cdn.shopify.com") || gen.includes("shopify") || "x-shopid" in headers) return "shopify";
  if (h.includes("editmysite.com") || gen.includes("weebly")) return "weebly";
  if (h.includes("webflow.com") || gen.includes("webflow") || h.includes("data-wf-page")) return "webflow";
  if (h.includes("/_next/static/") || "x-nextjs-cache" in headers) return "nextjs";
  return "custom";
}

export const AI_CRAWLERS = ["GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "anthropic-ai", "PerplexityBot", "Google-Extended", "CCBot", "Applebot-Extended"] as const;

export type RobotsInfo = {
  present: boolean;
  sitemaps: string[];
  blocksAll: boolean;
  blockedAiCrawlers: string[];
};

type Group = { agents: string[]; disallow: string[] };

export function parseRobots(text: string): RobotsInfo {
  const groups: Group[] = [];
  const sitemaps: string[] = [];
  let cur: Group | null = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    if (!line) continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (key === "sitemap") {
      if (val) sitemaps.push(val);
    } else if (key === "user-agent") {
      if (!cur || !lastWasAgent) {
        cur = { agents: [], disallow: [] };
        groups.push(cur);
      }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
      continue;
    } else if (key === "disallow" && cur) {
      cur.disallow.push(val);
    }
    lastWasAgent = false;
  }
  const blocks = (g: Group) => g.disallow.some((d) => d === "/");
  const star = groups.filter((g) => g.agents.includes("*"));
  const blocksAll = star.some(blocks);
  const blockedAiCrawlers = AI_CRAWLERS.filter((bot) => {
    const own = groups.filter((g) => g.agents.includes(bot.toLowerCase()));
    if (own.length) return own.some(blocks);
    return false;
  });
  return { present: text.trim().length > 0 && /user-agent|sitemap|disallow/i.test(text), sitemaps, blocksAll, blockedAiCrawlers: [...blockedAiCrawlers] };
}

export type OnPage = {
  title: string;
  metaDescription: string;
  h1Count: number;
  canonical: boolean;
  viewport: boolean;
  lang: boolean;
  ogTags: boolean;
  jsonLdTypes: string[];
  hasLocalBusinessSchema: boolean;
  schemaHasAddress: boolean;
  schemaHasPhone: boolean;
  schemaHasHours: boolean;
  schemaHasSameAs: boolean;
  telLinks: string[];
  emails: string[];
  hasForm: boolean;
  socialLinks: string[];
  mapEmbed: boolean;
  noindex: boolean;
  wordCount: number;
  imageCount: number;
  imagesMissingAlt: number;
};

const SOCIAL = /(facebook\.com|instagram\.com|linkedin\.com|youtube\.com|tiktok\.com|x\.com|twitter\.com|yelp\.com|nextdoor\.com)/i;

function collectTypes(node: unknown, out: Set<string>, flags: { address: boolean; phone: boolean; hours: boolean; sameAs: boolean }) {
  if (Array.isArray(node)) return node.forEach((n) => collectTypes(n, out, flags));
  if (!node || typeof node !== "object") return;
  const o = node as Record<string, unknown>;
  const t = o["@type"];
  const types = Array.isArray(t) ? t : t ? [t] : [];
  const isBiz = types.some((x) => typeof x === "string" && /LocalBusiness|Organization|Store|Service|Contractor|Plumber|Electrician|Roofing|HVAC|Dentist|Attorney|Restaurant|Auto|Real|Professional|Home|Medical|Physician|Salon|Gym/i.test(x));
  types.forEach((x) => typeof x === "string" && out.add(x));
  if (isBiz) {
    if (o.address) flags.address = true;
    if (o.telephone) flags.phone = true;
    if (o.openingHours || o.openingHoursSpecification) flags.hours = true;
    if (o.sameAs) flags.sameAs = true;
  }
  if (o["@graph"]) collectTypes(o["@graph"], out, flags);
}

export function analyzeHtml(html: string): OnPage {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.replace(/\s+/g, " ").trim() ?? "";
  const metaDescription = /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i.exec(html)?.[1]?.trim() ?? /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i.exec(html)?.[1]?.trim() ?? "";
  const types = new Set<string>();
  const flags = { address: false, phone: false, hours: false, sameAs: false };
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collectTypes(JSON.parse(m[1]), types, flags);
    } catch {
      /* malformed JSON-LD counts as absent */
    }
  }
  const jsonLdTypes = [...types];
  const hasLocalBusinessSchema = jsonLdTypes.some((x) => /LocalBusiness|Contractor|Plumber|Electrician|Roofing|HVAC|Dentist|Attorney|Restaurant|Store|Professional|Home|Medical|Salon|Gym|Auto/i.test(x));
  const telLinks = [...new Set([...html.matchAll(/href=["']tel:([^"']+)["']/gi)].map((m) => m[1].replace(/[^\d+]/g, "")))];
  const emails = [...new Set([...html.matchAll(/href=["']mailto:([^"'?]+)/gi)].map((m) => m[1].toLowerCase()))];
  const socialLinks = [...new Set([...html.matchAll(/href=["'](https?:\/\/[^"']+)["']/gi)].map((m) => m[1]).filter((u) => SOCIAL.test(u)))].slice(0, 12);
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi, " ");
  return {
    title,
    metaDescription,
    h1Count: (html.match(/<h1\b/gi) ?? []).length,
    canonical: /<link[^>]+rel=["']canonical["']/i.test(html),
    viewport: /<meta[^>]+name=["']viewport["']/i.test(html),
    lang: /<html[^>]+\blang=/i.test(html),
    ogTags: /<meta[^>]+property=["']og:title["']/i.test(html),
    jsonLdTypes,
    hasLocalBusinessSchema,
    schemaHasAddress: flags.address,
    schemaHasPhone: flags.phone,
    schemaHasHours: flags.hours,
    schemaHasSameAs: flags.sameAs,
    telLinks,
    emails,
    hasForm: /<form\b/i.test(html),
    socialLinks,
    mapEmbed: /google\.com\/maps|maps\.google\./i.test(html),
    noindex: /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html),
    wordCount: text.split(/\s+/).filter((w) => w.length > 1).length,
    imageCount: imgs.length,
    imagesMissingAlt: imgs.filter((i) => !/\balt=["'][^"']+["']/i.test(i)).length
  };
}
