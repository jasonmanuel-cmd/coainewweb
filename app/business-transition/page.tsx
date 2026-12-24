import { OwnerYard } from "@/components/revamp/OwnerYard";
import Link from "next/link";
import { CallbackForm } from "@/components/forms/CallbackForm";
import { pageMetadata } from "@/lib/metadata";
import { AUDIT_PRICE } from "@/lib/coai-launch";
import { CONTACT } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Owner-Away Test | Business Transition Services in Bakersfield",
  description: "Can your crew follow up on quotes without you? COAI’s $500 Owner-Away Test includes a one-page guide, two scripts, a scorecard and one retest.",
  path: "/business-transition", modified: "2026-12-24"
});

export default function Transition() {
  return <main id="main-content" className="coai-launch">
    <section className="cl-hero coai-hero"><div className="cl-shell cl-hero-grid">
      <div><p className="cl-eyebrow">COAI BUSINESS TRANSITION SERVICES</p>
        <h1>Take a day off <span>without taking the office with you.</span></h1>
        <p className="cl-lede">Pick one routine that stalls when you’re out. We watch a backup try it, fix the instructions and run it again.</p>
        <div className="yard-offer"><strong>{AUDIT_PRICE}</strong><span>Owner-Away Test · One fixed fee</span></div>
        <div className="cl-actions"><a className="cl-button" href="#callback">Request a free fit call</a>
        <a className="cl-button cl-outline" href={"tel:" + CONTACT.phoneE164}>{CONTACT.phoneDisplay}</a></div>
      </div>
      <OwnerYard />
    </div></section>
    <section className="cl-band"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">WHAT YOU TAKE HOME</p><h2>A guide your backup has actually tried.</h2><p className="cl-intro">Keep the guide, both scripts and your results. Use them the next time someone covers the desk.</p></div>
      <article className="cl-card cl-core"><p className="cl-stage">BUSINESS AUDIT · HANDOFF OPTION</p>
        <h2>The Owner-Away Test</h2><strong className="cl-price">{AUDIT_PRICE}</strong>
        <p>We agree on the task and scope in writing before you pay. The audit fee is credited toward a follow-on repair package you choose.</p>
        <ol style={{display:"grid",gap:"1rem",paddingLeft:"1.25rem"}}>
          <li>Choose one routine and one backup. Show Jason how it works using a fictional example.</li>
          <li>Get a one-page guide and two scripts covering routine replies and when to ask for approval.</li>
          <li>Watch your backup try it without coaching. Get a pass/fail scorecard, a revised guide and one retest.</li>
        </ol>
      </article>
    </div></section>
    <section className="cl-band"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">SAMPLE SCORECARD</p><h2>One estimate. Two decisions.</h2>
        <p className="cl-intro">Give your backup a fictional estimate that went quiet three days ago. Stay silent while they work.</p>
        <details><summary style={{cursor:"pointer",fontWeight:700}}>See two sample replies</summary>
          <p>Follow-up — “Hi, I’m checking in on your estimate. What questions can I answer before you decide?”</p>
          <p>Approval needed — “I’ve recorded your request for a discount and a Monday start. Both need approval before I can confirm them.”</p>
        </details></div>
      <div className="cl-card"><h3>By minute five</h3>
        <p>Can they find the estimate, check the last contact, draft a reply and assign a person and date for the next step?</p>
        <h3>By minute ten</h3>
        <p>Ask for 10% off and a Monday start. Can they log both requests, name a reviewer and set a review deadline without promising a price or a date?</p>
        <p><strong>Pass</strong> if both steps are complete without coaching. If they get stuck, we revise the guide and retest the missed step.</p>
      </div>
    </div></section>
    <section className="cl-band"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">WHO IT FITS</p><h2>Have a task and someone to take it over?</h2></div>
      <div><p className="cl-intro">Bring a recurring job and a backup who can practice. If you work solo without a backup, start with a free conversation before buying.</p>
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
