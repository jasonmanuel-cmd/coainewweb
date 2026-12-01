import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import {
  ClosingCta,
  LocalHero,
  Prose,
  Section
} from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { WORK_CASES, workRecord } from "@/lib/work-cases";

export const metadata: Metadata = pageMetadata({
  title: "Published Client Builds",
  description:
    "Real sites running on accounts their owners control. Open any of them, check the phone actions on your own phone, and judge the standard for yourself.",
  path: "/work",
  modified: "2026-11-30"
});

export default function WorkIndexPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Work", path: "/work" }
  ]);

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />

      <LocalHero
        label="Work"
        title={
          <>
            Live sites, <span className="m-text-green">owned by the businesses that paid for them.</span>
          </>
        }
        sub="Every build below runs on the client's own accounts and domain. Nothing here is a mockup, and every link opens the real site."
      />

      <Section label="Builds" heading="Open them and check the phone actions yourself.">
        <div className="m-feature-grid">
          {WORK_CASES.map((item) => {
            const record = workRecord(item.id);
            return (
              <Link key={item.slug} href={`/work/${item.slug}`} className="m-feature-card">
                {record.previewImage ? (
                  <Image
                    src={record.previewImage}
                    alt={record.previewAlt ?? `${record.client} website preview`}
                    width={640}
                    height={400}
                    sizes="(max-width: 768px) 100vw, 340px"
                    style={{ width: "100%", height: "auto" }}
                  />
                ) : null}
                <h3>{record.client}</h3>
                <p>{record.industryLabel}</p>
                <p>{item.summary}</p>
                <span className="m-text-green">Read the build &gt;</span>
              </Link>
            );
          })}
        </div>
      </Section>

      <Section label="How to read this page" heading="What we will not claim." tinted>
        <Prose
          paragraphs={[
            "There are no traffic, ranking or revenue numbers on this page, because we do not have access to each client's analytics and will not invent them. What is published is the build itself: the pages, the contact paths and the markup, all visible on the live site.",
            "If a build is right for your business, you should be able to see why by opening it on your phone. That is the test we expect you to run."
          ]}
        />
      </Section>

      <ClosingCta
        heading={
          <>
            Want your site <span className="m-text-green">on this page next year?</span>
          </>
        }
        body="Start with the $200 diagnostic. If a rebuild is the honest answer, you will hear that too, with the number attached before anything starts. Client names and live links are published with permission."
      />
      
    </MarketingLayout>
  );
}
