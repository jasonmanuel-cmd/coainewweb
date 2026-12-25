import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import {
  ClosingCta,
  FaqBlock,
  LinkRow,
  LocalHero,
  Prose,
  Section
} from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { getIndustry, getPlace, isTypedCity, PLACES } from "@/lib/local-seo";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, faqPageJsonLd, localServiceJsonLd } from "@/lib/schema";
import { AREA_SERVED, CONTACT, ORG_ID } from "@/lib/site";
import { workForPlace } from "@/lib/work-cases";

type Params = { place: string };

export function generateStaticParams(): Params[] {
  return PLACES.map((place) => ({ place: place.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { place } = await params;
  const record = getPlace(place);
  if (!record) return {};
  const meta = pageMetadata({
    title: record.title,
    description: record.description,
    path: `/website-design/${record.slug}`,
    modified: record.slug === "bakersfield" ? "2026-12-23" : "2026-11-30"
  });
  return record.indexable === false ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function PlacePage({ params }: { params: Promise<Params> }) {
  const { place: slug } = await params;
  const place = getPlace(slug);
  if (!place) notFound();

  const path = `/website-design/${place.slug}`;
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Website design", path: "/website-design" },
    { name: place.name, path }
  ]);

  /**
   * Cities with a typed record reuse the site's city Service schema. The county page is not a
   * city, so it names the administrative area instead of pretending to be one.
   */
  const service = isTypedCity(place.slug)
    ? localServiceJsonLd(place.slug)
    : {
        "@context": "https://schema.org" as const,
        "@type": "Service" as const,
        name: `Website design across ${place.name}`,
        description: place.description,
        serviceType: "Website design",
        provider: { "@id": ORG_ID },
        areaServed: [...AREA_SERVED]
      };

  const faq = faqPageJsonLd(
    place.faqs.map(([question, answer]) => ({ question, answer })),
    { path, name: `${place.name} service questions` }
  );

  const proof = workForPlace(place.slug);
  const nearby = PLACES.filter((other) => place.nearby.includes(other.slug));
  const industries = place.industries.map((id) => getIndustry(id)).filter((industry) => industry !== undefined);

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />
      <JsonLd data={service} />
      <JsonLd data={faq} />

      <LocalHero
        label={place.label}
        title={
          <>
            {place.name} <span className="m-text-green">website design</span>
          </>
        }
        sub={place.intro}
        actions={place.slug === "bakersfield" ? (
          <>
            <Link href="/intake?pkg=scorecard" className="m-btn-primary">Get my free Scorecard</Link>
            <Link href="/work/t-m-hauling" className="m-btn-ghost">See a local website build</Link>
            <a href={"tel:" + CONTACT.phoneE164} className="m-btn-ghost">Call {CONTACT.phoneDisplay}</a>
          </>
        ) : undefined}
      />

      <Section
        label={`Working in ${place.name}`}
        heading={
          <>
            What a {place.name} buyer actually does <span className="m-text-green">before they call.</span>
          </>
        }
      >
        <Prose paragraphs={place.body} />
      </Section>

      {proof.length > 0 ? (
        <Section label="Published work" heading="Builds you can open yourself." tinted>
          <div className="m-feature-grid">
            {proof.map((item) => (
              <Link key={item.slug} href={`/work/${item.slug}`} className="m-feature-card">
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <span className="m-text-green">Read the {item.title} build &gt;</span>
              </Link>
            ))}
          </div>
          <LinkRow
            links={[
              { name: "All published builds", href: "/work" },
              { name: "Run the free site check", href: "/check" }
            ]}
          />
        </Section>
      ) : null}

      {industries.length > 0 ? (
        <Section label="Trades nearby" heading={`Who we build for in ${place.name}.`}>
          <div className="m-feature-grid">
            {industries.map((industry) => (
              <Link key={industry.slug} href={`/industries/${industry.slug}`} className="m-feature-card">
                <h3>{industry.name}</h3>
                <p>{industry.intro}</p>
                <span className="m-text-green">Open {industry.name} &gt;</span>
              </Link>
            ))}
          </div>
        </Section>
      ) : null}

      <Section label="Questions" heading={`${place.name} questions, answered plainly.`} tinted>
        <FaqBlock faqs={place.faqs} />
      </Section>

      <Section label="Also serving" heading="Nearby towns and the county page.">
        <LinkRow links={nearby.map((other) => ({ name: other.name, href: `/website-design/${other.slug}` }))} />
        <div className="m-text-block">
          <p>
            Phone support runs on {CONTACT.phoneDisplay} from {CONTACT.city}, {CONTACT.region}. Audits and builds are
            delivered remotely, so distance does not change how the work is done.
          </p>
          <p>
            Need to catch missed calls too? See <Link href="/missed-call-text-back">missed-call text-back and lead capture</Link>. Want the city pages listed together? See{" "}
            <Link href="/website-design">website design for Kern County businesses</Link>.
          </p>
        </div>
      </Section>

      <ClosingCta
        heading={
          <>
            {place.name} first, <span className="m-text-green">then the rebuild question.</span>
          </>
        }
        body={`The $500 audit produces written findings for a ${place.name} business, and you keep the report even if you fix it yourself.`}
      />
    </MarketingLayout>
  );
}
