import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { LocalHero, Section, BulletCards, FaqBlock, LinkRow } from "@/components/marketing/LocalSections";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, faqPageJsonLd, serviceJsonLd } from "@/lib/schema";
import { CONTACT, FOUNDER_TRADE_YEARS } from "@/lib/site";

const path = "/ai-for-small-business";
const description = "AI for small business, explained for plumbers, roofers, electricians and local trades: where to start, what to automate safely and how to teach your crew.";
export const metadata: Metadata = pageMetadata({
  title: "AI for Small Business: How to Start in Bakersfield",
  description, path, modified: "2026-12-24"
});

const faqs: [string, string][] = [
  ["How can I start using AI in my small business?", "Choose a repetitive task you already understand, such as summarizing job notes or preparing a follow-up draft. Use sample or approved business information, compare the output to the source, and teach the team to review it before using it."],
  ["What AI should contractors use first?", "Start with the task that costs time or risks missed work, rather than starting with a tool. A simple notes-to-summary or estimate-follow-up workflow can often be tested without replacing existing software. The right setup depends on your systems, budget and data."],
  ["Do I need to buy new software?", "Not necessarily. Review what your business already uses first. Paid tools, integrations and usage costs should be disclosed before you approve work."],
  ["Can AI send estimates or pay suppliers automatically?", "AI can help organize information and draft documents, but a person should check prices, commitments and sensitive details. We define permissions and approval steps before connecting any live workflow."],
  ["What happens when COAI finishes the project?", "You'll receive a documented handoff and training for the agreed workflow. Your business keeps its accounts and data, and owns paid bespoke code and deliverables as specified in your agreement. Third-party software and reusable COAI tools remain subject to their applicable licenses and terms."]
];

export default function AiForSmallBusinessPage() {
  return (
    <MarketingLayout>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "AI for small trade businesses", path }])} />
      <JsonLd data={serviceJsonLd("AI setup and training for trade businesses", description, path)} />
      <JsonLd data={faqPageJsonLd(faqs.map(([question, answer]) => ({ question, answer })), { path })} />
      <LocalHero label="Practical AI • Bakersfield & Kern County" title={<>AI for small business: <span className="m-text-green">how to start without leaving the trades behind.</span></>}
        sub="You don't have to be a computer expert. Start with one task your team already does, get it working, and learn how to use it." actions={<>
          <Link className="m-btn-primary" href="/#ai-fit">Find my first workflow</Link>
          <Link className="m-btn-ghost" href="/#callback">Talk to Jason</Link>
          <a className="m-btn-ghost" href={"tel:" + CONTACT.phoneE164}>Call {CONTACT.phoneDisplay}</a>
        </>} />
      <Section label="The first step" heading="Start with a job, not a software subscription.">
        <p className="m-text-block">Think of AI like any tool in the truck. You choose it for the work, learn what it can and cannot do, and check the result. COAI founder Jason Manuel brings {FOUNDER_TRADE_YEARS} years in construction and the trades to helping small companies set up useful technology, one workflow at a time.</p>
        <BulletCards items={[
          { title: "Plumbers & electricians", text: "Collect the details of an inquiry, draft an organized job summary, and make the next callback clear. A person approves technical advice and commitments." },
          { title: "Roofers & general contractors", text: "Organize field notes and photos for a job update or estimate draft. Verify measurements, scope and pricing with the original information." },
          { title: "Hauling & other service crews", text: "Capture a photo-based inquiry and organize the quote path. Keep availability and pricing decisions with the crew." },
          { title: "Owner-operated offices", text: "Summarize approved documents, flag missing details and prepare follow-up drafts while keeping sensitive records under your control." }
        ]}/>
      </Section>
      <Section label="Our approach" heading="We set it up with you, then show you how it works." tinted>
        <BulletCards items={[
          { title: "Understand the work", text: "Walk through the real task with the person who does it. Decide what stays human and what AI can help prepare." },
          { title: "Choose one useful workflow", text: "Reuse the tools you already have wherever possible. Agree on the scope, price, data boundaries and test before any paid work." },
          { title: "Test, teach and hand off", text: "Demonstrate the workflow against sample or approved inputs. Leave documented instructions and help the team practice." }
        ]}/>
        <p className="m-text-block">Your paid bespoke code and deliverables are yours under the written agreement. You keep control of your accounts and business data. Any third-party subscriptions, licenses, reusable COAI components and ongoing support are explained before you commit.</p>
        <LinkRow links={[{ name: "See a real local website and inquiry build", href: "/work/t-m-hauling" }, { name: "See a simulated missed-call example", href: "/missed-call-text-back" }, { name: "Meet Jason", href: "/about" }]}/>
      </Section>
      <Section label="Questions from owners" heading="Practical answers before you buy.">
        <FaqBlock faqs={faqs} />
        <LinkRow links={[{ name: "Try the workflow finder", href: "/#ai-fit" }, { name: "Ask Jason a question", href: "/#callback" }, { name: "Free Job-Call Leak Scorecard", href: "/intake?pkg=scorecard" }, { name: "AI automation and integration with Jason", href: "/jason-manuel" }]}/>
      </Section>
    </MarketingLayout>
  );
}
