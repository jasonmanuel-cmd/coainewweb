import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { LocalHero, Section, BulletCards, FaqBlock, LinkRow } from "@/components/marketing/LocalSections";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, faqPageJsonLd, serviceJsonLd } from "@/lib/schema";
import { CONTACT } from "@/lib/site";

const path = "/missed-call-text-back";
const description = "Missed-call text-back and lead capture for Bakersfield contractors. See a simulated workflow and request a free Scorecard before planning an installation.";

export const metadata: Metadata = pageMetadata({
  title: "Missed-Call Text-Back for Bakersfield Businesses",
  description,
  path: "/missed-call-text-back",
  modified: "2026-12-23"
});

const faqs: [string, string][] = [
  ["Can I keep my current business number?", "We review your existing phone setup first. Whether that number can be reused depends on the provider and your routing requirements; no number is transferred without approval."],
  ["Does this automatically send texts?", "The example is simulated and does not contact anybody. A client installation sends eligible messages only after consent, approved wording, opt-out handling, carrier approval and delivery testing are in place."],
  ["What happens to a missed inquiry?", "The scoped workflow can log the missed call, collect relevant job details and create a callback task. The owner or assigned team member decides what happens next."],
  ["How much does installation cost?", "The Job-Call Leak Scorecard is free. The optional $500 Business Audit is credited toward the repair package you choose. Installation and third-party costs are quoted in writing before work starts."]
];

export default function MissedCallTextBackPage() {
  return (
    <MarketingLayout>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Missed-call text-back", path }])} />
      <JsonLd data={serviceJsonLd("Missed-call text-back and lead capture", description, path)} />
      <JsonLd data={faqPageJsonLd(faqs.map(([question, answer]) => ({ question, answer })), { path })} />
      <LocalHero
        label="Bakersfield and Kern County"
        title={<>Missed-call <span className="m-text-green">text-back and lead capture</span></>}
        sub="When you are on a job and the phone rings, a follow-up workflow can help your team recover the inquiry instead of leaving the caller in voicemail."
        actions={<>
          <Link className="m-btn-primary" href="/intake?pkg=scorecard">Get my free Scorecard</Link>
          <Link className="m-btn-ghost" href="/#call-simulator">See the simulated workflow</Link>
          <a className="m-btn-ghost" href={"tel:" + CONTACT.phoneE164}>Call {CONTACT.phoneDisplay}</a>
        </>}
      />
      <Section label="How the workflow works" heading="One missed ring. One accountable next step.">
        <BulletCards items={[
          { title: "1. Identify the unanswered call", text: "The phone integration checks the call outcome and logs the event. A completed call is not automatically treated as a missed call." },
          { title: "2. Follow up on eligible calls", text: "With the approved consent and messaging rules, an eligible call can trigger a brief follow-up asking what the customer needs." },
          { title: "3. Collect job details", text: "Capture the job type, service area and preferred callback. Keep the conversation short, and hand uncertain or urgent inquiries to a person." },
          { title: "4. Assign the callback", text: "Route the inquiry to the correct owner or team member. Record follow-up and the outcome, rather than claiming that every inquiry turns into a sale." }
        ]} />
        <p className="m-text-block">Need calls answered, not only followed up? COAI also builds an AI call agent that can answer calls, ask qualifying questions and route bookings, so it can work as an AI receptionist or answering service. Callers are told they are speaking with an automated agent. What it can and cannot do is set out in the <Link href="/ai-disclosure">AI disclosure</Link>.</p>
        <p className="m-text-block">The public simulator uses fictional data. Production setup is separately scoped and tested; it is not live phone service or a guarantee of more bookings.</p>
        <LinkRow links={[{ name: "See the example on our homepage", href: "/#call-simulator" }, { name: "Explore Bakersfield website design", href: "/website-design/bakersfield" }]} />
      </Section>
      <Section label="Local proof" heading="Start with a customer journey you can actually see." tinted>
        <p className="m-text-block">Our published T&amp;M Hauling website shows a local business's tap-to-call and text-photo estimate path. It is a website intake example, not proof of an installed missed-call system.</p>
        <LinkRow links={[{ name: "View the T&M Hauling website build", href: "/work/t-m-hauling" }]} />
      </Section>
      <Section label="Questions" heading="What does installation involve?">
        <FaqBlock faqs={faqs} />
        <LinkRow links={[{ name: "Request the free Scorecard", href: "/intake?pkg=scorecard" }, { name: "Ask about missed-call text-back", href: "/intake?pkg=1" }]} />
      </Section>
    </MarketingLayout>
  );
}
