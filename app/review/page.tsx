import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { TestimonialForm } from "@/components/forms/TestimonialForm";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { REVIEW_RULES } from "@/lib/reviews";
import { breadcrumbJsonLd } from "@/lib/schema";
import { CONTACT, GOOGLE_BUSINESS_PROFILE_URL, SITE_URL } from "@/lib/site";
import "./review.css";

const TITLE = "Leave a testimonial";
const DESCRIPTION =
  "A two-minute form for COAI clients. Tell us what we built, what changed, and the line you would want on the site. Nothing is published without your permission.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/review` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/review` },
  // A page we send to clients by link. It has no business in search results.
  robots: { index: false, follow: false }
};

export default function ReviewPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Leave a testimonial", path: "/review" }
  ]);

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />

      <div className="m-page-hero">
        <div className="m-page-hero-grid" aria-hidden="true" />
        <div className="m-page-hero-inner">
          <div className="m-section-label">For COAI clients</div>
          <h1>
            Two minutes, <span className="m-text-green">in your own words.</span>
          </h1>
          <p className="m-hero-sub">
            A sentence from you does more than any claim we could write about ourselves. Tell us
            what we built and what changed. Answer what you want, skip what you do not, and nothing
            appears on the site until you approve the exact wording.
          </p>
          <div className="m-cta-row m-cta-row--center">
            <a
              className="m-btn-ghost"
              href={GOOGLE_BUSINESS_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Rather do a Google review?
            </a>
            <a className="m-btn-ghost" href={`tel:${CONTACT.phoneE164}`}>
              Talk it through: {CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      <section className="m-marketing-section">
        <div className="m-container-wide">
          <div className="tf-page">
            <TestimonialForm />
            <aside className="tf-side">
              <h2>The rules, in plain words</h2>
              <ul>
                {REVIEW_RULES.map(([title, body]) => (
                  <li key={title}>
                    <strong>{title}</strong>
                    <p>{body}</p>
                  </li>
                ))}
              </ul>
              <p className="tf-side-note">
                Only have ten seconds? A Google review helps us most, because that is the one local
                customers actually read.{" "}
                <a href={GOOGLE_BUSINESS_PROFILE_URL} target="_blank" rel="noopener noreferrer">
                  Leave one here
                </a>
                .
              </p>
              <p className="tf-side-note">
                Unhappy with something instead? Call {CONTACT.phoneDisplay} or email{" "}
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. We would rather fix it than
                collect a compliment.
              </p>
              <p className="tf-side-note">
                <Link href="/work">See how other builds turned out</Link>
              </p>
            </aside>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
