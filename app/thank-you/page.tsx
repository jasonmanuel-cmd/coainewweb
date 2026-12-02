import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, PhoneCall, FileCheck2 } from "lucide-react";
import { BOOKING_URL, CONTACT, GOOGLE_BUSINESS_PROFILE_URL, SITE_URL } from "@/lib/site";
import "./thank-you.css";

const TITLE = "Thank you";
const DESCRIPTION = "Thanks for reaching out to Chaotically Organized AI. Here is what happens next.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // A confirmation page has no value in search results.
  robots: { index: false, follow: false },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}/thank-you` }
};

const STEPS = [
  { icon: ClipboardList, title: "Jason reviews it", text: "Your request is read personally, not routed to a script or a sales queue." },
  { icon: PhoneCall, title: "You agree a time", text: "Jason follows up to arrange a call at a time that suits you. You can also pick a slot yourself." },
  { icon: FileCheck2, title: "Scope and price in writing", text: "Anything we do together is scoped, priced and agreed in writing before any work begins." }
] as const;

/**
 * Generic confirmation. Nothing is sold through a checkout on this site, so this page never
 * claims a purchase or an order; it only says what happens after a request.
 */
export default function ThankYouPage() {
  return (
    <main id="main-content" className="coai-launch cl-light">
      <section className="cl-shell cl-section">
        <p className="cl-kicker">THANK YOU</p>
        <h1 style={{ color: "#0f2a44", fontSize: "clamp(36px,5vw,60px)" }}>Thanks for reaching out.</h1>
        <p className="cl-intro">
          If you just sent a request, we have it. Nothing has been purchased and nothing is charged: you decide after you see
          the scope and the price.
        </p>

        <div className="cl-three">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <article className="cl-process" key={title}>
              <Icon size={30} aria-hidden />
              <h2 style={{ fontSize: "22px" }}>
                {index + 1}. {title}
              </h2>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <div className="cl-actions">
          <a className="cl-button" href={`tel:${CONTACT.phoneE164}`}>
            Call {CONTACT.phoneDisplay}
          </a>
          <a className="cl-button cl-outline-dark" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
            Book a call
          </a>
          <Link className="cl-button cl-outline-dark" href="/">
            Back to home
          </Link>
        </div>
        <div className="ty-review">
          <h2 style={{ fontSize: "24px" }}>Already a client? One more thing.</h2>
          <p className="cl-intro">
            A sentence from you does more for us than anything we could write ourselves. Two minutes,
            your own words, and nothing goes on the site until you approve the exact wording.
          </p>
          <div className="cl-actions">
            <Link className="cl-button" href="/review">
              Leave a testimonial
            </Link>
            <a
              className="cl-button cl-outline-dark"
              href={GOOGLE_BUSINESS_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Review us on Google
            </a>
          </div>
        </div>

        <p className="cl-fine">
          Need to add something to your request? Call or write to{" "}
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
        </p>
      </section>

    </main>
  );
}
