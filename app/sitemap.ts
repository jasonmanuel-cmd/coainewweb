import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/** Real content-change dates (from each page's last commit); update the entry when a page's content changes. */
const PAGES: Array<[path: string, lastModified: string]> = [
  ["/", "2026-11-29"],
  ["/intake", "2026-11-27"],
  ["/about", "2026-11-27"],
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
    priority: path === "/" ? 1 : 0.7
  }));
}
