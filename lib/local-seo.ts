import { DELIVERY_TIMELINE, SERVED_CITIES } from "./site";

/**
 * Content for the local search layer: /website-design/[place] and /industries/[industry].
 *
 * Rules this file follows, because every one of these pages is a page Google has to judge
 * on its own merits:
 * - Each place gets its own intro, its own local detail and its own questions. No template
 *   paragraph with the city name swapped in.
 * - Only facts that are already true elsewhere on the site: prices from LAUNCH_OFFERS,
 *   delivery timing from DELIVERY_TIMELINE, and client builds from lib/portfolio-cases.
 * - No performance promises, no ranking promises, no invented before-and-after numbers.
 * - No emoji, no em dashes, no SNAKE_CASE labels.
 */

export type PlaceType = "City" | "AdministrativeArea";

export type Place = {
  slug: string;
  name: string;
  type: PlaceType;
  /** Short label above the heading, e.g. "Bakersfield, CA". */
  label: string;
  title: string;
  description: string;
  intro: string;
  /** Two or three paragraphs that are specific to this place. */
  body: string[];
  industries: string[];
  nearby: string[];
  /** Portfolio case ids shown as proof. */
  proof: string[];
  faqs: [string, string][];
  /**
   * False keeps the page reachable but out of search (noindex) and out of the sitemap.
   * Use it for a town that has no local client work to show yet. Flip it to true once a
   * published build or other real local evidence exists for that town.
   */
  indexable?: boolean;
};

