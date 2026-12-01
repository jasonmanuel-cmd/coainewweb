import { PORTFOLIO_CASES } from "./portfolio-cases";
import { PLACES, INDUSTRIES } from "./local-seo";

/**
 * Work pages: one per published client build.
 *
 * The narrative is written per case rather than generated, because these pages are the
 * proof a $1,997 buyer actually reads. Client, location, live URL, screenshot and the list
 * of what was built all come from PORTFOLIO_CASES, so a page cannot claim work the portfolio
 * does not show. Nothing here states a traffic, ranking or revenue outcome: we do not have
 * those numbers and will not invent them.
 */
export type WorkCase = {
  /** Must match a PORTFOLIO_CASES id. */
  id: string;
  slug: string;
  title: string;
  description: string;
  summary: string;
  /** What the site does for the buyer, in plain language. */
  whatItDoes: string[];
  /** Why the build is shaped that way. */
  whyItIsBuiltThisWay: string[];
  /** Which industries this case is shown under. */
  industries: string[];
  /** Which place pages link to this case as local proof. */
  places: string[];
};

export const WORK_CASES: WorkCase[] = [
  {
    id: "aspen-ii",
    slug: "aspen-ii-homes",
    title: "Aspen II Homes",
    description:
      "A Tehachapi home builder site with a plan catalog, community release details and financing guidance, built on code the builder owns.",
    summary:
      "Aspen II Homes has been building in Tehachapi since 1994. The site had to answer the questions buyers ask over weeks of research: which plans exist, what is releasing, and how financing starts.",
    whatItDoes: [
      "Presents Sunset Retreat and the six semi-custom plans as individual pages rather than one long scroll",
      "Explains release availability and what a buyer should confirm with the builder",
      "Covers financing information as a starting point, with the builder named as the source of truth",
      "Gives every plan and release a clear inquiry path into the builder's own inbox"
    ],
    whyItIsBuiltThisWay: [
      "People do not buy a house on a phone, but they do decide whether to call on one. Plan pages carry the details that make that decision possible without a salesperson.",
      "Pricing and availability change. The site is written so a buyer reads them as guidance to confirm, which keeps the builder from being quoted at a number that has moved."
    ],
    industries: ["home-builders"],
    places: ["tehachapi", "kern-county"]
  },
  {
    id: "harbison-standard",
    slug: "harbison-standard",
    title: "Harbison Standard",
    description:
      "A real estate and development site covering Tehachapi, Bakersfield and Kern County, with brand story, service overviews and a founder profile.",
    summary:
      "Harbison Standard works across real estate, development and investing in three markets at once. The site had to make one brand legible to buyers in each of them.",
    whatItDoes: [
      "Opens with the brand story before the service list, because the work is trust-led",
      "Separates real estate, development and investing into readable service overviews",
      "Includes a founder profile and video for buyers who want to know who they are dealing with",
      "Ends each path with direct contact rather than a generic form"
    ],
    whyItIsBuiltThisWay: [
      "Multi-market firms lose clarity when they compress everything onto a homepage. Service overviews let each audience find its own entry point.",
      "Named people close deals in property. A founder profile with a face and a voice does more than a logo wall."
    ],
    industries: ["home-builders"],
    places: ["tehachapi", "kern-county"]
  },
  {
    id: "tm-hauling",
    slug: "t-m-hauling",
    title: "T&M Hauling",
    description:
      "A Bakersfield hauling website with tap-to-call, text-photo estimates, service-area coverage and a before-and-after gallery.",
    summary:
      "T&M Hauling is a father-and-son junk removal crew in Bakersfield. Their customers decide on a phone, usually while standing next to the pile, and the site is built for that moment.",
    whatItDoes: [
      "Keeps call and text actions in reach on every screen",
      "Explains the text-a-photo estimate in the same words the crew uses on the phone",
      "Lists the services and neighborhoods the crew actually covers",
      "Shows before-and-after work with images sized for a phone, not a monitor",
      "Answers the questions customers ask before booking, in plain sentences"
    ],
    whyItIsBuiltThisWay: [
      "Hauling is decided by whoever answers first. Every extra tap between the search result and a ringing phone loses jobs.",
      "A photo of the pile removes the quote conversation that neither side enjoys, so the site asks for it directly."
    ],
    industries: ["hauling"],
    places: ["bakersfield", "delano", "shafter", "kern-county"]
  },
  {
    id: "phils",
    slug: "phils-cheesesteaks",
    title: "Phil's Cheesesteaks and More",
    description:
      "A Bakersfield cheesesteak shop site with hours, location, ordering and pickup details that work one-handed on a phone.",
    summary:
      "Phil's has been on 19th Street since 1978. Its customers ask four things on a phone: are you open, where are you, what do you have, and how do I order.",
    whatItDoes: [
      "Puts hours and location in the markup search engines read, not only in a footer",
      "Presents the menu as text that loads fast and can be read at arm's length",
      "Makes directions, call and ordering one tap each",
      "Names the cuisine and service type in local business markup"
    ],
    whyItIsBuiltThisWay: [
      "A restaurant site that hides its hours behind an image of a sign fails the most common question it will ever be asked.",
      "Ordering platforms change. The site links to the current one and tests the link, rather than replacing it."
    ],
    industries: ["food-service"],
    places: ["bakersfield", "kern-county"]
  },
  {
    id: "the-pitts",
    slug: "the-pitts",
    title: "The Pitts",
    description:
      "An independent band's site for the Jamestown album, with tracks, streaming links, press assets and a booking contact.",
    summary:
      "The Pitts needed one page that works for three audiences at once: listeners, promoters and press. Each wants a different thing in the first few seconds.",
    whatItDoes: [
      "Gives album and track details with links to every streaming platform",
      "Profiles the band members for promoters checking who they are booking",
      "Offers a lyric video and downloadable press assets",
      "Ends with a direct booking contact rather than a contact form with no owner"
    ],
    whyItIsBuiltThisWay: [
      "A press kit that cannot be downloaded is not a press kit. Assets are files, not requests.",
      "Streaming links change and platforms die, so each link is labelled and testable."
    ],
    industries: [],
    places: []
  },
  {
    id: "hgm",
    slug: "home-grow-money",
    title: "Home Grow Money",
    description:
      "A small e-commerce storefront for apparel and cannabis lifestyle goods, built to load fast and check out without friction.",
    summary:
      "Home Grow Money sells apparel and lifestyle goods online. The build had to hold a storefront's worth of images without turning into a slow catalogue.",
    whatItDoes: [
      "Presents product imagery at sizes that match the screen asking for them",
      "Keeps the path from product page to checkout short",
      "Sets expectations for shipping and handling in plain language"
    ],
    whyItIsBuiltThisWay: [
      "Storefronts are won and lost on image weight. Serving a 3000-pixel photo to a phone is the most common way a shop loses a sale."
    ],
    industries: [],
    places: []
  },
  {
    id: "mgs",
    slug: "master-glass-solutions",
    title: "Master Glass Solutions",
    description:
      "A commercial glass and glazing contractor site with service scope, project proof and a call-first contact path.",
    summary:
      "Master Glass Solutions bids commercial glazing work. General contractors and property managers judge a subcontractor on scope clarity and whether anyone answers.",
    whatItDoes: [
      "States the scope of commercial glass and glazing work in the language a general contractor reads",
      "Shows project photography as proof rather than stock imagery",
      "Puts a call path first, with a named owner behind it"
    ],
    whyItIsBuiltThisWay: [
      "In commercial work the website is usually visited after a referral. Its job is to confirm the referral quickly and remove doubt, not to sell from scratch."
    ],
    industries: ["glass-glazing"],
    places: ["bakersfield", "kern-county"]
  }
];

