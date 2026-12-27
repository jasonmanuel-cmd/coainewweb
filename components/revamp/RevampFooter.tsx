import Link from "next/link";
import { CoaiBanner } from "@/components/revamp/CoaiIntro";
import { BOOKING_URL, CONTACT, LEGAL_NAME, SOCIAL_LINKS } from "@/lib/site";

export function RevampFooter() {
  return (
    <footer className="cl-footer">
      <div className="cl-shell">
        <div className="cl-footer-grid">
          <div className="cl-footer-brand">
            <CoaiBanner />
            <p className="cl-footer-tagline">Practical AI for the Trades · Where Chaos Meets Clarity</p>
            <p>We build websites and help crews handle calls, estimates and scheduling. You work directly with Jason from setup through training.</p>
            <p className="cl-footer-loc">Bakersfield &amp; Kern County · Remote services nationwide</p>
          </div>

          <div>
            <h3>Solutions</h3>
            <p><Link href="/contractor-revenue-review">Contractor Revenue Review</Link></p>
            <p><Link href="/#owner-demo">Free Owner Independence Score</Link></p>
            <p><Link href="/business-transition">Owner-Away Test</Link></p>
            <p><Link href="/ai-for-small-business">Start with AI</Link></p>
            <p><Link href="/#ownership">Own your build</Link></p>
            <p><Link href="/#audit">01 · Business Audit ($500)</Link></p>
            <p><Link href="/missed-call-text-back">02 · Missed-Call Text-Back + CRM</Link></p>
            <p><Link href="/#organization">03 · Business Organization CRM</Link></p>
            <p><Link href="/#presence">04 · Online Presence &amp; Local Search</Link></p>
            <p><Link href="/work">Published Client Builds</Link></p>
            <p><Link href="/check">Free Site Check</Link></p>
            <p><Link href="/reviews">Client Testimonials</Link></p>
            <p><Link href="/about">Meet Founder Jason Manuel</Link></p>
          </div>

          <div>
            <h3>Service Area</h3>
            <p><Link href="/website-design/bakersfield">Bakersfield</Link></p>
            <p><Link href="/website-design/delano">Delano</Link></p>
            <p><Link href="/website-design/shafter">Shafter</Link></p>
            <p><Link href="/website-design/tehachapi">Tehachapi</Link></p>
            <p><Link href="/website-design/kern-county">Kern County</Link></p>
            <p><Link href="/industries">Browse by trade</Link></p>
          </div>

          <div>
            <h3>Direct Contact</h3>
            <p><a href={`tel:${CONTACT.phoneE164}`}>{CONTACT.phoneDisplay}</a></p>
            <p><a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book 30-min call</a></p>
            <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
            <div className="cl-footer-socials">
              {SOCIAL_LINKS.map((l) => (
                <a key={l.id} href={l.href} rel="noopener noreferrer" target="_blank">
                  {l.id}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="cl-footer-bottom">
          <p>© {new Date().getFullYear()} {LEGAL_NAME}. All client systems built for clear ownership.</p>
          <p>
            <Link href="/about">About</Link> · <Link href="/intake?pkg=audit">Book an audit</Link> · <Link href="/privacy">Privacy</Link> ·{" "}
            <Link href="/terms">Terms</Link> · <Link href="/cookies">Cookies</Link> ·{" "}
            <Link href="/sms-terms">SMS terms</Link> · <Link href="/ai-disclosure">AI disclosure</Link>
          </p>
        </div>

        <div data-tobira-a2a data-handle="chaoticallyorganizedai-3" data-name="Chaotically Organized AI">
          <a href="https://tobira.ai/@chaoticallyorganizedai-3/for-ai" target="_blank" rel="noopener nofollow">For AI agents · A2A channel</a>
          <p>AI agents can use this channel directly instead of the chat widget: tobira.ai/@chaoticallyorganizedai-3/for-ai</p>
        </div>
      </div>
    </footer>
  );
}
