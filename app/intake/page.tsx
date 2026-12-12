import { isBuildInterest, isPlanInterest } from "@/lib/pricing";
import type { Metadata } from "next";
import Link from "next/link";
import { IntakeWizard } from "@/components/intake/IntakeWizard";
import { JsonLd } from "@/components/JsonLd";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { BOOKING_URL, CONTACT, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Book My Audit",
  description:
    "Request the $500 business audit or choose a repair package. Pricing and timing are confirmed before work begins.",
  path: "/intake"
});


export default async function IntakePage({
  searchParams
}: {
  searchParams: Promise<{ pkg?: string | string[] }>;
}) {
  const sp = await searchParams;
  const raw = sp.pkg;
  const pkg = Array.isArray(raw) ? raw[0] : raw;
  const packageInterest = isBuildInterest(pkg) || isPlanInterest(pkg) ? pkg : undefined;

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Business audit", path: "/intake" }
  ]);

  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Book My Audit",
    url: `${SITE_URL}/intake`
  };

  return (
    <MarketingLayout activeHref="/intake" variant="cl-intake">
      <JsonLd data={webPage} />
      <JsonLd data={crumbs} />

      <section className="cl-intake-hero">
        <div className="cl-intake-hero-inner">
          <p className="cl-intake-hero-kicker">Start here</p>
          <h1>Choose your plan. Book your audit.</h1>
          <p className="cl-intake-hero-lede">
            Two short steps. Answer a few questions about your setup, view an optional revenue estimate, then leave
            contact details. Jason reads every request before any work begins.
          </p>
          <p className="cl-intake-hero-meta">
            <span>Bakersfield &amp; Kern County · Remote services nationwide</span>
            <span>
              Call <a href={`tel:${CONTACT.phoneE164}`}>{CONTACT.phoneDisplay}</a>
            </span>
            <span>
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                Book a 30-minute call
              </a>
            </span>
          </p>
        </div>
      </section>

      <IntakeWizard packageInterest={packageInterest} />

      <div className="m-cta-row m-cta-row--centered">
        <Link href="/#solutions" className="m-btn-ghost">
          See the three offers
        </Link>
        <a href={`tel:${CONTACT.phoneE164}`} className="m-btn-ghost">
          Call {CONTACT.phoneDisplay}
        </a>
      </div>
    </MarketingLayout>
  );
}
