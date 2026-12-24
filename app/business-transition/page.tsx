import Link from "next/link";
import { CallbackForm } from "@/components/forms/CallbackForm";
import { pageMetadata } from "@/lib/metadata";
import { AUDIT_PRICE } from "@/lib/coai-launch";
import { CONTACT } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Business Transition Services in Bakersfield",
  description: "Help your crew handle calls, quotes and scheduling without waiting for the owner. COAI documents and tests one handoff with your team.",
  path: "/business-transition", modified: "2026-12-24"
});

export default function Transition() {
  return <main id="main-content" className="coai-launch">
    <section className="cl-band"><div className="cl-shell cl-section cl-split" style={{paddingTop:"clamp(6rem,12vw,10rem)"}}>
      <div><p className="cl-kicker">COAI BUSINESS TRANSITION SERVICES · BAKERSFIELD</p>
        <h1 style={{fontSize:"clamp(2.4rem,5.4vw,5rem)",lineHeight:1.04,letterSpacing:"-.035em",marginBlock:"1rem"}}>Take a day off without taking the office with you.</h1>
        <p className="cl-intro">What stops when you stop answering? We help owners hand off one recurring task before hiring, stepping back or preparing for a sale.</p>
        <div className="cl-actions"><a className="cl-button" href="#callback">Request a free conversation</a>
        <a className="cl-button cl-outline" href={"tel:" + CONTACT.phoneE164}>{CONTACT.phoneDisplay}</a></div>
      </div>
      <article className="cl-card cl-core"><p className="cl-stage">BUSINESS AUDIT · HANDOFF OPTION</p>
        <h2>One task. One backup. One test.</h2><strong className="cl-price">{AUDIT_PRICE}</strong>
        <p>We agree on the task and scope in writing before you pay. The audit fee is credited toward a follow-on repair package you choose.</p>
        <ol style={{display:"grid",gap:"1rem",paddingLeft:"1.25rem"}}>
          <li>Walk Jason through one routine using an example with customer details removed.</li>
          <li>Get a written checklist with roles, decision limits and when to call the owner.</li>
          <li>Have your backup run a sample. Get a written list of anything that still needs you.</li>
        </ol>
      </article>
    </div></section>
    <section className="cl-band"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">SAMPLE HANDOFF</p><h2>Who calls back on a pending quote?</h2></div>
      <div><p className="cl-intro">The office lead opens the estimate list, checks the last promise and schedules a follow-up. A price change goes to the owner. The backup passes if they can find the quote, record the next step and flag the exception without guessing.</p>
      <p>Implementation, data migration and ongoing support are quoted separately. We provide operational help only. Valuations, brokerage, legal and tax advice are outside our scope.</p></div>
    </div></section>
    <section className="cl-band coai-callback-band" id="callback"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">START WITH A CALL</p><h2 id="callback-title">What waits for you every day?</h2>
      <p className="cl-intro">Tell us where work slows down. Only your name and number are required. Leave out private details.</p>
      <Link href="/">Explore other COAI services</Link></div>
      <div className="cl-callback"><CallbackForm transition /></div>
    </div></section>
  </main>;
}
