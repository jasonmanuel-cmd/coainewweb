import { ArrowRight, Calendar, Phone, Shield } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BOOKING_URL, CONTACT, FOUNDER, FOUNDER_TRADE_YEARS } from "@/lib/site";

export function FounderSpotlight() {
  return (
    <section className="coai-founder-band" id="operator" aria-labelledby="founder-spotlight-title">
      <div className="cl-shell coai-founder-wrap">
        <div className="coai-founder-media">
          <div className="coai-founder-frame">
            <Image
              src="/jason.png"
              alt="Jason Robert Manuel on-site in high-visibility safety gear with field radio mic"
              width={460}
              height={460}
              className="coai-founder-img"
            />
            <div className="coai-founder-badge">
              <span>{FOUNDER.name}</span>
              <small>{FOUNDER.role} · Bakersfield, CA</small>
            </div>
          </div>
        </div>

        <div className="coai-founder-copy">
          <p className="cl-kicker">MEET THE FOUNDER</p>
          <h2 id="founder-spotlight-title">Built from {FOUNDER_TRADE_YEARS} years in construction and the trades.</h2>
          <p className="coai-founder-lead">
            Before building software or AI workflows, Jason spent <strong>{FOUNDER_TRADE_YEARS} years in construction and the trades</strong>, with event production at Insomniac Events and retail along the way. In the field, missed communication stalls crews and loses real work.
          </p>
          <p className="coai-founder-sub">
            At COAI, you work directly with Jason. We walk through your day, choose the right tool, set it up and teach you how to use it. You can ask questions without knowing the technical language. Your business keeps control of its accounts and data, and owns its paid bespoke code and deliverables as specified in the agreement.
          </p>

          <div className="coai-protocol-pills">
            <span><Shield size={14} aria-hidden="true" /> Plain-English Scope</span>
            <span><Shield size={14} aria-hidden="true" /> Hands-On Teaching</span>
            <span><Shield size={14} aria-hidden="true" /> Client-Owned Builds</span>
          </div>

          <div className="coai-founder-actions">
            <Link href="/about" className="cl-button">
              Read Jason&apos;s story <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="coai-ghost-dark">
              <Calendar size={16} aria-hidden="true" /> Book 30 min with Jason
            </a>
            <a href={`tel:${CONTACT.phoneE164}`} className="coai-tel-link">
              <Phone size={15} aria-hidden="true" /> {CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
