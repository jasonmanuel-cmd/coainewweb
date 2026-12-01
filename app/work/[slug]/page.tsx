import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import {
  BulletCards,
  ClosingCta,
  LinkRow,
  LocalHero,
  Prose,
  Section
} from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { getIndustry, getPlace } from "@/lib/local-seo";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { getWorkCase, WORK_CASES, workRecord } from "@/lib/work-cases";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return WORK_CASES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const workCase = getWorkCase(slug);
  if (!workCase) return {};
  return pageMetadata({
    title: `${workCase.title} Website Build`,
    description: workCase.description,
    path: `/work/${workCase.slug}`,
    modified: "2026-11-30"
  });
}

export default async function WorkCasePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const workCase = getWorkCase(slug);
  if (!workCase) notFound();

  const record = workRecord(workCase.id);
  const path = `/work/${workCase.slug}`;
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Work", path: "/work" },
    { name: record.client, path }
  ]);

  const industries = workCase.industries.map((id) => getIndustry(id)).filter((item) => item !== undefined);
  const places = workCase.places.map((id) => getPlace(id)).filter((item) => item !== undefined);

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />

      <LocalHero
        label={record.industryLabel}
        title={
          <>
            {record.client}: <span className="m-text-green">{record.location.split(" · ")[0]}</span>
          </>
        }
        sub={workCase.summary}
        actions={
          <>
            <a href={record.liveUrl} target="_blank" rel="noopener noreferrer" className="m-btn-primary">
              Open the live site
            </a>
            <Link href="/intake" className="m-btn-ghost">
              Request the $200 diagnostic
            </Link>
            <Link href="/check" className="m-btn-ghost">
              Check my own site
            </Link>
          </>
        }
      />

      {record.previewImage ? (
        <Section label="The live site" heading={`${record.client}, as it runs today.`}>
          <Image
            src={record.previewImage}
            alt={record.previewAlt ?? `${record.client} website preview`}
            width={1200}
            height={750}
            sizes="(max-width: 900px) 100vw, 900px"
            style={{ width: "100%", height: "auto", borderRadius: 16 }}
          />
          <Prose paragraphs={[`Location: ${record.location}. Live at ${record.liveUrl.replace(/^https?:\/\//, "")}.`]} />
        </Section>
      ) : null}

      <Section label="What it does" heading="The job the site performs." tinted>
        <BulletCards items={workCase.whatItDoes.map((item) => ({ title: item }))} />
      </Section>

      <Section label="Why it is shaped that way" heading="The thinking behind the build.">
        <Prose paragraphs={workCase.whyItIsBuiltThisWay} />
      </Section>

      <Section label="Built with" heading="Pages and paths included in the scope." tinted>
        <BulletCards items={record.built.map((item) => ({ title: item }))} />
      </Section>

      {industries.length > 0 || places.length > 0 ? (
        <Section label="Related" heading="Other pages that mention this work.">
          {industries.length > 0 ? (
            <>
              <p className="m-section-label">By trade</p>
              <LinkRow links={industries.map((item) => ({ name: item.name, href: `/industries/${item.slug}` }))} />
            </>
          ) : null}
          {places.length > 0 ? (
            <>
              <p className="m-section-label">By town</p>
              <LinkRow links={places.map((item) => ({ name: item.name, href: `/website-design/${item.slug}` }))} />
            </>
          ) : null}
          <LinkRow links={[{ name: "All published builds", href: "/work" }]} />
        </Section>
      ) : null}

      <ClosingCta
        heading={
          <>
            Want this kind of build for <span className="m-text-green">your business?</span>
          </>
        }
        body="The diagnostic is $200 and produces written findings. If a build like this is the right answer, it is scoped and priced before anything starts."
      />
    </MarketingLayout>
  );
}
