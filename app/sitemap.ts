import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Real content-change dates (from each page's last commit); update the entry when a page's content changes. */
const PAGES: Array<[path: string, lastModified: string]> = [
  ["/business-transition", "2026-12-24"],
  ["/", "2026-12-24"],
  ["/ai-for-small-business", "2026-12-24"],
  ["/intake", "2026-12-23"],
  ["/about", "2026-12-24"],
  ["/check", "2026-11-30"],
  ["/website-design", "2026-11-30"],
  ["/website-design/bakersfield", "2026-12-23"],
  ["/missed-call-text-back", "2026-12-23"],
  ["/website-design/delano", "2026-11-30"],
  ["/website-design/shafter", "2026-11-30"],
  ["/website-design/tehachapi", "2026-11-30"],
  ["/website-design/kern-county", "2026-11-30"],
  ["/industries", "2026-11-30"],
  ["/industries/home-builders", "2026-11-30"],
  ["/industries/hauling", "2026-11-30"],
  ["/industries/food-service", "2026-11-30"],
  ["/industries/glass-glazing", "2026-11-30"],
  ["/work", "2026-11-30"],
  ["/reviews", "2026-11-30"],
  ["/work/aspen-ii-homes", "2026-11-30"],
  ["/work/harbison-standard", "2026-11-30"],
  ["/work/t-m-hauling", "2026-11-30"],
  ["/work/phils-cheesesteaks", "2026-11-30"],
  ["/work/the-pitts", "2026-11-30"],
  ["/work/home-grow-money", "2026-11-30"],
  ["/work/master-glass-solutions", "2026-11-30"],
  ["/privacy", "2026-11-27"],
  ["/terms", "2026-08-02"],
  ["/cookies", "2026-11-27"],
  ["/sms-terms", "2026-11-29"],
  ["/ai-disclosure", "2026-11-29"]
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(([path, lastModified]) => ({
    url: SITE_URL + path,
    lastModified: new Date(lastModified),
    changeFrequency: "monthly" as const,
    priority: path === "/" ? 1 : path === "/intake" ? 0.9 : 0.7
  }));
}
