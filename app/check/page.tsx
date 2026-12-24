import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import {
  ClosingCta,
  FaqBlock,
  LocalHero,
  Prose,
  Section
} from "@/components/marketing/LocalSections";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { LiveLeakScanner } from "@/components/revamp/LiveLeakScanner";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/schema";

export const metadata: Metadata = pageMetadata({
  title: "Free Website Check for Speed and Schema",
  description:
    "Enter any public domain and get a mobile speed score, a schema and AI-signal score, and the specific gaps found in the public HTML. No signup, no charge.",
  path: "/check",
  modified: "2026-11-30"
});

const CHECKS: [string, string][] = [
  [
    "What the check reads",
    "The public HTML of your homepage and a mobile PageSpeed run from Google. That covers structured data, canonical tags, entity markup, tap-to-call links and mobile speed."
  ],
  [
    "What the check cannot see",
    "Anything behind a login, Google Business Profile settings, call routing, voicemail, text-back behavior and what happens after a form is submitted. Those need the $500 audit."
  ],
  [
    "Why a low score is not a verdict",
    "A machine can tell you a canonical tag is missing. It cannot tell you whether a contractor would rather call you or a competitor. Use the score as a starting list, not a grade."
  ],
  [
    "What happens after",
    "Nothing, unless you ask. The check does not email you a report or add you to a list. If you want the full written audit, that is a separate step and it costs $500, credited toward a package if you hire us."
  ]
];

export default function CheckPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Free site check", path: "/check" }
  ]);

  return (
    <MarketingLayout>
      <JsonLd data={crumbs} />
      <JsonLd
        data={faqPageJsonLd(
          CHECKS.map(([question, answer]) => ({ question, answer })),
          { path: "/check", name: "About the free site check" }
        )}
      />

      <LocalHero
        label="Free site check"
        title={
          <>
            See what search engines and phones <span className="m-text-green">actually get from your site.</span>
          </>
        }
        sub="Enter a domain and get the gaps in your public markup plus a mobile speed score, in about a minute. No account, no email, no charge."
        actions={
          <>
            <Link href="#scanner" className="m-btn-primary">
              Run the check
            </Link>
            <Link href="/intake?pkg=audit" className="m-btn-ghost">
              Request the $500 audit
            </Link>
          </>
        }
      />

      <Section label="Run it" heading="Your domain, read the way a crawler reads it.">
        <div id="scanner">
          <LiveLeakScanner />
        </div>
      </Section>

      <Section label="Read this first" heading="What this check is, and what it is not." tinted>
        <FaqBlock faqs={CHECKS} />
      </Section>

      <Section label="Next step" heading="The parts software cannot check.">
        <Prose
          paragraphs={[
            "A site can score well and still lose every call. The $500 audit tests the actual path: call the number from a phone, submit the form on one bar of signal, check whether the reply arrives, and compare your Google Business Profile against what the site claims.",
            "You get the findings in writing, prioritized. If you go ahead with a repair package, the $500 is credited toward it. You keep the report either way."
          ]}
        />
        <div className="m-cta-row">
          <Link href="/website-design" className="m-btn-ghost">
            Website design for Kern County
          </Link>
          <Link href="/work" className="m-btn-ghost">
            See the client builds
          </Link>
          <Link href="/industries" className="m-btn-ghost">
            Browse by trade
          </Link>
        </div>
      </Section>

      <ClosingCta
        heading={
          <>
            A score is a starting list, <span className="m-text-green">not a diagnosis.</span>
          </>
        }
        body="The check tells you what is missing. The audit tells you what it is costing, in writing, for $500."
      />
    </MarketingLayout>
  );
}