export const PLACES: Place[] = [
  {
    slug: "bakersfield",
    name: "Bakersfield",
    type: "City",
    label: "Bakersfield, CA",
    title: "Bakersfield Website Design & Repair",
    description:
      "Custom website design and repairs for Bakersfield businesses. See real local builds and start with a free Scorecard; the full audit is $500.",
    intro:
      "COAI builds and repairs websites for Bakersfield trades and local businesses. Get a free Scorecard to identify what needs fixing, see our published local work, and decide whether you need a repair or a new website.",
    body: [
      "Bakersfield is the county seat and the largest market in Kern County, so most local search traffic in the county starts here. Oil and gas, agriculture, logistics and construction all still run on phone calls, and the businesses that win are the ones a buyer can reach in two taps.",
      "The problem is rarely the design. It is routing: a phone number buried under a template menu, a form that emails nobody, a schedule that only exists in one person's head. We test the path from search result to answered call, then fix the parts that break.",
      "If you want an outside read before you spend money, the live check on our site reads your public markup and mobile speed in about a minute. It does not replace the $500 audit, which also covers the call path, listing consistency and Google Business Profile."
    ],
    industries: ["home-builders", "hauling", "food-service", "glass-glazing"],
    nearby: ["delano", "shafter", "tehachapi", "kern-county"],
    proof: ["tm-hauling", "phils"],
    faqs: [
      [
        "Do you only work with Bakersfield businesses?",
        "No. Bakersfield is home base and most clients are in Kern County, but audits, builds and maintenance are delivered remotely, so businesses elsewhere in California and the rest of the United States are served the same way."
      ],
      [
        "How long does a site take to build?",
        `Scope comes first. Once access and content are ready, a build typically lands in about ${DELIVERY_TIMELINE}. Anything outside the written scope is quoted before it starts.`
      ],
      [
        "What does the $500 audit actually include?",
        "A website-to-quote and mobile journey test, a local visibility and listing consistency review, a comparison against competitors, prioritized findings, and a documented retest if you approve the repairs."
      ]
    ]
  },
  {
    slug: "delano",
    name: "Delano",
    indexable: false,
    type: "City",
    label: "Delano, CA",
    title: "Website Design in Delano, CA",
    description:
      "Websites and missed-call recovery for Delano businesses in Kern County's grape and citrus country. A $500 audit first, repairs only if you approve them.",
    intro:
      "Delano runs on relationships and word of mouth. A website should make the next call easier, not act as a brochure nobody opens on a phone.",
    body: [
      "Delano sits in the middle of Kern County's table grape and citrus country, and much of the local economy moves through family operations, farm services and trucking. Buyers here still check a business on a phone, often while standing in a field or beside a truck, and a site that takes six seconds to load has already lost them.",
      "On a phone, small-business sites tend to fail in the same few ways: a carousel that pushes the phone number below the fold, a tap-to-call link that is only a line of text, and no local business markup, so search engines have to guess which town the business actually serves.",
      "Our work starts with the $500 audit. You get the findings in writing, including what to fix yourself if you would rather not hire us for the repairs."
    ],
    industries: ["hauling", "food-service", "home-builders"],
    nearby: ["bakersfield", "shafter", "kern-county"],
    proof: ["tm-hauling"],
    faqs: [
      [
        "Is Delano inside your service area?",
        "Yes. Delano, Shafter, Tehachapi, Bakersfield and the rest of Kern County are the primary service area. Work is delivered remotely, and phone support runs on the published number."
      ],
      [
        "Do you have to be in Delano to build the site?",
        "No. Access is set up in accounts you own, work happens remotely, and the handoff is documented. The only reason to meet in person is if you want to."
      ],
      [
        "What is the difference between the audit and the build?",
        "The audit is $500 and produces written findings, credited toward the repair package you choose. Each package is priced in writing after the audit."
      ]
    ]
  },
  {
    slug: "shafter",
    name: "Shafter",
    indexable: false,
    type: "City",
    label: "Shafter, CA",
    title: "Website Design in Shafter, CA",
    description:
      "Website audits and builds for Shafter businesses along the 43 and 99 corridor, with mobile speed, schema and call routing tested before handoff.",
    intro:
      "Shafter is a working town on a busy corridor. When someone searches for a service here, they usually want a phone answered today.",
    body: [
      "Shafter sits along the Highway 43 corridor beside the 99, with agriculture and processing on one side and warehousing and freight on the other. Residential growth has brought new buyers into town who did not grow up knowing which local business to call, which is exactly the moment a website and a Google listing have to be accurate.",
      "That audience searches on a phone and judges on speed and clarity. If your hours, service area or phone number are stale or missing, the searcher moves on without ever telling you they looked.",
      "We start by measuring what a visitor actually hits: page speed, whether the structured data names your town, and whether the contact path works on a phone with one bar of signal."
    ],
    industries: ["hauling", "home-builders", "food-service"],
    nearby: ["bakersfield", "delano", "kern-county"],
    proof: ["tm-hauling", "harbison-standard"],
    faqs: [
      [
        "Do you work with Shafter contractors and hauling companies?",
        "Yes. Hauling, trades, processing and property businesses are most of what we work on. T&M Hauling, a Bakersfield crew serving Kern County, is a published example."
      ],
      [
        "Can you fix a slow site without rebuilding it?",
        "Often, yes. The audit identifies what is actually costing load time and lost taps before anyone proposes a rebuild. Some findings are repairs; some are rebuilds; the report says which is which."
      ],
      [
        "How do I know what it costs before I commit?",
        "The audit is $500 and is credited toward a package if you go ahead. Every package is scoped and priced in writing first, and third-party costs such as hosting and phone service are listed before signature."
      ]
    ]
  },
  {
    slug: "tehachapi",
    name: "Tehachapi",
    type: "City",
    label: "Tehachapi, CA",
    title: "Website Design in Tehachapi, CA",
    description:
      "Websites for Tehachapi builders, property businesses and mountain-community services, built for buyers who research long before they call.",
    intro:
      "Tehachapi buyers are not impulse buyers. They compare plan catalogs, drive the mountain roads, then call. The site has to survive all of that.",
    body: [
      "The Tehachapi valley runs on wind energy, rural property and building. Buyers looking at a home here research for weeks or months: floor plans, release availability, financing, road access. If those answers are not on the site, the builder gets a phone call that could have been an informed one, or gets nothing at all.",
      "Two published COAI builds are in Tehachapi. Aspen II Homes presents Sunset Retreat and its plan catalog with financing and availability paths, and Harbison Standard connects real estate, development and investing across Tehachapi, Bakersfield and Kern County.",
      "Mountain-community businesses also deal with a smaller pool of searchers, which makes listing accuracy and local markup matter more than volume. There is no room for a wrong phone number."
    ],
    industries: ["home-builders", "glass-glazing", "hauling"],
    nearby: ["bakersfield", "kern-county", "shafter"],
    proof: ["aspen-ii", "harbison-standard"],
    faqs: [
      [
        "Do you build sites for home builders specifically?",
        "Yes. Plan catalogs, community releases, financing information and availability paths are the core of a builder site. Aspen II Homes in Tehachapi is the clearest published example."
      ],
      [
        "Do you serve the mountain communities above Tehachapi?",
        "Yes. Tehachapi, Stallion Springs, Bear Valley Springs and the surrounding mountain communities are covered, along with the rest of Kern County."
      ],
      [
        "What does it cost to find out?",
        "The audit is $500 and produces written findings, credited toward a package if you go ahead. Two Tehachapi builds are published with their live URLs on our work page, so you can visit them yourself rather than take our word for it."
      ]
    ]
  },
  {
    slug: "kern-county",
    name: "Kern County",
    type: "AdministrativeArea",
    label: "Kern County, CA",
    title: "Website Design Across Kern County, CA",
    description:
      "One Bakersfield-based team building websites and inquiry systems for oil, agriculture, logistics and construction businesses across Kern County.",
    intro:
      "Kern County is larger than several states and its economy does not act like one market. The site has to say plainly where you work and who you serve.",
    body: [
      "Energy, agriculture, logistics and construction dominate different corners of Kern County, and the buyer in Delano is not the buyer in Tehachapi. A single homepage that vaguely claims to serve everyone is how a business ends up ranking for nothing in particular.",
      "We handle that with real pages for the towns and trades that matter, accurate service-area markup, and contact paths tested on a phone rather than a desktop. Where a business genuinely covers the whole county, the site says so and links the towns.",
      "Audits and builds are delivered remotely from Bakersfield, with phone support on the published number and a documented handoff so the accounts and code stay in your name."
    ],
    industries: ["home-builders", "hauling", "food-service", "glass-glazing"],
    nearby: ["bakersfield", "delano", "shafter", "tehachapi"],
    proof: ["aspen-ii", "tm-hauling", "phils"],
    faqs: [
      [
        "Which towns does COAI cover?",
        "Bakersfield, Delano, Shafter and Tehachapi have their own pages, and the rest of Kern County is covered from Bakersfield. Work outside California is handled remotely."
      ],
      [
        "Is a county page enough to rank in each town?",
        "No, and we will not claim it is. Rankings are decided by search engines and depend on competition, listings and reviews. Separate pages exist so each town has something accurate to rank with."
      ],
      [
        "Do you charge differently for county-wide work?",
        "Scope drives the price, not geography. The audit is $500, credited toward a package, and every package is quoted in writing before work starts."
      ]
    ]
  }
];

