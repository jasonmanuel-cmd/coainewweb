import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BOOKING_URL, SITE_URL } from "@/lib/site";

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

  it("does not splice the hours label into callback, email or legal sentences", () => {
    for (const file of ["components/forms/CallbackForm.tsx", "lib/autoreply.ts", "app/sms-terms/page.tsx", "app/ai-disclosure/page.tsx"]) {
      expect(read(file), file).not.toContain("BUSINESS_HOURS_LABEL");
    }
  });

  it("lists every public page with a real last-modified date and no redirected URL", () => {
    const entries = sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).toEqual(["/", "/intake", "/about", "/privacy", "/terms", "/cookies", "/sms-terms", "/ai-disclosure"].map((p) => SITE_URL + p));
    for (const entry of entries) expect(entry.lastModified).toBeInstanceOf(Date);
    for (const gone of ["/pricing", "/services", "/contact", "/faq", "/website-design"]) expect(urls).not.toContain(SITE_URL + gone);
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
