import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { CallbackForm } from "@/components/forms/CallbackForm";
import { PERSONAL_AI_PILOT } from "@/lib/pricing";
import { pageMetadata } from "@/lib/metadata";
import { breadcrumbJsonLd, faqPageJsonLd } from "@/lib/schema";
import { BOOKING_URL, CONTACT, FOUNDER_ID, FOUNDER_TRADE_YEARS, ORG_ID, SITE_URL } from "@/lib/site";
import styles from "./personal.module.css";

const description = "AI automation and integration services for small businesses. Hire Jason Manuel to improve one workflow using your current tools, in Bakersfield or remotely.";

export const metadata: Metadata = pageMetadata({
  title: { absolute: "AI Automation & Integration for Small Business | Jason Manuel" },
  description,
  path: "/jason-manuel",
  modified: "2026-12-25"
});

const emailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent("AI integration consultation with Jason Manuel")}`;

const examples = [
  { number: "01", title: "AI answering service & customer follow-up", copy: "Keep your existing phone number when compatible. Explore missed-call text-back, inquiry intake and quote follow-up, with customer consent, carrier approval and human review." },
  { number: "02", title: "Workflow automation & CRM integration", copy: "Turn approved job notes, photos or documents into organized summaries, checklists or estimate drafts. Keep pricing, safety and customer commitments human-reviewed." },
  { number: "03", title: "Hands-on AI setup & employee training", copy: "Document the repeatable steps your business depends on, test a small workflow with a backup and teach your team how to use it independently." },
];

const faqs: [string, string][] = [
  ["How much does AI automation or integration cost for a small business?", `My ${PERSONAL_AI_PILOT.price} One-Workflow Pilot is available for a single eligible, tightly scoped workflow after a fit call. It is ${PERSONAL_AI_PILOT.kickoff} at kickoff and ${PERSONAL_AI_PILOT.handoff} at tested handoff. Larger integrations, software subscriptions and ongoing support are quoted separately; no charge for an inquiry.`],
  ["How can I stop missing customer calls?", "If your phone provider supports it, missed-call text-back or an AI answering service may help capture the next step. We check the existing phone setup, consent requirements and routing first rather than promising a replacement or automatic bookings."],
  ["Can someone help integrate AI into my existing business?", "Yes. Start with your current software and a single repetitive workflow. I map the task, identify what should stay human, and propose a small test before a larger implementation."],
  ["Do I need to replace my CRM or buy a new system?", "Not by default. I look for a practical way to connect or improve the tools you already own. Any new subscription or integration cost is disclosed before you approve work."],
  ["Can you train my employees to use AI?", "Yes. Training is grounded in an agreed task, using sample or approved data, with documented steps and human review. The goal is for your team to be able to run the workflow independently."],
  ["Can I hire you remotely?", "Yes. I am based in Bakersfield, California and offer remote consulting and implementation for U.S. businesses. We'll agree on scope, data access and price before any paid work."],
];

export default function JasonManuelPage() {
  return (
    <main id="main-content" className={styles.page}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Jason Manuel", path: "/jason-manuel" }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", name: "Jason Manuel | AI Integration Consultant", url: SITE_URL + "/jason-manuel", mainEntity: { "@id": FOUNDER_ID }, description }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: "AI automation and integration for small businesses", url: SITE_URL + "/jason-manuel", description, provider: { "@id": FOUNDER_ID }, broker: { "@id": ORG_ID }, offers: { "@type": "Offer", name: PERSONAL_AI_PILOT.name, price: PERSONAL_AI_PILOT.amount, priceCurrency: "USD", url: SITE_URL + "/jason-manuel#pilot" }, areaServed: { "@type": "Country", name: "United States" } }} />
      <JsonLd data={faqPageJsonLd(faqs.map(([question, answer]) => ({ question, answer })), { path: "/jason-manuel" })} />
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <p className={styles.eyebrow}>JASON MANUEL · AI AUTOMATION & INTEGRATION</p>
            <h1>AI automation and integration <span>for small businesses</span></h1>
            <p className={styles.lede}>Make AI work with your business, not the other way around. I help owners fix one costly, repetitive task using the software and people they already rely on.</p>
            <div className={styles.actions}>
              <a className={styles.primary} href={`tel:${CONTACT.phoneE164}`}>Call Jason · {CONTACT.phoneDisplay}</a>
              <a className={styles.secondary} href="#request">Request a callback</a>
              <a className={styles.secondary} href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a fit call</a>
            </div>
            <p className={styles.small}>Bakersfield, California · Remote consulting nationwide</p>
          </div>
          <aside className={styles.profile} aria-label="About Jason Manuel">
            <Image src="/jason.png" alt="Jason Manuel, founder of Chaotically Organized AI" width={360} height={360} className={styles.photo} />
            <div className={styles.profileText}>
              <p className={styles.eyebrow}>YOUR CONSULTANT</p>
              <h2>Jason Manuel</h2>
              <p>AI integration consultant and COAI founder. {FOUNDER_TRADE_YEARS} years in construction and the trades.</p>
              <Link href="/about">About my background ↗</Link>
            </div>
          </aside>
        </div>
      </section>
      <div className={styles.principles}><span>Keep what works.</span><span>Fix what slows you down.</span><span>Train the people who use it.</span></div>
      <section className={styles.section}>
        <p className={styles.eyebrow}>WHAT I CAN HELP WITH</p>
        <h2>Start with the work, not another subscription.</h2>
        <p className={styles.sectionIntro}>Whether you run a trade business, a service company or an owner-operated office, I focus on repeatable tasks with a clear result.</p>
        <div className={styles.cards}>{examples.map(example => (
          <article key={example.number} className={styles.card}>
            <span className={styles.number}>{example.number}</span>
            <h3>{example.title}</h3><p>{example.copy}</p>
          </article>
        ))}</div>
      </section>
      <section className={styles.process} id="pilot">
        <div className={styles.processInner}>
          <p className={styles.eyebrow}>THE FIRST ENGAGEMENT</p>
          <h2>One problem. One pilot. A measurable handoff.</h2>
          <div className={styles.pilotBox}>
            <div><p className={styles.eyebrow}>FIXED-SCOPE FIRST STEP</p><h3>{PERSONAL_AI_PILOT.name}</h3><p>For a recurring task with one owner, one clear input and one measurable result. I’ll confirm fit and the exact deliverable before accepting payment.</p></div>
            <div className={styles.pilotPrice}><strong>{PERSONAL_AI_PILOT.price}</strong><span>{PERSONAL_AI_PILOT.kickoff} kickoff · {PERSONAL_AI_PILOT.handoff} tested handoff</span><a href="#request" className={styles.primary}>Ask about the pilot</a></div>
          </div>
          <p>Included: a written current-workflow map, one small approved automation or setup where feasible, sample-data testing, a short handoff guide and one training session. Excludes new paid tools, multiple integrations, migrations, custom phone deployment and ongoing maintenance.</p>
          <ol className={styles.steps}>
            <li><strong>Understand</strong><span>Walk through the current workflow and identify a real bottleneck.</span></li>
            <li><strong>Agree</strong><span>Set a small paid scope, fixed deliverable, price, permissions and success test.</span></li>
            <li><strong>Build & test</strong><span>Use sample or approved data; verify the handoff before changing live operations.</span></li>
            <li><strong>Train & transfer</strong><span>Leave documentation, teach the team and decide together whether to expand.</span></li>
          </ol>
          <p className={styles.small}>Your business retains control of its accounts and data. Paid bespoke deliverables are yours as specified in the agreement; third-party licenses and ongoing costs are disclosed before approval.</p>
        </div>
      </section>
      <section className={styles.section}>
        <p className={styles.eyebrow}>THE FOUNDATION</p>
        <h2>A tradesperson's perspective. A builder's approach.</h2>
        <p className={styles.sectionIntro}>I founded Chaotically Organized AI to help real businesses use technology without losing sight of how their work actually gets done. My personal consulting practice draws on that experience; COAI is the business behind the engagement.</p>
        <div className={styles.actions}>
          <Link href="/work" className={styles.outline}>See COAI's published work</Link>
          <Link href="/ai-for-small-business" className={styles.outline}>Practical AI guide</Link>
          <Link href="/missed-call-text-back" className={styles.outline}>Missed-call recovery</Link>
          <Link href="/business-transition" className={styles.outline}>Planning a business handoff?</Link>
        </div>
      </section>
      <section className={styles.faq}>
        <p className={styles.eyebrow}>QUESTIONS BEFORE YOU START</p>
        <h2>What business owners ask.</h2>
        {faqs.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className={styles.request} id="request">
        <p className={styles.eyebrow}>TALK TO THE PERSON WHO BUILDS IT</p>
        <h2 id="personal-callback-title">Show me what to automate first.</h2>
        <p>Leave your name and phone number, plus an optional description of the repetitive task. I’ll call to discuss whether the pilot fits. No payment, no mailing list, and no new subscription starts with your inquiry.</p>
        <div className={styles.callback}><CallbackForm headingId="personal-callback-title" contactIntent="jason" /></div>
      </section>
      <section className={styles.closing}>
        <p className={styles.eyebrow}>LET'S FIND THE FIRST WORKFLOW</p>
        <h2>Tell me what your business gets stuck doing.</h2>
        <p>A short fit call is the first step. No work or subscription is started without an agreed scope and price.</p>
        <div className={styles.actions}><a className={styles.primary} href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a fit call</a><a className={styles.secondary} href={emailHref}>Email Jason</a><a className={styles.secondary} href={`tel:${CONTACT.phoneE164}`}>Call {CONTACT.phoneDisplay}</a></div>
      </section>
    </main>
  );
}
