import {
  BUSINESS_HOURS,
  CONTACT,
  SITE_DESCRIPTION,
  FOUNDER_TRADE_YEARS,
  FOUNDER,
  GEO,
  HAS_MAP_URL,
  LEGAL_NAME,
  ORG_ID,
  FOUNDER_ID,
  ORG_NAME,
  OFFERS,
  SAME_AS,
  FOUNDER_SAME_AS,
  SITE_URL,
  AREA_SERVED,
  WEBSITE_ID,
  SERVED_CITIES,
  type CitySlug
} from "./site";
import type { Article, BreadcrumbList, FAQPage, Graph, OfferCatalog, Service, WebSite } from "schema-dts";
import { LAUNCH_FAQS, LAUNCH_OFFERS } from "./coai-launch";
import { PACKAGES } from "./pricing";

/**
 * Real, named client testimonials. Keep ratingCount/reviewCount in sync with the
 * count of entries here AND with the Google Business Profile review count.
 */
export const CLIENT_REVIEWS = [
  { author: "Ryan & Ted", body: "Jason is genuinely extremely impressive. He is an adept coder, he can design websites and AI systems in weeks. He has transformed our business." },
  { author: "Edwin Ward", body: "Jason did an amazing job building my website from live results to sleek design he did it all." },
  { author: "Matthew Hoover", body: "Jason just completed a website for our Record Label. He did professional, technical, amazing job on our website." },
  { author: "Christopher Moore", body: "Jason at Chaotically Organized AI helped our business build a great website that helped give us better online presence." },
  { author: "Los boricuas", body: "Great professional work and talented. I started making money with the website he built me." },
  { author: "Master Glass Solutions | mgsusa.llc", body: "Jason at COAI built a call-first website that catches our jobs even when we can't answer every call. The site is fast, finds us on Google, and every missed call gets a text-back." }
] as const;

export function organizationJsonLd(): Graph {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        // Two types is valid JSON-LD (and what Google reads today); schema-dts models one type per node.
        "@type": ["ProfessionalService", "LocalBusiness"] as unknown as "ProfessionalService",
        "@id": ORG_ID,
        name: ORG_NAME,
        legalName: LEGAL_NAME,
        description: SITE_DESCRIPTION,
        url: SITE_URL,
        logo: `${SITE_URL}/coai-logo-square.png`,
        telephone: CONTACT.phoneE164,
        email: CONTACT.email,
        /**
         * Service-area business: no street address, because there is no office
         * to visit. Locality and region only — this is the pattern Google
         * expects for an SAB, and it must match how the Google Business Profile
         * is configured (address hidden, service area set).
         */
        address: {
          "@type": "PostalAddress",
          addressLocality: CONTACT.city,
          addressRegion: CONTACT.region,
          addressCountry: CONTACT.country
        },
        /** Centre of the service area, not an office pin. */
        serviceArea: [...AREA_SERVED],
        geo: {
          "@type": "GeoCoordinates",
          latitude: GEO.latitude,
          longitude: GEO.longitude
        },
        hasMap: HAS_MAP_URL,
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [...BUSINESS_HOURS.days],
          opens: BUSINESS_HOURS.weekday.opens,
          closes: BUSINESS_HOURS.weekday.closes
        },
        sameAs: [...SAME_AS],
        founder: { "@id": FOUNDER_ID },
        areaServed: [...AREA_SERVED],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: CONTACT.phoneE164,
          email: CONTACT.email,
          availableLanguage: "English"
        },
        priceRange: "From $500"
      },
      {
        "@type": "Person",
        "@id": FOUNDER_ID,
        name: FOUNDER.name,
        jobTitle: FOUNDER.role,
        email: FOUNDER.email,
        url: `${SITE_URL}/about`,
        sameAs: [...FOUNDER_SAME_AS],
        description: `Founder of Chaotically Organized AI, Bakersfield CA. ${FOUNDER_TRADE_YEARS} years in construction and the trades, now helping small trade businesses set up and learn practical AI workflows.`,
        worksFor: { "@id": ORG_ID }
      }
    ]
  };
}

import type { WithContext } from "schema-dts";

