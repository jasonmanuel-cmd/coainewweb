import fs from "node:fs";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { SITE_URL } from "@/lib/site";
import { attributionFromLocation } from "@/lib/crm/attribution";

const path = "/jason-manuel";
describe("personal AI integration landing page", () => {
  it("publishes a distinct canonical page and allows indexing", () => {
    expect(sitemap().filter(entry => entry.url === `${SITE_URL}${path}`)).toHaveLength(1);
    const rules = robots().rules;
    for (const rule of Array.isArray(rules) ? rules : [rules]) {
      const blocked = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow];
      expect(blocked.filter(Boolean).some(prefix => path.startsWith(prefix!))).toBe(false);
    }
  });
  it("preserves the dedicated personal-page source without retaining private query data", () => {
    expect(attributionFromLocation("https://example.com/jason-manuel?utm_source=google&utm_medium=organic&utm_campaign=jason-ai-integration&email=secret@example.com", "https://www.google.com/search")).toEqual({
      landing_page: "/jason-manuel", utm_source: "google", utm_medium: "organic", utm_campaign: "jason-ai-integration", referrer_source: "google"
    });
  });
  it("provides a tracked inquiry, fixed pilot scope, and a discoverable founder link", () => {
    const page = fs.readFileSync("app/jason-manuel/page.tsx", "utf8");
    expect(page).toContain('contactIntent="jason"');
    expect(page).toContain('href={`tel:${CONTACT.phoneE164}`}');
    expect(page).toContain("PERSONAL_AI_PILOT");
    expect(page).toContain("AI automation and integration for small businesses");
    expect(fs.readFileSync("components/about/AboutMarketingContent.tsx", "utf8")).toContain('href="/jason-manuel"');
    expect(fs.readFileSync("public/llms.txt", "utf8")).toContain("/jason-manuel");
  });
  it("names Jason, offers a direct fit call and reuses public COAI contact details", () => {
    const page = fs.readFileSync("app/jason-manuel/page.tsx", "utf8");
    expect(page).toContain("Jason Manuel");
    expect(page).toContain("AI integration consultant");
    expect(page).toContain("BOOKING_URL");
    expect(page).toContain("CONTACT.email");
    expect(page).toContain("FOUNDER_ID");
    expect(page).toContain('path: "/jason-manuel"');
    expect(page).not.toMatch(/guarantee|send automatically|replace your whole/i);
  });
});
