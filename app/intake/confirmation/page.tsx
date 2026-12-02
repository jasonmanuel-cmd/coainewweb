import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd } from "@/lib/schema";
import { describeInterest } from "@/lib/pricing";
import { BOOKING_URL, CONTACT, GOOGLE_BUSINESS_PROFILE_URL, OFFERS, SITE_URL } from "@/lib/site";
import "./confirmation.css";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Diagnostic Submitted",
    description: "Your request was received. Jason will confirm eligibility, scope, and timing before work begins.",
    path: "/intake/confirmation"
  }),
  robots: { index: false }
};

export default async function IntakeConfirmationPage({ searchParams }: { searchParams: Promise<{ intent?: string; pkg?: string }> }) {
  const params = await searchParams;
  const buildInquiry = params.intent === "build";
  const interest = describeInterest(params.pkg) ?? describeInterest("website");
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Growth diagnostic", path: "/intake" },
    { name: "Confirmation", path: "/intake/confirmation" }
  ]);

  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Diagnostic Submission Confirmation",
    url: `${SITE_URL}/intake/confirmation`
  };

  return (
    <MarketingLayout activeHref="/intake" variant="cl-intake">
      <JsonLd data={crumbs} />
      <JsonLd data={webPage} />

      <div className="m-page-hero">
        <div className="m-page-hero-grid" aria-hidden="true" />
        <div className="m-page-hero-inner">
          <div className="m-section-label">Submission Received</div>
          <h1>
            You&apos;re in.
            <br />
            <span className="m-text-green">{buildInquiry ? "We have your build inquiry." : "We have your diagnostic request."}</span>
          </h1>
          <p className="m-hero-sub">
            Jason will review your request and confirm eligibility, scope, and timing before work begins.
            {buildInquiry ? ` No purchase or appointment has been made. ${interest?.name} is ${interest?.priceLine}, after scope approval.` : ` The diagnostic is ${OFFERS.scorecard.price}; ${OFFERS.scorecard.alt}. Timing is confirmed before work begins.`}
          </p>
          <p className="m-hero-sub">
            For a time-sensitive question, call or email directly.
          </p>
          <div className="m-cta-row m-cta-row--center">
            <a href={`tel:${CONTACT.phoneE164}`} className="m-btn-primary">
              Call {CONTACT.phoneDisplay}
            </a>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="m-btn-ghost">
              Book a call
            </a>
            <Link href="/#solutions" className="m-btn-ghost">
              Review pricing and scope
            </Link>
            <a href={`mailto:${CONTACT.email}`} className="m-btn-ghost">
              Email Jason
            </a>
          </div>
        </div>
      </div>

      <section className="rv-ask">
        <div className="rv-ask-inner">
          <div className="m-section-label">Already a client?</div>
          <h2 className="m-h2-marketing">
            Tell the next contractor <span className="m-text-green">what actually changed.</span>
          </h2>
          <p className="m-hero-sub" style={{ margin: "0 auto 22px" }}>
            Two minutes, your own words. Nothing is published until you approve the exact wording,
            and you can withdraw it whenever you like.
          </p>
          <div className="rv-ask-actions">
            <Link href="/review" className="rv-ask-primary">
              Leave a testimonial
            </Link>
            <a
              href={GOOGLE_BUSINESS_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rv-ask-secondary"
            >
              Review us on Google
            </a>
          </div>
        </div>
      </section>

    </MarketingLayout>
  );
}
