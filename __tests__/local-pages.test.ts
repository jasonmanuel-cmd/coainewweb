import { describe, expect, it } from "vitest";
import {
  INDUSTRIES,
  PLACES,
  getIndustry,
  getPlace
} from "@/lib/local-seo";
import { PORTFOLIO_CASES } from "@/lib/portfolio-cases";
import { WORK_CASES, referencedSlugs, workForIndustry, workForPlace } from "@/lib/work-cases";
import sitemap from "@/app/sitemap";
import { SITE_URL } from "@/lib/site";

const allCopy = [
  ...PLACES.flatMap((place) => [place.title, place.description, place.intro, ...place.body, ...place.faqs.flat()]),
  ...INDUSTRIES.flatMap((industry) => [
    industry.title,
    industry.description,
    industry.intro,
    ...industry.problems,
    ...industry.buildIncludes,
    ...industry.faqs.flat()
  ]),
  ...WORK_CASES.flatMap((item) => [item.description, item.summary, ...item.whatItDoes, ...item.whyItIsBuiltThisWay])
].join("\n");

describe("local pages are worth indexing on their own", () => {
  it("gives every place its own title, description and intro", () => {
    const unique = (values: string[]) => new Set(values).size === values.length;
    expect(unique(PLACES.map((place) => place.title))).toBe(true);
    expect(unique(PLACES.map((place) => place.description))).toBe(true);
    expect(unique(PLACES.map((place) => place.intro))).toBe(true);
  });

  it("gives every industry its own title and description", () => {
    const unique = (values: string[]) => new Set(values).size === values.length;
    expect(unique(INDUSTRIES.map((industry) => industry.title))).toBe(true);
    expect(unique(INDUSTRIES.map((industry) => industry.description))).toBe(true);
  });

  it("writes at least two paragraphs of place-specific copy per town", () => {
    for (const place of PLACES) {
      expect(place.body.length, place.slug).toBeGreaterThanOrEqual(2);
      const words = place.body.join(" ").split(/\s+/).length;
      expect(words, `${place.slug} body`).toBeGreaterThan(80);
      // The town has to be named in its own copy, not just in the heading.
      expect(place.body.join(" ")).toContain(place.name);
    }
  });

  it("asks each town its own questions", () => {
    const questions = PLACES.flatMap((place) => place.faqs.map(([question]) => question));
    expect(new Set(questions).size).toBe(questions.length);
    for (const place of PLACES) expect(place.faqs.length, place.slug).toBeGreaterThanOrEqual(3);
  });

  it("keeps meta descriptions inside the length search engines show", () => {
    for (const item of [...PLACES, ...INDUSTRIES]) {
      expect(item.description.length, item.slug).toBeLessThanOrEqual(160);
      expect(item.description.length, item.slug).toBeGreaterThan(70);
    }
  });
});

describe("local pages keep the published offer honest", () => {
  it("never advertises a free diagnostic", () => {
    expect(allCopy).not.toMatch(/free\s+(?:\w+\s+){0,2}diagnostic/i);
    expect(allCopy).not.toMatch(/no pitch, no pressure/i);
  });

  it("never promises results, rankings or AI placement", () => {
    expect(allCopy).not.toMatch(/guarantee[sd]?\s+(?:more\s+)?(?:sales|revenue|rankings?|traffic|results|calls)/i);
    expect(allCopy).not.toMatch(/rank(?:s|ing)?\s+(?:number\s+one|#1|first)/i);
  });

  it("states the $500 audit price where the audit is offered", () => {
    for (const place of PLACES) {
      const text = [place.description, ...place.faqs.flat()].join(" ");
      expect(text, place.slug).toContain("$500");
    }
  });

  it("carries no emoji, em dashes or snake_case labels", () => {
    expect(allCopy).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
    expect(allCopy).not.toContain("—");
    expect(allCopy).not.toMatch(/\b[A-Z]{2,}_[A-Z_]+\b/);
  });
});

describe("work pages point at real client builds", () => {
  it("has a portfolio record for every work case and a work case for every record", () => {
    const portfolioIds = PORTFOLIO_CASES.map((item) => item.id).sort();
    const workIds = WORK_CASES.map((item) => item.id).sort();
    expect(workIds).toEqual(portfolioIds);
  });

  it("keeps work slugs unique and URL safe", () => {
    const slugs = WORK_CASES.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it("only links to places and industries that exist", () => {
    const { places, industries } = referencedSlugs();
    for (const slug of places) expect(getPlace(slug), slug).toBeTruthy();
    for (const slug of industries) expect(getIndustry(slug), slug).toBeTruthy();
  });

  it("gives every industry page at least one published build as proof", () => {
    for (const industry of INDUSTRIES) {
      expect(workForIndustry(industry.slug).length, industry.slug).toBeGreaterThan(0);
      expect(PORTFOLIO_CASES.some((item) => item.id === industry.proof)).toBe(true);
    }
  });

  it("puts at least one published build on every town page that claims local work", () => {
    for (const place of PLACES.filter((item) => item.proof.length > 0)) {
      expect(workForPlace(place.slug).length, place.slug).toBeGreaterThan(0);
    }
  });

  it("publishes no invented outcome numbers", () => {
    expect(allCopy).not.toMatch(/\b\d{2,3}%\s+(?:more|increase|growth|uplift)/i);
    expect(allCopy).not.toMatch(/\b(?:doubled|tripled)\s+(?:calls|leads|sales|traffic)/i);
  });
});

describe("the local layer is discoverable", () => {
  const urls = sitemap().map((entry) => entry.url);

  it("lists every indexable place page", () => {
    for (const place of PLACES.filter((item) => item.indexable !== false)) {
      expect(urls, place.slug).toContain(`${SITE_URL}/website-design/${place.slug}`);
    }
  });

  it("lists every industry and work page", () => {
    expect(urls).toContain(`${SITE_URL}/industries`);
    expect(urls).toContain(`${SITE_URL}/work`);
    expect(urls).toContain(`${SITE_URL}/check`);
    for (const industry of INDUSTRIES) expect(urls).toContain(`${SITE_URL}/industries/${industry.slug}`);
    for (const item of WORK_CASES) expect(urls).toContain(`${SITE_URL}/work/${item.slug}`);
  });
});
