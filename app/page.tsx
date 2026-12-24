import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChartNoAxesCombined,
  Check,
  MapPin,
  PhoneIncoming,
  Search,
  ShieldCheck,
  Workflow
} from "lucide-react";
import { LeadResponseDemo } from "@/components/demo/LeadResponseDemo";
import { CallbackForm } from "@/components/forms/CallbackForm";
import { JsonLd } from "@/components/JsonLd";
import { ClientReviews } from "@/components/marketing/ClientReviews";
import { ClientWorkShowcase } from "@/components/revamp/ClientWorkShowcase";
import { CoaiIntro } from "@/components/revamp/CoaiIntro";
import { FounderSpotlight } from "@/components/revamp/FounderSpotlight";
import { HeroSignalField } from "@/components/revamp/HeroSignalField";
import { JourneyCommandConsole } from "@/components/revamp/JourneyCommandConsole";
import { LiveLeakScanner } from "@/components/revamp/LiveLeakScanner";
import { RevenueCalculator } from "@/components/revamp/RevenueCalculator";
import { LAUNCH_FAQS, LAUNCH_OFFERS } from "@/lib/coai-launch";
import { launchFaqJsonLd, launchOfferCatalogJsonLd } from "@/lib/schema";
import { pageMetadata } from "@/lib/metadata";
import { BOOKING_URL, CONTACT, THIRD_PARTY_COSTS } from "@/lib/site";

const CORE_OFFER_ID = "scorecard";

export const metadata: Metadata = pageMetadata({
  title: "Bakersfield Website Design & AI Phone Systems",
  description: "Custom websites, local SEO and missed-call text-back for Bakersfield service businesses. Start with a free Scorecard and see real client work.",
  path: "/",
  modified: "2026-12-23"
});

type Offer = (typeof LAUNCH_OFFERS)[number];
const [SCORECARD, AUDIT, ...PACKAGES] = LAUNCH_OFFERS;

function renderOffer(o: Offer) {
  return (
    <article
      className={`cl-card${o.id === CORE_OFFER_ID ? " cl-core" : ""}`}
      key={o.id}
      id={o.id}
    >
      <p className="cl-stage">
        {o.stage}
        {o.id === CORE_OFFER_ID ? " · Start here" : ""}
      </p>
      <h3>{o.name}</h3>
      <strong className="cl-price">{o.price}</strong>
      <p className="cl-billing">{o.billing}</p>
      <p>{o.description}</p>
      <ul>
        {o.includes.map((i) => (
          <li key={i}>
            <Check size={17} aria-hidden="true" />
            <span>{i}</span>
          </li>
        ))}
      </ul>
      <Link className="cl-button" href={o.pkg ? `/intake?pkg=${o.pkg}` : "/intake"}>
        {o.cta} <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </article>
  );
}

