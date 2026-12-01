import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import {
  ClosingCta,
  FaqBlock,
  LinkRow,
  LocalHero,
  Section
} from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { LAUNCH_OFFERS } from "@/lib/coai-launch";
import { INDUSTRIES, PLACES } from "@/lib/local-seo";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, faqPageJsonLd, launchOfferCatalogJsonLd, serviceJsonLd } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: "Website Design for Kern County Service Businesses",
  description:
    "Call-first websites for Kern County trades and service businesses. Custom code you own, tested contact paths, and a $200 diagnostic before anyone proposes a rebuild.",
  path: "/website-design",
  modified: "2026-11-30"
});

const HUB_FAQS: [string, string][] = [
  [
    "Do I have to replace my website?",
    "No. The diagnostic identifies what is actually costing you calls and inquiries. Some findings are repairs to the existing site, some are rebuilds, and the written report says which is which before you spend anything."
  ],
  [
    "What does a site cost?",
    "The diagnostic is $200, with a further $300 for the agreed repairs, $500 total. A full custom build is the COAI Revenue Engine at $1,997 plus $297 a month for management. Third-party hosting and phone service are paid directly by you, in your own accounts."
  ],
  [
    "Why do you lead with a diagnostic instead of a proposal?",
    "Because most businesses are told to rebuild before anyone has tested their phone, forms or listings. A written set of findings is a cheaper first step than a new website that solves the wrong problem."
  ]
];

export default function WebsiteDesignPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Website design", path: "/website-design" }
  ]);
  const service = serviceJsonLd(
    "Website design for service businesses",
    "Call-first website builds, diagnostics and repair for trades and service businesses in Bakersfield, Kern County and remotely across the United States.",
    "/website-design"
  );

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />
      <JsonLd data={service} />
      <JsonLd data={launchOfferCatalogJsonLd()} />
      <JsonLd data={faqPageJsonLd(HUB_FAQS.map(([question, answer]) => ({ question, answer })), { path: "/website-design" })} />

      <LocalHero
        label="Website design"
        title={
          <>
            A website that gets <span className="m-text-green">the phone answered.</span>
          </>
        }
        sub="We build call-first sites for trades and service businesses, then test the path from search result to answered call before anyone hands you the keys. Code, domain, hosting and analytics stay in your name."
      />

      <Section
        label="How this works"
        heading={
          <>
            Find the problem, fix it, then <span className="m-text-green">decide about a build.</span>
          </>
        }
      >
        <div className="m-text-block">
          <p>
            A new website is a large purchase and usually not the first thing a business needs. Most of what we find is
            cheaper than a rebuild: a phone number that cannot be tapped, a form that reaches nobody, hours that disagree
            with Google, markup that never names the town the business serves.
          </p>
          <p>
            So the first step is a $200 diagnostic with findings in writing. If you approve the repairs, they are $300
            more, due on completion. If the honest answer is that the site needs replacing, that is a separate scope and
            you get the number before anyone starts.
          </p>
        </div>
        <div className="m-feature-grid">
          {LAUNCH_OFFERS.map((offer) => (
            <div key={offer.id} className="m-feature-card">
              <h3>{offer.name}</h3>
              <p>
                <strong>{offer.price}</strong> · {offer.billing}
              </p>
              <p>{offer.description}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        label="By town"
        heading={
          <>
            Local pages, not one page <span className="m-text-green">pretending to cover the county.</span>
          </>
        }
        tinted
      >
        <div className="m-text-block">
          <p>
            Each town gets its own page so a search engine has something accurate to rank, and so you can see the work
            we have already done near you.
          </p>
        </div>
        <BulletLinks
          items={PLACES.map((place) => ({
            title: place.name,
            text: place.intro,
            href: `/website-design/${place.slug}`
          }))}
        />
      </Section>

      <Section
        label="By trade"
        heading={
          <>
            Built around the way <span className="m-text-green">your customers buy.</span>
          </>
        }
      >
        <BulletLinks
          items={INDUSTRIES.map((industry) => ({
            title: industry.name,
            text: industry.intro,
            href: `/industries/${industry.slug}`
          }))}
        />
        <LinkRow
          links={[
            { name: "See the live client builds", href: "/work" },
            { name: "Run the free site check", href: "/check" }
          ]}
        />
      </Section>

      <Section label="Questions" heading="Before you spend anything." tinted>
<FaqBlock faqs={HUB_FAQS} />
      </Section>

      <ClosingCta
        heading={
          <>
            Start with findings, <span className="m-text-green">not a pitch.</span>
          </>
        }
        body="The diagnostic is $200 and you keep the report whether or not you hire us for the repairs."
      />
    </MarketingLayout>
  );
}

function BulletLinks({ items }: { items: { title: string; text: string; href: string }[] }) {
  return (
    <div className="m-feature-grid">
      {items.map((item) => (
        <Link key={item.href} href={item.href} className="m-feature-card">
          <h3>{item.title}</h3>
          <p>{item.text}</p>
          <span className="m-text-green">Open {item.title} &gt;</span>
        </Link>
      ))}
    </div>
  );
}
