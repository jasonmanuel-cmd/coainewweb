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
import { launchOfferCatalogJsonLd } from "@/lib/schema";
import { BOOKING_URL, CONTACT, THIRD_PARTY_COSTS } from "@/lib/site";

const CORE_OFFER_ID = "revenue-engine";

export const metadata: Metadata = {
  title: "Intelligent Business Infrastructure for Bakersfield Service Businesses",
  description:
    "COAI finds and repairs gaps in websites, customer inquiries and follow-up. Three clear solutions for Bakersfield, Kern County and nationwide service businesses.",
  alternates: { canonical: "/" }
};

export default function HomePage() {
  return (
    <main id="main-content" className="coai-launch">
      <CoaiIntro />
      <JsonLd data={launchOfferCatalogJsonLd()} />

      <section className="cl-hero coai-hero">
        <div className="coai-hero-grid-bg" aria-hidden="true" />
        <HeroSignalField />
        <div className="cl-shell cl-hero-grid">
          <div className="coai-hero-copy">
            <p className="cl-eyebrow">
              <span className="coai-eyebrow-dot" aria-hidden="true" />
              INTELLIGENT BUSINESS INFRASTRUCTURE · WHERE CHAOS MEETS CLARITY
            </p>
            <h1>
              Stop losing the customers <span className="coai-hero-accent">you&apos;ve already earned.</span>
            </h1>
            <p className="cl-lede">
              You&apos;re on a roof, under a sink, or driving between jobs when a homeowner calls twice and hangs up. Three minutes later, they hire the next shop on Google. COAI wires your website, missed-call recovery, and follow-up so real opportunities stay yours.
            </p>

            <div className="cl-actions">
              <Link className="cl-button" href="/intake">
                Find My Revenue Leaks <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a className="cl-button cl-outline" href="#solutions">
                Explore Solutions
              </a>
            </div>

            <div className="coai-hero-proof-strip">
              <span><strong>7</strong> verified live deployments</span>
              <span><strong>100%</strong> client-owned code &amp; data</span>
              <span><strong>$200</strong> entry diagnostic</span>
            </div>

            <p className="cl-location">Bakersfield &amp; Kern County · Remote architecture nationwide</p>
            <p className="cl-hero-contact">
              Prefer straight talk? <a href={`tel:${CONTACT.phoneE164}`}>Call {CONTACT.phoneDisplay}</a> ·{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a 30-min call</a>
            </p>
          </div>

          <JourneyCommandConsole />
        </div>
      </section>

      <section className="coai-process-band" id="process">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">HOW WE WORK</p>
          <h2>Find the leak. Fix the leak. Run the system.</h2>
          <p className="cl-intro">
            No bloated agency retainers and no guesswork dashboards. Every build follows three disciplined phases with a defined scope before you commit.
          </p>
          <div className="cl-three">
            {[
              {
                num: "01",
                icon: Search,
                title: "Find the leak",
                text: "Trace your real buyer path—from local Google search and AI answers to your website, call handling, and quote follow-up. Establish a clear baseline first."
              },
              {
                num: "02",
                icon: Workflow,
                title: "Fix the leak",
                text: "Repair priority bottlenecks, modernize speed and structured schema, wire missed-call capture, and test every inquiry path before handoff."
              },
              {
                num: "03",
                icon: ChartNoAxesCombined,
                title: "Run the system",
                text: "Monitor live workflows, report real inquiry activity, and refine what earns booked jobs—while keeping full ownership in your business accounts."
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
            <p className="cl-kicker">INTERACTIVE DIAGNOSTIC LAB // TEST YOUR DOMAIN</p>
            <h2 id="live-scanner-title">See what search engines and mobile buyers actually hit.</h2>
            <p className="cl-intro">
              Run a live public markup and mobile speed check on your URL right now, or compare our baseline presets below before booking a full call-path diagnostic.
            </p>
          </div>
          <LiveLeakScanner />

          <div className="coai-demo-frame" id="call-simulator">
            <div className="coai-demo-intro">
              <p className="cl-kicker">LIVE WORKFLOW SIMULATION // MISSED-CALL RECOVERY</p>
              <h3>What happens at 4:15 PM when your crew can&apos;t pick up?</h3>
              <p className="cl-intro">
                Step through our interactive example below to watch how a missed inquiry turns into a structured owner callback brief—without guessing.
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
            Select your trade or slide your numbers to estimate revenue at risk. We model conservative recovery assumptions—40% unanswered inquiries and 25% close intent—never inflated earnings claims.
          </p>
        </div>
        <div className="cl-calculator">
          <RevenueCalculator />
        </div>
      </section>

      <section className="cl-band coai-solutions-band" id="solutions">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">THREE SOLUTIONS</p>
          <h2>Clear scope. Transparent pricing.</h2>
          <p className="cl-intro">
            Start with a low-friction $200 diagnostic or step into full Revenue Engine and Business Infrastructure builds. Submitting an inquiry never triggers a charge.
          </p>

          <div className="cl-three">
            {LAUNCH_OFFERS.map((o) => (
              <article
                className={`cl-card${o.id === CORE_OFFER_ID ? " cl-core" : ""}`}
                key={o.id}
                id={o.id}
              >
                <p className="cl-stage">
                  {o.stage}
                  {o.id === CORE_OFFER_ID ? " · Core Offer" : ""}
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
            ))}
          </div>

          <div className="coai-ledger" aria-label="Ownership and third-party billing transparency">
            <div className="coai-ledger-item">
              <ShieldCheck size={22} aria-hidden="true" />
              <div>
                <strong>Accountability before automation</strong>
                <p>Written scope, hours, usage limits, and payment milestones are confirmed before work starts. No guaranteed rankings or sales promises.</p>
              </div>
            </div>
            {THIRD_PARTY_COSTS.map((cost) => (
              <div className="coai-ledger-item" key={cost.item}>
                <span className="coai-ledger-cost">{cost.cost}</span>
                <div>
                  <strong>{cost.item} · Direct Pass-Through</strong>
                  <p>Paid directly to {cost.paidTo}—never marked up or trapped inside a COAI agency sub-account.</p>
                </div>
              </div>
            ))}
          </div>

          <p className="cl-fine">
            Communications features require applicable customer consent and carrier A2P approval. Additional work outside written scope is quoted separately before execution.
          </p>
        </div>
      </section>

      <section className="coai-area-band" id="service-area">
        <div className="cl-shell cl-section cl-split">
          <div>
            <p className="cl-kicker">SERVICE AREA</p>
            <h2>Local to Bakersfield. Wired for businesses nationwide.</h2>
            <p className="cl-intro">
              Rooted in Bakersfield, California—serving trades and service operators across Delano, Shafter, Tehachapi, and Kern County, and engineered remotely for businesses anywhere in the U.S.
            </p>
          </div>
          <div className="coai-area-card">
            <MapPin size={26} aria-hidden="true" />
            <h3>Bakersfield &amp; Kern County Home Base</h3>
            <p>
              Diagnostics, custom builds, CRM integrations, and ongoing system care are delivered cleanly online—with direct human accountability on (661) 683-0228.
            </p>
            <Link href="/privacy" className="coai-area-link">
              Privacy &amp; data ownership standards <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="cl-shell cl-section" id="faq">
        <p className="cl-kicker">STRAIGHT ANSWERS</p>
        <h2>Know exactly what you&apos;re buying.</h2>
        <div className="cl-faq">
          {LAUNCH_FAQS.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cl-band" id="callback">
        <div className="cl-shell cl-section cl-split">
          <div>
            <p className="cl-kicker">PREFER A DIRECT PHONE CALL?</p>
            <h2 id="callback-title">Leave a number. Jason will call you back.</h2>
            <p className="cl-intro">
              Name and phone number is all we need. No drip spam, no pushy sales team—or{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                pick a 30-minute calendar slot
              </a>{" "}
              or dial <a href={`tel:${CONTACT.phoneE164}`}>{CONTACT.phoneDisplay}</a> directly.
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
          <h2>Find out where good leads are slipping through the cracks.</h2>
          <p>
            Tell us about your current setup in 2 minutes. We confirm the real bottlenecks, clear pricing, and exact next steps before a dollar changes hands.
          </p>
          <div className="cl-actions">
            <Link className="cl-button" href="/intake">
              Request My Diagnostic <ArrowRight size={18} aria-hidden="true" />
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
