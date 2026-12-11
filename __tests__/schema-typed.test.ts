import { describe, expect, it } from "vitest";
import { LAUNCH_FAQS, LAUNCH_OFFERS } from "@/lib/coai-launch";
import { launchFaqJsonLd, launchOfferCatalogJsonLd } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

describe("home offer catalog (typed with schema-dts)", () => {
  const catalog = launchOfferCatalogJsonLd();
  const offers = catalog.itemListElement as unknown as Array<Record<string, any>>;

  it("lists every launch offer once, in order, with its visible name", () => {
    expect(offers.map((o) => o.name)).toEqual(LAUNCH_OFFERS.map((o) => o.name));
  });

  it("publishes the audit price and no invented price for the Scorecard or packages", () => {
    const [scorecard, audit, ...packages] = offers;
    expect(scorecard.price).toBeUndefined();
    expect(audit).toMatchObject({ price: "500", priceCurrency: "USD" });
    expect(packages).toHaveLength(3);
    for (const pkg of packages) {
      expect(pkg.price).toBeUndefined();
      expect(pkg.priceSpecification).toBeUndefined();
    }
  });

  it("names the three repair packages the owner asked for", () => {
    expect(offers.slice(2).map((o) => o.name)).toEqual([
      "Missed-Call Text-Back + CRM",
      "Business Organization CRM",
      "Online Presence & Local Search"
    ]);
  });
});

describe("home FAQ rich result", () => {
  const faq = launchFaqJsonLd();
  const questions = faq.mainEntity as unknown as Array<Record<string, any>>;

  it("is emitted on the home page so the visible questions are machine readable", () => {
    expect(faq["@type"]).toBe("FAQPage");
    expect(faq.url).toBe(`${SITE_URL}/#faq`);
    expect(faq["@id"]).toBe(`${SITE_URL}/#faq`);
  });

  it("asks every visible question, in order", () => {
    expect(questions.map((q) => q.name)).toEqual(LAUNCH_FAQS.map(([q]) => q));
  });

  it("answers with the same words a visitor reads, so markup cannot drift from copy", () => {
    LAUNCH_FAQS.forEach(([, answer], index) => {
      expect(questions[index].acceptedAnswer.text).toBe(answer);
    });
  });

  it("never promises sales or rankings in an answer", () => {
    // The questions may ask about guarantees; the answers must never give one.
    const answers = questions.map((q) => q.acceptedAnswer.text as string);
    for (const answer of answers) {
      expect(answer).not.toMatch(/(?:we|coai)\s+guarantee|guarantee[sd]?\s+(?:more\s+)?(?:sales|revenue|rankings?|results)/i);
    }
  });
});

describe("home service area signals", () => {
  const catalog = launchOfferCatalogJsonLd();
  const offers = catalog.itemListElement as unknown as Array<Record<string, any>>;

  it("scopes every offered service to the published service area", () => {
    for (const offer of offers) {
      expect(offer.itemOffered.areaServed.map((area: Record<string, any>) => area.name)).toEqual([
        "Bakersfield",
        "Kern County",
        "California",
        "United States"
      ]);
      expect(offer.itemOffered.provider).toEqual({ "@id": `${SITE_URL}/#organization` });
      expect(offer.itemOffered.serviceType).toBe(offer.name);
    }
  });
});
