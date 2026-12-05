import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { ClosingCta, LocalHero, Section } from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { REVIEW_RULES, VIDEO_REVIEWS, WRITTEN_REVIEWS } from "@/lib/reviews";
import { breadcrumbJsonLd } from "@/lib/schema";
import { CONTACT, GOOGLE_BUSINESS_PROFILE_URL } from "@/lib/site";
import "./reviews.css";

export const metadata: Metadata = pageMetadata({
  title: "Client Testimonials",
  description:
    "What COAI clients say about the websites and call systems we built for them, published with their permission and in their own words.",
  path: "/reviews",
  modified: "2026-11-30"
});

export default function ReviewsPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Testimonials", path: "/reviews" }
  ]);

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />

      <LocalHero
        label="Client words"
        title={
          <>
            In their words, <span className="m-text-green">not ours.</span>
          </>
        }
        sub="Every quote below came from a client, and every one is published with permission. We do not write testimonials for people, and we do not pay for them."
        actions={
          <>
            <a
              className="m-btn-primary"
              href={GOOGLE_BUSINESS_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Read us on Google
            </a>
            <a className="m-btn-ghost" href="/review">
              Add your testimonial
            </a>
          </>
        }
      />

      <Section label="Published quotes" heading="Six clients, six descriptions of the same work.">
        <ul className="rv-grid">
          {WRITTEN_REVIEWS.map((review) => (
            <li key={review.author} className="rv-card">
              <blockquote>
                <p>&ldquo;{review.body}&rdquo;</p>
                <footer>{review.author}</footer>
              </blockquote>
            </li>
          ))}
        </ul>
        <p className="rv-note">
          Names are shown as the client asked. Anything else they would rather keep private stays
          private.
        </p>
      </Section>

      {VIDEO_REVIEWS.length > 0 ? (
        <Section label="On camera" heading="Clients describing it themselves." tinted>
          <ul className="rv-videos">
            {VIDEO_REVIEWS.map((video) => (
              <li key={video.src} className="rv-video">
                <video controls preload="none" poster={video.poster} playsInline>
                  <source src={video.src} type="video/mp4" />
                  <track kind="captions" src={`${video.src.replace(/\.mp4$/, "")}.vtt`} srcLang="en" label="English" />
                </video>
                <p>
                  <strong>{video.client}</strong> {video.line}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section label="How this works" heading="The rules we hold ourselves to." tinted>
        <ul className="rv-rules">
          {REVIEW_RULES.map(([title, body]) => (
            <li key={title}>
              <strong>{title}</strong>
              <p>{body}</p>
            </li>
          ))}
        </ul>
        <p className="rv-note">
          If something went wrong with your project, tell us instead of a form:{" "}
          <a href={`tel:${CONTACT.phoneE164}`}>{CONTACT.phoneDisplay}</a> or{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>. A fixed problem is worth more to
          us than a five-star line.
        </p>
      </Section>

      <ClosingCta
        heading={
          <>
            Want to be <span className="m-text-green">the next one?</span>
          </>
        }
        body="The audit is $500 and produces written findings. You keep the report whether or not you hire us for the repairs, and the $500 is credited toward a package if you do."
      />

    </MarketingLayout>
  );
}