export function webSiteJsonLd(): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: ORG_NAME,
    url: SITE_URL,
    publisher: { "@id": ORG_ID },
    description: SITE_DESCRIPTION,
    inLanguage: "en-US"
    // No SearchAction: this site has no site search, so advertising one in
    // schema would mislead crawlers (God Mode audit, SEO fixes #2).
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === "/" ? "" : item.path}`
    }))
  };
}

export function serviceJsonLd(serviceName: string, description: string, path?: string, price?: string | number): WithContext<Service> {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: serviceName,
    description,
    serviceType: serviceName,
    ...(path ? { url: `${SITE_URL}${path}` } : {}),
    provider: { "@id": ORG_ID },
    areaServed: [...AREA_SERVED],
    ...(price !== undefined
      ? { offers: { "@type": "Offer", price: String(price), priceCurrency: "USD" } }
      : {})
  };
}

/**
 * OfferCatalog for /pricing: the base website and the three packages, built from
 * lib/pricing.ts so structured data can never disagree with the visible prices.
 */
export function pricingCatalogJsonLd(): WithContext<OfferCatalog> {
  const offer = (name: string, description: string, low: number, high: number) => ({
    "@type": "Offer" as const,
    name,
    description,
    priceCurrency: "USD",
    ...(low === high
      ? { price: String(low) }
      : { priceSpecification: { "@type": "PriceSpecification" as const, minPrice: low, maxPrice: high, priceCurrency: "USD" } }),
    itemOffered: { "@type": "Service" as const, name, provider: { "@id": ORG_ID }, areaServed: [...AREA_SERVED] }
  });
  const website = Number(OFFERS.website.priceNumeric);
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "COAI websites and packages",
    url: `${SITE_URL}/pricing`,
    itemListElement: [
      offer(OFFERS.website.name, OFFERS.website.summary, website, website),
      ...PACKAGES.map((pkg) =>
        offer(`${pkg.name} package`, `${pkg.tagline} ${pkg.breakdown}.`, pkg.numeric.low, pkg.numeric.high)
      )
    ]
  };
}

/**
 * OfferCatalog for the home page's audit and three repair packages, built from LAUNCH_OFFERS so structured
 * data cannot disagree with the visible prices.
 */
export function launchOfferCatalogJsonLd(): WithContext<OfferCatalog> {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "COAI business audit and repair packages",
    url: `${SITE_URL}/#solutions`,
    itemListElement: LAUNCH_OFFERS.map((offer) => {
      // Only the audit has a published price. Packages are quoted after it, so they carry no
      // price at all rather than a number the business has not set.
      const amount = Number(offer.price.replace(/[^0-9]/g, ""));
      const hasPrice = amount > 0;
      return {
        "@type": "Offer" as const,
        name: offer.name,
        description: `${offer.description} ${offer.billing}.`,
        url: `${SITE_URL}/#${offer.id}`,
        ...(hasPrice ? { price: String(amount), priceCurrency: "USD" } : {}),
        itemOffered: {
          "@type": "Service" as const,
          name: offer.name,
          serviceType: offer.name,
          provider: { "@id": ORG_ID },
          areaServed: [...AREA_SERVED]
        }
      };
    })
  };
}

/** Generate Service schema scoped to a specific city — for location pages. */
export function localServiceJsonLd(slug: CitySlug): WithContext<Service> {
  const city = SERVED_CITIES[slug];
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${city.name} website design services`,
    description: city.serviceDesc,
    serviceType: "Website Design",
    provider: { "@id": ORG_ID },
    areaServed: [
      {
        "@type": "City",
        name: city.name,
        address: { "@type": "PostalAddress", addressRegion: city.region, addressCountry: "US" }
      },
      {
        "@type": "AdministrativeArea",
        name: "Kern County",
        address: { "@type": "PostalAddress", addressRegion: "CA", addressCountry: "US" }
      }
    ],
    offers: {
      "@type": "Offer",
      price: OFFERS.website.priceNumeric,
      priceCurrency: "USD"
    }
  };
}

export function articleJsonLd({
  headline,
  description,
  path,
  datePublished,
  dateModified
}: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified?: string;
}): WithContext<Article> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    url: `${SITE_URL}${path}`,
    datePublished,
    dateModified: dateModified ?? datePublished,
    author: {
      "@type": "Person",
      name: FOUNDER.name,
      url: `${SITE_URL}/about`
    },
    publisher: { "@id": ORG_ID }
  };
}

export function faqPageJsonLd(
  qa: { question: string; answer: string }[],
  page?: { path: string; name?: string }
): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(page
      ? { "@id": `${SITE_URL}${page.path}#faq`, url: `${SITE_URL}${page.path}#faq`, name: page.name ?? "Frequently asked questions" }
      : {}),
    mainEntity: qa.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

/**
 * FAQPage for the home page. Built from LAUNCH_FAQS so the markup Google and answer
 * engines read is the same text a visitor sees in the #faq section. /faq is a redirect
 * to /#faq, so this is the only FAQPage on a live URL.
 */
export function launchFaqJsonLd(): WithContext<FAQPage> {
  return faqPageJsonLd(
    LAUNCH_FAQS.map(([question, answer]) => ({ question, answer })),
    { path: "/", name: "COAI service and pricing questions" }
  );
}
