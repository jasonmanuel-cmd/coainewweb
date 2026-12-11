import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AFTER_AUDIT, AUDIT_PRICE, LAUNCH_FAQS, LAUNCH_OFFERS } from "@/lib/coai-launch";
import { describeInterest } from "@/lib/pricing";
import { OFFERS } from "@/lib/site";

const ROOT = process.cwd();

function files(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) return files(rel);
    return /\.(ts|tsx)$/.test(entry.name) ? [rel] : [];
  });
}

describe("the free Scorecard, $500 audit and three repair packages", () => {
  it("has the free Scorecard, one audit, then the three packages, in order", () => {
    expect(LAUNCH_OFFERS.map((o) => o.id)).toEqual(["scorecard", "audit", "missed-call", "organization", "presence"]);
    expect(LAUNCH_OFFERS.map((o) => o.pkg)).toEqual(["scorecard", "audit", "1", "2", "3"]);
  });

  it("keeps the Scorecard free with no obligation", () => {
    const [scorecard] = LAUNCH_OFFERS;
    expect(scorecard.name).toBe("Job-Call Leak Scorecard");
    expect(scorecard.price).toBe("Free");
    expect(scorecard.billing).toMatch(/no cost, no obligation/i);
  });

  it("prices only the audit and says the packages are quoted after it", () => {
    const [, audit, ...packages] = LAUNCH_OFFERS;
    expect(audit.price).toBe("$500");
    expect(AUDIT_PRICE).toBe("$500");
    expect(audit.billing).toMatch(/credited toward/i);
    for (const pkg of packages) {
      expect(pkg.price).not.toMatch(/\d/);
      expect(pkg.billing).toBe(AFTER_AUDIT);
    }
  });

  it("covers what each package is for", () => {
    const text = (id: string) => JSON.stringify(LAUNCH_OFFERS.find((o) => o.id === id)).toLowerCase();
    expect(text("missed-call")).toContain("text");
    expect(text("missed-call")).toContain("crm");
    expect(text("organization")).toContain("appointment");
    expect(text("organization")).toContain("paperwork");
    for (const term of ["seo", "aeo", "geo", "google business profile", "facebook", "consistent"]) {
      expect(text("presence"), term).toContain(term);
    }
  });

  it("states the credit in the FAQ and never promises results", () => {
    const faq = LAUNCH_FAQS.flat().join(" ");
    expect(faq).toMatch(/\$500 is credited/);
    expect(faq).not.toMatch(/\bwe guarantee|guarantee you\b/i);
  });

  it("keeps the intake and site facts on the same audit price", () => {
    expect(OFFERS.scorecard.price).toBe("Free");
    expect(OFFERS.scorecard.name).toBe("Job-Call Leak Scorecard");
    expect(OFFERS.audit.price).toBe("$500");
    expect(OFFERS.audit.name).toBe("Business Audit");
    for (const pkg of ["1", "2", "3"]) expect(describeInterest(pkg)?.priceLine).toMatch(/after your audit/);
  });

  it("leaves no retired $200 or $300 audit pricing on any page", () => {
    const retired = /\$200 (?:diagnostic|audit)|\$300 (?:more|for)|Revenue Engine|Digital Diagnostic & Repair/;
    const offenders = ["app", "components", "lib/local-seo.ts", "lib/coai-launch.ts", "lib/schema.ts"]
      .flatMap((entry) => (entry.endsWith(".ts") ? [entry] : files(entry)))
      .filter((file) => retired.test(fs.readFileSync(path.join(ROOT, file), "utf8")));
    expect(offenders).toEqual([]);
  });
});
