import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import {
  BulletCards,
  ClosingCta,
  FaqBlock,
  LinkRow,
  LocalHero,
  Prose,
  Section
} from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { getIndustry, INDUSTRIES, PLACES } from "@/lib/local-seo";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, faqPageJsonLd, serviceJsonLd } from "@/lib/schema";
import { workForIndustry, workRecord } from "@/lib/work-cases";

type Params = { industry: string };

export function generateStaticParams(): Params[] {
  return INDUSTRIES.map((industry) => ({ industry: industry.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { industry } = await params;
  const record = getIndustry(industry);
  if (!record) return {};
  return pageMetadata({
    title: record.title,
    description: record.description,
    path: `/industries/${record.slug}`,
    modified: "2026-11-30"
  });
}

export default async function IndustryPage({ params }: { params: Promise<Params> }) {
  const { industry: slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) notFound();

  const path = `/industries/${industry.slug}`;
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: industry.name, path }
  ]);
  const service = serviceJsonLd(`Website design for ${industry.name}`, industry.description, path);
  const faq = faqPageJsonLd(
    industry.faqs.map(([question, answer]) => ({ question, answer })),
    { path, name: `${industry.name} website questions` }
  );

  const proof = workForIndustry(industry.slug);
  const primaryCase = proof[0];

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />
      <JsonLd data={service} />
      <JsonLd data={faq} />

      <LocalHero
        label="Industries"
        title={
          <>
            <span className="m-text-green">{industry.name}</span> websites built for the phone call
          </>
        }
        sub={industry.intro}
      />

      <Section
        label="The usual failures"
        heading={
          <>
            What goes wrong on a <span className="m-text-green">{industry.name.toLowerCase()}</span> site.
          </>
        }
      >
        <BulletCards items={industry.problems.map((problem) => ({ title: problem }))} />
      </Section>

      <Section label="What we build" heading="The parts that decide whether someone calls." tinted>
        <BulletCards items={industry.buildIncludes.map((item) => ({ title: item }))} />
      </Section>

      {primaryCase ? (
        <Section label="Published proof" heading="Open the build and judge it yourself.">
          <div className="m-feature-grid">
            {proof.map((item) => {
              const record = workRecord(item.id);
              return (
                <Link key={item.slug} href={`/work/${item.slug}`} className="m-feature-card">
                  <h3>{record.client}</h3>
                  <p>{item.summary}</p>
                  <span className="m-text-green">
                    {record.location} · read the build &gt;
                  </span>
                </Link>
              );
            })}
          </div>
          <Prose
            paragraphs={[
              "These are real sites running on accounts the clients own. Visit them, check the phone actions on your own phone, and decide whether the standard is high enough for your business."
            ]}
          />
          <LinkRow
            links={[
              { name: "All published builds", href: "/work" },
              { name: "Run the free site check", href: "/check" }
            ]}
          />
        </Section>
      ) : null}

      <Section label="Questions" heading="The ones this trade always asks." tinted>
        <FaqBlock faqs={industry.faqs} />
      </Section>

      <Section label="Where" heading="Towns with their own pages.">
        <LinkRow links={PLACES.map((place) => ({ name: place.name, href: `/website-design/${place.slug}` }))} />
      </Section>

      <ClosingCta
        heading={
          <>
            Find out what your site is <span className="m-text-green">actually doing.</span>
          </>
        }
        body="The $500 audit produces written findings for your business, and the report is yours whether or not you hire us for the repairs. If you do, the $500 is credited toward the package."
      />
    </MarketingLayout>
  );
}
