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
import { OwnerYard } from "@/components/revamp/OwnerYard";
import { AiWorkflowFinder } from "@/components/revamp/AiWorkflowFinder";
import { LiveLeakScanner } from "@/components/revamp/LiveLeakScanner";
import { RevenueCalculator } from "@/components/revamp/RevenueCalculator";
import { LAUNCH_FAQS, LAUNCH_OFFERS } from "@/lib/coai-launch";
import { launchFaqJsonLd, launchOfferCatalogJsonLd } from "@/lib/schema";
import { pageMetadata } from "@/lib/metadata";
import { BOOKING_URL, CONTACT, THIRD_PARTY_COSTS, FOUNDER_TRADE_YEARS } from "@/lib/site";

const CORE_OFFER_ID = "scorecard";

export const metadata: Metadata = pageMetadata({
  title: "AI Training & Automation for Bakersfield Small Businesses",
  description: "AI training, automation and integration for Bakersfield contractors and small businesses, from a tradesman turned software builder.",
  path: "/",
  modified: "2026-12-24"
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

        <div className="cl-shell cl-hero-grid">
          <div className="coai-hero-copy">
            <p className="cl-eyebrow">BAKERSFIELD, CA · AI FOR THE TRADES</p>
            <h1>On the job? <span>Keep the office moving.</span></h1>
            <p className="cl-lede">
              We build websites, set up AI automation and train your crew, so you can return missed calls, follow up on estimates and keep jobs on schedule.
            </p>

            <div className="cl-actions">
              <Link className="cl-button" href="/intake?pkg=scorecard">
                Get my free Scorecard <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <p className="cl-location">Free, in writing within 24–48 hours. Or take the <Link href="#owner-demo">seven-question owner check</Link> first — instant results, no email needed.</p>
            <p className="ai-hero-proof">Jason Manuel · {FOUNDER_TRADE_YEARS} years in the trades</p>
            <p className="cl-location">Serving Kern County and working remotely nationwide.</p>
            <p className="cl-hero-contact">
              <a href={`tel:${CONTACT.phoneE164}`}>Call or text {CONTACT.phoneDisplay}</a> ·{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a 30-min call</a>
            </p>
            <p className="cl-location">Jason replies within one business day.</p>
          </div>

          <OwnerYard home />
        </div>
      </section>

      <nav className="site-shortcuts" aria-label="Explore COAI">
        <div className="cl-shell">
          <Link href="/business-transition">Owner-Away Test <ArrowRight size={17}/></Link>
          <Link href="#call-simulator">Missed call demo <ArrowRight size={17}/></Link>
          <Link href="#scanner">Website check <ArrowRight size={17}/></Link>
          <Link href="/work">Client projects <ArrowRight size={17}/></Link>
        </div>
      </nav>
      <section className="cl-band coai-solutions-band" id="solutions">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">COAI SERVICES</p>
          <h2>Where does work slow down?</h2>
          <p className="cl-intro">
            For missed calls and online visibility, <Link href="/intake?pkg=scorecard">request a free website scorecard</Link>. For tasks that depend on you, <Link href="/business-transition">explore the $500 Owner-Away Test</Link>. To connect AI to the tools you already use, see <Link href="/jason-manuel">Jason's AI automation and integration service</Link>. We agree on scope and price in writing before you pay.
          </p>

          <div className="cl-audit-row">
            {renderOffer(SCORECARD)}
            {renderOffer(AUDIT)}
          </div>

          <div className="cl-three">
            {PACKAGES.map((o) => renderOffer(o))}
          </div>

            <p className="yard-links">
              <Link href="#ai-fit">Find the right AI tool</Link> <Link href="/ai-for-small-business">How to start with AI</Link>
              <Link href="/website-design/bakersfield">Website design and repairs</Link>
              <Link href="/missed-call-text-back">Missed-call text-back</Link>
            </p>
          <div className="yard-workflow"><AiWorkflowFinder /></div>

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

      <section className="cl-band coai-callback-band" id="callback">
        <div className="cl-shell cl-section cl-split">
          <div>
            <p className="cl-kicker">PREFER A PHONE CALL?</p>
            <h2 id="callback-title">Leave a number. We&apos;ll call you back.</h2>
            <p className="cl-intro">
              Only your name and number are required. Answer five optional questions to help Jason prepare. You can also{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                book a time that works for you
              </a>
               or call or text <a href={`tel:${CONTACT.phoneE164}`}>{CONTACT.phoneDisplay}</a> now. Jason replies within one business day.
            </p>
          </div>
          <div className="cl-callback">
            <CallbackForm />
          </div>
        </div>
      </section>

      <section className="coai-process-band" id="process">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">HOW WE WORK</p>
          <h2>From the first call to a crew that can run it.</h2>
          <p className="cl-intro">
            You work directly with Jason. Together you decide what to change, what stays private and how to tell if the fix works.
          </p>
          <div className="cl-three">
            {[
              {
                num: "01",
                icon: Search,
                title: "Understand your day",
                text: "Show us the calls, notes, paperwork or follow-ups taking up your day. We look at what already works and decide what should stay human."
              },
              {
                num: "02",
                icon: Workflow,
                title: "Set it up together",
                text: "Choose one practical workflow and the right tools. Agree on scope and approvals, then configure or build it and test it against a real task."
              },
              {
                num: "03",
                icon: ChartNoAxesCombined,
                title: "Learn it. Keep it.",
                text: "Practice the workflow together and receive written handoff instructions. Your accounts and business data stay yours; paid custom work transfer under the agreement. Ongoing support is agreed separately."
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

      <section className="cl-band" id="transition">
        <div className="cl-shell cl-section cl-split">
          <div><p className="cl-kicker">BUSINESS TRANSITION SERVICES</p>
            <h2>Could your crew run Monday without you?</h2>
            <p className="cl-intro">The $500 Owner-Away Test covers one routine. We write a one-page guide, watch your backup use it without your help, fix the gaps and run one retest.</p></div>
          <div className="cl-card"><h3>Try the estimate test</h3><p>Can someone find yesterday’s open estimates, see what was promised and schedule the next call without asking you?</p>
            <Link href="/business-transition" className="cl-button">See the Owner-Away Test <ArrowRight size={17} /></Link></div>
        </div>
      </section>
      <section className="cl-band" id="ownership"><div className="cl-shell cl-section cl-split"><div><p className="cl-kicker">YOUR BUSINESS STAYS YOURS</p><h2>You keep the keys.</h2><p className="cl-intro">You keep control of your accounts, business data and paid custom work under the written agreement. If you move on, we document how to hand off your build.</p></div><div className="coai-console ai-ownership"><p className="coai-console-id">CLEAR HANDOFF</p><ul><li><Check aria-hidden="true" size={18} /> Client-controlled accounts and data</li><li><Check aria-hidden="true" size={18} /> Paid custom deliverables, as agreed</li><li><Check aria-hidden="true" size={18} /> Documentation and hands-on teaching</li><li><Check aria-hidden="true" size={18} /> Third-party licenses and reusable tools explained</li></ul><p className="coai-console-foot">Support, subscriptions and usage costs are scoped in advance.</p><Link href="/about" className="cl-button">Meet the person behind COAI <ArrowRight aria-hidden="true" size={16} /></Link></div></div></section>

      <section className="coai-lab-band" id="scanner" aria-labelledby="live-scanner-title">
        <div className="cl-shell cl-section">
          <div className="coai-lab-head">
            <p className="cl-kicker">TOOLS YOU CAN ACTUALLY TRY</p>
            <h2 id="live-scanner-title">Can customers reach you online?</h2>
            <p className="cl-intro">
              Check how quickly your site loads on a phone and whether search engines can read your business details.
            </p>
          </div>
          <LiveLeakScanner />

          <div className="coai-demo-frame" id="call-simulator">
            <div className="coai-demo-intro">
              <p className="cl-kicker">MISSED-CALL RECOVERY EXAMPLE</p>
              <h3>What happens at 4:15 PM when your crew can&apos;t pick up?</h3>
              <p className="cl-intro">
                Step through a simulated example of how an unanswered ring could collect job details and hand off an owner callback summary. No real calls or messages are sent.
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
          <p className="cl-kicker">ONE EXAMPLE: MISSED CALLS</p>
          <h2>What could missed calls cost you?</h2>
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
        <h2>Questions before you start</h2>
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

      <section className="cl-end" id="contact">
        <div className="cl-shell cl-section">
          <p className="cl-eyebrow">START HERE</p>
          <h2>What would you take off your plate?</h2>
          <p>
            Tell us what your team struggles with, even if you do not know which tools you need. We can help choose a practical next step.
          </p>
          <div className="cl-actions">
            <Link className="cl-button" href="#callback">
              Talk to Jason <ArrowRight size={18} aria-hidden="true" />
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