/** The portfolio record a work page renders. Throws at import time if a case id drifts. */
export function workRecord(id: string) {
  const record = PORTFOLIO_CASES.find((item) => item.id === id);
  if (!record) throw new Error(`Work case "${id}" has no matching portfolio entry`);
  return record;
}

export const WORK_SLUGS = WORK_CASES.map((item) => item.slug);

export function getWorkCase(slug: string): WorkCase | undefined {
  return WORK_CASES.find((item) => item.slug === slug);
}

/** Cases shown on a place page, in the order the case list declares them. */
export function workForPlace(placeSlug: string): WorkCase[] {
  return WORK_CASES.filter((item) => item.places.includes(placeSlug));
}

/** Cases shown on an industry page. */
export function workForIndustry(industrySlug: string): WorkCase[] {
  return WORK_CASES.filter((item) => item.industries.includes(industrySlug));
}

/** Guard used by tests: every referenced place and industry must exist. */
export function referencedSlugs(): { places: string[]; industries: string[] } {
  return {
    places: [...new Set(WORK_CASES.flatMap((item) => item.places))],
    industries: [...new Set(WORK_CASES.flatMap((item) => item.industries))]
  };
}

export function placeLinks(placeSlug: string): { name: string; href: string }[] {
  return PLACES.filter((place) => place.slug !== placeSlug).map((place) => ({
    name: place.name,
    href: `/website-design/${place.slug}`
  }));
}

export function industryLinks(): { name: string; href: string }[] {
  return INDUSTRIES.map((industry) => ({ name: industry.name, href: `/industries/${industry.slug}` }));
}