export default function HomePage() {
  return (
    <main id="main-content" className="coai-launch">
      <CoaiIntro />
      <JsonLd data={launchOfferCatalogJsonLd()} />
      <JsonLd data={launchFaqJsonLd()} />

      <section className="cl-hero coai-hero">
        <div className="coai-hero-grid-bg" aria-hidden="true" />
        <HeroSignalField />
        <div className="cl-shell cl-hero-grid">
          <div className="coai-hero-copy">
            <p className="cl-eyebrow">INTELLIGENT BUSINESS INFRASTRUCTURE</p>
            <h1>Bakersfield Website Design &amp; AI Phone Systems</h1>
            <p className="cl-lede">
              Stop losing the customers you have already earned. We build and repair websites, connect missed-call follow-up, and help local service businesses get found. You own the systems.
            </p>

            <div className="cl-actions">
              <Link className="cl-button" href="/intake?pkg=scorecard">
                Get my free Scorecard <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link className="cl-button cl-outline" href="/work">
                See real client work
              </Link>
            </div>

            <p className="cl-location">Bakersfield &amp; Kern County · Remote services nationwide</p>
            <p className="cl-hero-contact">
              <Link href="/website-design/bakersfield">Website design and repairs</Link> ·{" "}
              <Link href="/missed-call-text-back">Missed-call text-back</Link>
            </p>
            <p className="cl-hero-contact">
              Prefer to talk directly? <a href={`tel:${CONTACT.phoneE164}`}>Call {CONTACT.phoneDisplay}</a> ·{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a 30-min call</a>
            </p>
          </div>

          <JourneyCommandConsole />
        </div>
      </section>

      <section className="cl-band coai-solutions-band" id="solutions">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">THE SCORECARD, THE AUDIT, THEN THE REPAIR</p>
          <h2>Start free. Then pick the repair.</h2>
          <p className="cl-intro">
            Start with the free Job-Call Leak Scorecard. Want the deep dive? The $500 audit is credited toward whichever repair package you choose, and each package is priced in writing after the audit. Submitting an inquiry does not trigger any charge.
          </p>

          <div className="cl-audit-row">
            {renderOffer(SCORECARD)}
            {renderOffer(AUDIT)}
          </div>

          <div className="cl-three">
            {PACKAGES.map((o) => renderOffer(o))}
          </div>

          <div className="coai-ledger" aria-label="Ownership and third-party billing transparency">
            <div className="coai-ledger-item">
              <ShieldCheck size={22} aria-hidden="true" />
              <div>
                <strong>Accountability before automation</strong>
                <p>Written scope, hours, usage limits, and payment milestones are confirmed before work begins. No guaranteed rankings or earnings.</p>
              </div>
            </div>
            {THIRD_PARTY_COSTS.map((cost) => (
              <div className="coai-ledger-item" key={cost.item}>
                <span className="coai-ledger-cost">{cost.cost}</span>
                <div>
                  <strong>{cost.item} · Direct Billing</strong>
                  <p>Paid directly to {cost.paidTo}. Never marked up or locked inside a shared agency sub-account.</p>
                </div>
              </div>
            ))}
          </div>

          <p className="cl-fine">
            Communications features require applicable customer consent and carrier approval. Additional work outside written scope is quoted separately before execution.
          </p>
        </div>
      </section>

      <section className="coai-process-band" id="process">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">HOW WE WORK</p>
          <h2>Find the leak. Fix the leak. Run the system.</h2>
          <p className="cl-intro">
            Every engagement starts with a written scope and a testable customer path from first search to signed job.
          </p>
          <div className="cl-three">
            {[
              {
                num: "01",
                icon: Search,
                title: "Find the leak",
                text: "Trace your real buyer path across Google Search, AI answers, your website, phone routing, and quote follow-up to establish an honest baseline."
              },
              {
                num: "02",
                icon: Workflow,
                title: "Fix the leak",
                text: "Repair priority bottlenecks, improve mobile speed and schema structure, connect missed-call capture, and test every inquiry route before handoff."
              },
              {
                num: "03",
                icon: ChartNoAxesCombined,
                title: "Run the system",
                text: "Monitor agreed workflows, report verified inquiry activity, and maintain your stack while every code repository and account stays in your name."
              }
            ].map(({ num, icon: Icon, title, text }) => (
              <article className="cl-process" key={title}>
                <div className="coai-process-top">
                  <span className="coai-process-num">{num}</span>
                  <Icon size={26} aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FounderSpotlight />

      <section className="coai-lab-band" id="scanner" aria-labelledby="live-scanner-title">
        <div className="cl-shell cl-section">
          <div className="coai-lab-head">
            <p className="cl-kicker">WEBSITE CHECK</p>
            <h2 id="live-scanner-title">See what search engines and mobile buyers actually hit.</h2>
            <p className="cl-intro">
              Run a live public markup and mobile speed check on your domain, or compare the baseline examples below before booking the full call-path audit.
            </p>
          </div>
          <LiveLeakScanner />

          <div className="coai-demo-frame" id="call-simulator">
            <div className="coai-demo-intro">
              <p className="cl-kicker">MISSED-CALL RECOVERY EXAMPLE</p>
              <h3>What happens at 4:15 PM when your crew can&apos;t pick up?</h3>
              <p className="cl-intro">
                Step through this interactive example to see how an unanswered ring can collect job details and hand off a clear owner callback summary.
              </p>
            </div>
            <LeadResponseDemo />
          </div>
        </div>
      </section>

      <ClientWorkShowcase />

      <section className="cl-band coai-reviews-band">
        <ClientReviews />
      </section>

      <section className="cl-shell cl-section cl-split coai-calc-section" id="calculator">
        <div>
          <p className="cl-kicker">THE COST OF DOING NOTHING</p>
          <h2>What could a missed ring be worth?</h2>
          <p className="cl-intro">
            Pick a trade preset or adjust the numbers below to estimate monthly revenue at risk. Calculations assume 40% unanswered inquiries and 25% booking intent, rather than promising guaranteed sales.
          </p>
        </div>
        <div className="cl-calculator">
          <RevenueCalculator />
        </div>
      </section>


      <section className="coai-area-band" id="service-area">
        <div className="cl-shell cl-section cl-split">
          <div>
            <p className="cl-kicker">SERVICE AREA</p>
            <h2>Local to Bakersfield. Available nationwide.</h2>
            <p className="cl-intro">
              Based in Bakersfield, California, serving trades and service businesses in Delano, Shafter, Tehachapi, and across Kern County. Audits and builds are delivered remotely, so distance is never a blocker.
            </p>
          </div>
          <div className="coai-area-card">
            <MapPin size={26} aria-hidden="true" />
            <h3>Bakersfield &amp; Kern County Home Base</h3>
            <p>
              Audits, custom builds, CRM integrations, and ongoing maintenance are handled remotely with direct phone support on {CONTACT.phoneDisplay}.
            </p>
            <Link href="/privacy" className="coai-area-link">
              Privacy and data handling <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="cl-shell cl-section coai-faq-section" id="faq">
        <p className="cl-kicker">QUESTIONS</p>
        <h2>Know what you&apos;re buying.</h2>
        <p className="cl-intro">
          The audit is $500 and the written findings are yours either way. If you go ahead with a repair package, the $500 is credited toward it.
          Monthly management, third-party costs and any work outside the written scope are agreed before they are billed.
          No engagement guarantees sales, rankings or AI recommendations.
        </p>
        <div className="cl-faq">
          {LAUNCH_FAQS.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cl-band coai-callback-band" id="callback">
        <div className="cl-shell cl-section cl-split">
          <div>
            <p className="cl-kicker">PREFER A PHONE CALL?</p>
            <h2 id="callback-title">Leave a number. We&apos;ll call you back.</h2>
            <p className="cl-intro">
              Name and phone number is all we need. Or{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                book a time that works for you
              </a>
              , or call <a href={`tel:${CONTACT.phoneE164}`}>{CONTACT.phoneDisplay}</a> now.
            </p>
          </div>
          <div className="cl-callback">
            <CallbackForm />
          </div>
        </div>
      </section>

      <section className="cl-end" id="contact">
        <div className="cl-shell cl-section">
          <p className="cl-eyebrow">START HERE</p>
          <h2>Find out what is costing you opportunities.</h2>
          <p>
            Tell us about your business in two minutes. We will confirm the right scope, pricing, and next steps before you commit.
          </p>
          <div className="cl-actions">
            <Link className="cl-button" href="/intake?pkg=audit">
              Request My Audit <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a className="cl-button cl-outline" href={`tel:${CONTACT.phoneE164}`}>
              <PhoneIncoming size={18} aria-hidden="true" /> {CONTACT.phoneDisplay}
            </a>
            <a className="cl-button cl-outline" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
              Book a Call
            </a>
          </div>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        </div>
      </section>
    </main>
  );
}
