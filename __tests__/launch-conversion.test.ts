import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BOOKING_URL, SITE_URL } from "@/lib/site";
import { PLACES } from "@/lib/local-seo";

const read = (...p: string[]) => fs.readFileSync(path.join(process.cwd(), ...p), "utf8");

describe("COAI 2.0 conversion pieces", () => {
  const home = read("app", "page.tsx");

  it("names Bakersfield in the home title", () => {
    expect(home).toMatch(/title: "[^"]*Bakersfield[^"]*"/);
  });

  it("carries the booking link, call-back form and visible reviews on the home page", () => {
    expect(home).toContain("BOOKING_URL");
    expect(home).toContain("<CallbackForm");
    expect(home).toContain("<ClientReviews");
    expect(home).toContain('id="service-area"');
    expect(BOOKING_URL).toBe("https://calendar.app.google/EPr6vGFuVZ7e7pEa7");
  });

  it("offers the booking link in the footer and llms.txt", () => {
    expect(read("components", "revamp", "RevampFooter.tsx")).toContain("BOOKING_URL");
    expect(read("public", "llms.txt")).toContain(BOOKING_URL);
  });

  it("uses the current hours as a standalone disclosure instead of splicing them into sentences", () => {
    for (const file of ["components/forms/CallbackForm.tsx", "lib/autoreply.ts", "app/sms-terms/page.tsx"]) {
      expect(read(file), file).not.toContain("BUSINESS_HOURS_LABEL");
    }
  });

  it("lists every public page with a real last-modified date and no redirected URL", async () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);

    // Unique, absolute, and dated.
    expect(new Set(urls).size).toBe(urls.length);
    for (const url of urls) expect(url.startsWith(SITE_URL)).toBe(true);
    for (const entry of entries) expect(entry.lastModified).toBeInstanceOf(Date);

    // The commercial pages, including the local search layer, are published.
    for (const path of [
      "/",
      "/intake",
      "/check",
      "/website-design",
      "/website-design/bakersfield",
      "/website-design/tehachapi",
      "/website-design/kern-county",
      "/industries",
      "/industries/home-builders",
      "/industries/hauling",
      "/industries/food-service",
      "/industries/glass-glazing",
      "/work",
      "/work/aspen-ii-homes",
      "/work/t-m-hauling"
    ]) {
      expect(urls, path).toContain(SITE_URL + path);
    }

    // Towns with no local evidence yet stay reachable but out of the sitemap.
    for (const place of PLACES.filter((item) => item.indexable === false)) {
      expect(urls, place.slug).not.toContain(`${SITE_URL}/website-design/${place.slug}`);
    }

    // Retired pages stay retired.
    for (const gone of ["/pricing", "/services", "/systems", "/portfolio", "/contact", "/faq"]) {
      expect(urls).not.toContain(SITE_URL + gone);
    }

    // Nothing in the sitemap may be 301'd away by next.config, or the listing is a lie.
    const config = (await import("../next.config")).default;
    const redirects = await config.redirects!();
    const matches = (source: string, path: string) => {
      const pattern = new RegExp(`^${source.replace(/:path\*/g, ".*").replace(/:\w+/g, "[^/]+")}$`);
      return pattern.test(path);
    };
    for (const url of urls) {
      const path = url.slice(SITE_URL.length) || "/";
      const offender = redirects.find((rule) => !("has" in rule && rule.has) && matches(rule.source, path));
      expect(offender, `${path} is redirected by ${offender?.source}`).toBeUndefined();
    }
  });
});

describe("hosting", () => {
  it("is Vercel only: no Netlify config or deploy notes in the repo", () => {
    expect(fs.existsSync(path.join(process.cwd(), "netlify.toml"))).toBe(false);
    expect(read("README_SETUP.md")).not.toMatch(/netlify/i);
    expect(read("components", "marketing", "WebsiteDesignPageBody.tsx")).not.toMatch(/netlify/i);
  });
});

describe("thank-you page", () => {
  const page = read("app", "thank-you", "page.tsx");

  it("never claims a purchase or an order, because the site has no checkout", () => {
    expect(page).not.toMatch(/purchase confirmed|your order|thank you for your purchase|order has been received/i);
    expect(page).toContain("Nothing has been purchased");
  });

  it("stays out of search results and offers the phone and booking link", () => {
    expect(page).toContain("index: false");
    expect(page).toContain("BOOKING_URL");
    expect(page).toContain("CONTACT.phoneE164");
  });
});

describe("non-indexable local pages", () => {
  it("send noindex,follow metadata and are not marked indexable", async () => {
    const { generateMetadata } = await import("@/app/website-design/[place]/page");
    for (const place of PLACES) {
      const meta = await generateMetadata({ params: Promise.resolve({ place: place.slug }) });
      if (place.indexable === false) {
        expect(meta.robots, place.slug).toEqual({ index: false, follow: true });
      } else {
        expect(meta.robots, place.slug).toBeUndefined();
      }
    }
    expect(PLACES.filter((place) => place.indexable === false).map((place) => place.slug)).toEqual(["delano", "shafter"]);
  });
});
