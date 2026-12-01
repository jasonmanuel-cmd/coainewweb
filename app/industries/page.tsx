import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import {
  ClosingCta,
  LinkRow,
  LocalHero,
  Prose,
  Section
} from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { INDUSTRIES } from "@/lib/local-seo";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { PLACES } from "@/lib/local-seo";

export const metadata: Metadata = pageMetadata({
  title: "Industries We Build For",
  description:
    "Home builders, hauling, food service and commercial glass. Each page shows the problems that trade actually has and the build that answers them.",
  path: "/industries",
  modified: "2026-11-30"
});

export default function IndustriesIndexPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" }
  ]);

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />

      <LocalHero
        label="Industries"
        title={
          <>
            The trade decides <span className="m-text-green">what the site has to do.</span>
          </>
        }
        sub="A hauling company needs a ringing phone in ten seconds. A home builder needs a plan catalog a buyer can read for three weeks. Those are different websites."
      />

      <Section label="Trades" heading="Pick the one closest to your work.">
        <div className="m-feature-grid">
          {INDUSTRIES.map((industry) => (
            <a key={industry.slug} href={`/industries/${industry.slug}`} className="m-feature-card">
              <h3>{industry.name}</h3>
              <p>{industry.intro}</p>
              <span className="m-text-green">Open {industry.name} &gt;</span>
            </a>
          ))}
        </div>
      </Section>

      <Section label="Coverage" heading="Where the work happens." tinted>
        <Prose
          paragraphs={[
            "Most clients are in Bakersfield, Delano, Shafter and Tehachapi, with the rest of Kern County covered from Bakersfield. Diagnostics and builds are delivered remotely, so the same process applies anywhere in the United States."
          ]}
        />
        <LinkRow links={PLACES.map((place) => ({ name: place.name, href: `/website-design/${place.slug}` }))} />
      </Section>

      <ClosingCta
        heading={
          <>
            Not sure which one you are? <span className="m-text-green">Start with the check.</span>
          </>
        }
        body="The free site check reads your public markup and mobile speed. The $200 diagnostic covers the parts software cannot see: the phone, the follow-up and the listings."
      />
    </MarketingLayout>
  );
}
