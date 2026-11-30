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

  it("states USD prices that match the visible ones: fixed price, or a minimum for '+' offers", () => {
    const [diagnostic, engine, infrastructure] = offers;
    expect(diagnostic).toMatchObject({ price: "500", priceCurrency: "USD" });
    expect(engine).toMatchObject({ price: "1997", priceCurrency: "USD" });
    expect(infrastructure.price).toBeUndefined();
    expect(infrastructure.priceSpecification).toMatchObject({ minPrice: 4997, priceCurrency: "USD" });
  });

  it("keeps the recurring management fee in the description, where visitors see it", () => {
    expect(offers[1].description).toContain("$297/month");
    expect(offers[2].description).toContain("$597–$997/month");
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
