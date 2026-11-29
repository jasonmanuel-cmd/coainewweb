import { describe, expect, it } from "vitest";
import { LAUNCH_OFFERS } from "@/lib/coai-launch";
import { launchOfferCatalogJsonLd } from "@/lib/schema";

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