export const PLACE_SLUGS = PLACES.map((place) => place.slug);

export function getPlace(slug: string): Place | undefined {
  return PLACES.find((place) => place.slug === slug);
}

/** Places that have a typed city record, so the local Service schema can name the town. */
export function isTypedCity(slug: string): slug is keyof typeof SERVED_CITIES {
  return slug in SERVED_CITIES;
}

export type Industry = {
  slug: string;
  name: string;
  title: string;
  description: string;
  intro: string;
  /** Portfolio case id used as published proof. */
  proof: string;
  problems: string[];
  buildIncludes: string[];
  faqs: [string, string][];
};

export const INDUSTRIES: Industry[] = [
  {
    slug: "home-builders",
    name: "Home Builders",
    title: "Websites for Home Builders",
    description:
      "Builder websites with plan catalogs, community release details, financing information and a clear inquiry path. Built on code the builder owns.",
    intro:
      "A builder site is read long before anyone calls. Plans, releases, pricing guidance and financing have to be answerable without a salesperson on the phone.",
    proof: "aspen-ii",
    problems: [
      "Plan details spread across PDFs and social posts, with no single page a buyer can send to a spouse.",
      "Release and availability information that goes stale, so buyers call to ask what is actually available.",
      "Financing and pricing questions answered only by phone, which filters out serious buyers late.",
      "A contact form that reaches a salesman's personal inbox and dies there."
    ],
    buildIncludes: [
      "Plan catalog with room for square footage, beds, baths and options",
      "Community release pages that can be updated without a developer",
      "Financing information presented as a starting point, not a quote",
      "Inquiry path that routes to a named person and confirms receipt",
      "Local business and service markup naming the towns you build in"
    ],
    faqs: [
      [
        "Can buyers see plans without downloading a PDF?",
        "Yes. Plans are individual pages with the details a buyer compares, which also gives search engines something to index. The PDF can still be there for download."
      ],
      [
        "How do you handle pricing on a builder site?",
        "As guidance with a clear invitation to confirm, not as a fixed quote. Aspen II Homes states that pricing and availability should be confirmed with the builder, and the site is built to say the same."
      ],
      [
        "Do you connect the site to a CRM?",
        "If the scope includes it. Lead capture, CRM routing and missed-call recovery are part of the Missed-Call Text-Back + CRM package, and each integration is confirmed in writing."
      ]
    ]
  },
  {
    slug: "hauling",
    name: "Hauling and Junk Removal",
    title: "Websites for Hauling and Junk Removal",
    description:
      "Hauling websites built around the phone: tap-to-call, text-photo estimates, service-area pages and before-and-after proof that loads fast on mobile.",
    intro:
      "Hauling is a phone business. Whoever answers first usually wins the job, so the site's job is to make calling effortless.",
    proof: "tm-hauling",
    problems: [
      "A phone number that is an image, so it cannot be tapped on a phone.",
      "No text option, when half of the customers would rather send a photo of the pile.",
      "No service-area pages, so the site never shows up for the neighborhoods it actually covers.",
      "Gallery images that are unoptimized, which makes the heaviest page of the site the one buyers see first."
    ],
    buildIncludes: [
      "Sticky tap-to-call and text actions on mobile",
      "Text-photo estimate instructions written for one-handed reading",
      "Neighborhood and town pages for the areas actually served",
      "Before-and-after gallery with compressed images",
      "Missed-call text-back workflow, consent and opt-out handled first"
    ],
    faqs: [
      [
        "How fast can a missed call get a text back?",
        "The workflow responds as soon as the carrier and the platform deliver it. Timing depends on the carrier and Twilio availability, which is why it is tested before handoff rather than assumed."
      ],
      [
        "Do customers have to opt in to receive texts?",
        "Yes. Consent, opt-out language and carrier registration are handled before any message is sent. Communications features are conditional on that."
      ],
      [
        "Can you work with my existing phone number?",
        "Usually. The audit checks how calls are currently routed before anything changes."
      ]
    ]
  },
  {
    slug: "food-service",
    name: "Food Service",
    title: "Websites for Restaurants and Food Service",
    description:
      "Restaurant and food-service websites built for the questions people actually ask on a phone: hours, location, menu, ordering and directions.",
    intro:
      "Most restaurant website visits are one of four questions asked on a phone: are you open, where are you, what do you have, and how do I order.",
    proof: "phils",
    problems: [
      "Hours buried in a footer, or wrong on the site and right on Google.",
      "A menu that is a photo of a laminated sheet, unreadable on a phone.",
      "Directions that open a map in a different city because the address is not marked up.",
      "Online ordering links that dead-end during the busiest hours."
    ],
    buildIncludes: [
      "Hours and address in the markup search engines read, not just on the page",
      "A menu that is text, so it loads fast and can be read aloud or translated",
      "One-tap directions, call and ordering actions",
      "Local business markup with the cuisine and service type named",
      "A structure an owner can update without calling anyone"
    ],
    faqs: [
      [
        "Can you keep the menu editable by the owner?",
        "Yes. The handoff includes ownership of the account the site runs on, and the menu is structured so prices can be changed without touching code."
      ],
      [
        "Do you build ordering systems?",
        "No. Existing ordering platforms are linked and tested instead. Building a payment pipeline is a different project and would need its own scope."
      ],
      [
        "Do you work with food trucks?",
        "Yes. For a truck, the schedule and the current location matter more than a menu, so the site is built around those two things."
      ]
    ]
  },
  {
    slug: "glass-glazing",
    name: "Glass and Glazing",
    title: "Websites for Glass and Glazing Contractors",
    description:
      "Commercial glass and glazing websites built for call-first buying, with service scope, project proof and a contact path tested on mobile.",
    intro:
      "Commercial glass is bought by general contractors and property managers who need to know scope, service area and who answers the phone.",
    proof: "mgs",
    problems: [
      "Service scope written in vague marketing language instead of the work actually performed.",
      "No project proof, so a general contractor has no reason to trust the bid.",
      "Contact forms that reach a shared inbox with no owner.",
      "A site that is unusable on a phone in a job trailer."
    ],
    buildIncludes: [
      "Service scope written the way a general contractor reads it",
      "Project and capability proof, with photos served at sizes a phone can handle",
      "Call-first contact path with a named owner and a stated response route",
      "Industrial service markup naming the areas served",
      "Handbook of access so the business keeps its own accounts"
    ],
    faqs: [
      [
        "Do you work with commercial glazing companies outside California?",
        "Yes. Master Glass Solutions, a commercial glass and glazing contractor, is a published build. Work is delivered remotely."
      ],
      [
        "Can you present capabilities without making claims we cannot support?",
        "That is the standard we hold: scope, named work and photographs of the work. No fabricated project counts and no performance promises."
      ],
      [
        "Who owns the site afterwards?",
        "You do. Code, domain, hosting and analytics live in accounts your business controls, and the handoff is documented."
      ]
    ]
  }
];

export const INDUSTRY_SLUGS = INDUSTRIES.map((industry) => industry.slug);

export function getIndustry(slug: string): Industry | undefined {
  return INDUSTRIES.find((industry) => industry.slug === slug);
}
