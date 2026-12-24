import { ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import { CoaiBrandMark } from "@/components/revamp/CoaiIntro";
import { CONTACT } from "@/lib/site";

export function RevampNavbar() {
  return (
    <header className="cl-nav">
      <nav className="cl-shell cl-nav-inner" aria-label="Primary navigation">
        <Link className="cl-wordmark cl-brand-lockup" href="/" aria-label="COAI home">
          <CoaiBrandMark />
          <span>
            <strong>COAI<b>.</b></strong>
            <small>Where Chaos Meets Clarity</small>
          </span>
        </Link>

        <div className="cl-nav-links">
          <Link href="/ai-for-small-business">AI Help</Link>
          <Link href="/work">Work</Link>
          <Link href="/website-design">Websites</Link>

          <Link href="/#solutions">Solutions</Link>
          <Link href="/about">About</Link>
          <Link href="/#faq">FAQ</Link>
          <a className="cl-nav-phone" href={`tel:${CONTACT.phoneE164}`}>
            <Phone size={14} aria-hidden="true" />
            <span>{CONTACT.phoneDisplay}</span>
          </a>
          <Link className="cl-button" href="/intake?pkg=scorecard">
            Free Scorecard <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
