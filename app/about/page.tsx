import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, FileText, HardHat, KeyRound, PhoneCall, ShieldCheck } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { CONTACT, FOUNDER, FOUNDER_ID, LEGAL_NAME, ORG_ID, SITE_URL } from "@/lib/site";
import { LAUNCH_OFFERS } from "@/lib/coai-launch";

export const metadata: Metadata = {
  title: "About COAI",
  description:
    "Chaotically Organized AI is a Bakersfield business infrastructure company founded by Jason Robert Manuel after years in the trades, event production and operations.",
  alternates: { canonical: "/about" }
};

const PRINCIPLES = [
  {
    icon: ClipboardCheck,
    title: "Diagnose before we sell",
    text: "We follow your customer from search to website to call or quote and show you where they drop off. The fix is proposed after the problem is documented."
  },
  {
    icon: FileText,
    title: "Written scope, every time",
    text: "Price, deliverables, timeline, third-party costs and payment milestones are agreed in writing before work starts. Extra work gets a change order."
  },
  {
    icon: ShieldCheck,
    title: "Verified live, not just built",
    text: "Forms, call paths and notifications are tested end to end on the live site before handoff. If it isn't verified, it isn't done."
  },
  {
    icon: KeyRound,
    title: "Clear ownership",
    text: "Who owns the code, accounts and data is spelled out in your agreement, so you never wonder whose business you're renting."
  },
  {
    icon: PhoneCall,
    title: "Tools that help people",
    text: "Automation should catch the call your crew can't answer, not replace the people who do the work."
  },
  {
    icon: HardHat,
    title: "Plain language",
    text: "No jargon wall. You'll know what we're building, why it matters and what it costs to run."
  }
];

const BACKGROUND = [
  {
    label: "The trades",
    text: "13 years in construction and the trades: scoping jobs, ordering materials, scheduling crews and documenting the work. That's where Jason learned what a missed call costs a small crew."
  },
  {
    label: "Event production",
    text: "Large-scale event production as an assistant producer and merchandising lead: point-of-sale, inventory, vendors and crew coordination under hard deadlines."
  },
  {
    label: "Operations",
    text: "Store management: staff, inventory, customers and the daily systems that keep a small business running."
  },
  {
    label: "Technology",
    text: "Websites, lead routing, CRM, call handling, local search and AI-search visibility, built and deployed for service businesses in California and Texas."
  }
];

export default function AboutPage() {
  const aboutPage = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About COAI",
    url: `${SITE_URL}/about`,
    about: { "@id": ORG_ID },
    mainEntity: { "@id": FOUNDER_ID }
  };

  return (
    <main id="main-content" className="coai-launch">
      <JsonLd data={aboutPage} />

      <section className="cl-hero">
        <div className="cl-shell cl-hero-grid">
          <div>
            <p className="cl-eyebrow">ABOUT COAI</p>
            <h1>Built by someone who&apos;s worked the job.</h1>
            <p className="cl-lede">
              {LEGAL_NAME} helps contractors and service businesses stop losing the customers they&apos;ve already
              earned. We find where calls, forms and follow-up break down, fix them and keep the system running.
            </p>
            <div className="cl-actions">
              <Link className="cl-button" href="/intake">
                Start a diagnostic <ArrowRight size={18} aria-hidden />
              </Link>
              <a className="cl-button cl-outline" href={`tel:${CONTACT.phoneE164}`}>
                Call {CONTACT.phoneDisplay}
              </a>
            </div>
            <p className="cl-location">Bakersfield &amp; Kern County · Remote services nationwide</p>
          </div>
          <figure className="cl-about-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/coai-logo.webp"
              alt="Chaotically Organized AI — Intelligent Business Infrastructure"
              width={1600}
              height={1067}
            />
          </figure>
        </div>
      </section>

      <section className="cl-shell cl-section cl-split cl-about-story">
        <div>
          <p className="cl-kicker">THE FOUNDER</p>
          <h2>Meet {FOUNDER.name.split(" ")[0]}.</h2>
          <p className="cl-about-role">
            {FOUNDER.name} · {FOUNDER.role}
          </p>
        </div>
        <div className="cl-about-copy">
          <p>
            Jason didn&apos;t start in tech. He spent 13 years in construction and the trades, then ran crews and
            logistics in large-scale event production and managed a retail store. Every one of those jobs taught the
            same lesson: a business doesn&apos;t usually fail because the work is bad. It fails because the phone rang
            while everyone was busy, the quote never went out, or the customer couldn&apos;t find you.
          </p>
          <p>
            Originally from Miami and now based in Bakersfield, Jason started Chaotically Organized AI to fix exactly
            that. The name is the point: real businesses are chaotic. Our job is to bring order to the parts that cost
            you money, without burying you in software you didn&apos;t ask for.
          </p>
          <p>
            When you call COAI, you talk to Jason. He scopes the work, builds it and answers for it.
          </p>
        </div>
      </section>

      <section className="cl-band">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">BACKGROUND</p>
          <h2>Where the experience comes from.</h2>
          <div className="cl-about-timeline">
            {BACKGROUND.map((item) => (
              <article key={item.label}>
                <h3>{item.label}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cl-shell cl-section">
        <p className="cl-kicker">WHAT WE DO</p>
        <h2>Find the leak. Fix the leak. Run the system.</h2>
        <div className="cl-three">
          {LAUNCH_OFFERS.map((offer) => (
            <article className="cl-card" key={offer.id}>
              <p className="cl-stage">{offer.stage}</p>
              <h3>{offer.name}</h3>
              <strong className="cl-price">{offer.price}</strong>
              <p className="cl-billing">{offer.billing}</p>
              <p>{offer.description}</p>
              <Link className="cl-button" href={`/#${offer.id}`}>
                See what&apos;s included <ArrowRight size={17} aria-hidden />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="cl-band">
        <div className="cl-shell cl-section">
          <p className="cl-kicker">HOW WE WORK</p>
          <h2>Accountability before automation.</h2>
          <div className="cl-three">
            {PRINCIPLES.map(({ icon: Icon, title, text }) => (
              <article className="cl-process" key={title}>
                <Icon size={30} aria-hidden />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cl-shell cl-section cl-split">
        <div>
          <p className="cl-kicker">WHO WE SERVE</p>
          <h2>Businesses that run on calls and quotes.</h2>
        </div>
        <div className="cl-about-copy">
          <p>
            HVAC, plumbing, electrical, roofing, hauling, auto detailing, glass and other service businesses where a
            missed call or a slow quote means a lost job. We start in Bakersfield and Kern County and work remotely
            with businesses nationwide.
          </p>
        </div>
      </section>

      <section className="cl-end">
        <div className="cl-shell cl-section">
          <h2>Find out where your business is leaking.</h2>
          <p>
            Start with the $200 diagnostic. We test your customer journey and show you what&apos;s broken before you
            commit to anything bigger.
          </p>
          <div className="cl-actions">
            <Link className="cl-button" href="/intake">
              Start a diagnostic <ArrowRight size={18} aria-hidden />
            </Link>
            <a href={`tel:${CONTACT.phoneE164}`}>Call {CONTACT.phoneDisplay}</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </div>
        </div>
      </section>
    </main>
  );
}
