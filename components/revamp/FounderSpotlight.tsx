import { ArrowRight, Calendar, Phone, Shield } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BOOKING_URL, CONTACT, FOUNDER } from "@/lib/site";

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
          <p className="cl-kicker">THE OPERATOR BEHIND THE WIRE</p>
          <h2 id="founder-spotlight-title">Built by someone who&apos;s actually worn the radio.</h2>
          <p className="coai-founder-lead">
            Before shipping a line of Next.js or wiring an AI receptionist, Jason spent <strong>15+ years in live field operations</strong>—event production at Insomniac Events, construction, retail, and trades—where dropped calls meant idle crews and lost jobs.
          </p>
          <p className="coai-founder-sub">
            COAI doesn&apos;t hand you off to junior account managers or lock your phone number inside a rented marketing funnel. You work directly with Jason from diagnostic audit through tested handoff—and you own every line of code and account credential.
          </p>

          <div className="coai-protocol-pills">
            <span><Shield size={14} aria-hidden="true" /> No-BS Architecture</span>
            <span><Shield size={14} aria-hidden="true" /> Written Scope First</span>
            <span><Shield size={14} aria-hidden="true" /> 100% Client-Owned</span>
          </div>

          <div className="coai-founder-actions">
            <Link href="/about" className="cl-button">
              Read Jason&apos;s full story <ArrowRight size={17} aria-hidden="true" />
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
