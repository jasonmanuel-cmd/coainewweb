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
        <h1>Take a day off. <span>Leave the office behind.</span></h1>
        <p className="cl-lede">Can someone follow up on a quote without calling you? We help a teammate practice one task, fix the instructions and try it again.</p>
        <div className="yard-offer"><strong>{AUDIT_PRICE}</strong><span>Owner-Away Test · One fixed fee</span></div>
        <div className="cl-actions"><a className="cl-button" href="#callback">Request a free call</a>
        <a className="cl-button cl-outline" href={"tel:" + CONTACT.phoneE164}>{CONTACT.phoneDisplay}</a></div>
        <p className="cl-hero-contact"><a href="#owner-demo">Start with the free seven-question score</a></p>
      </div>
      <OwnerYard />
    </div></section>
    <section className="cl-band" id="test-details"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">WHAT YOU TAKE HOME</p><h2>A step-by-step guide your team has tested.</h2><p className="cl-intro">Keep the guide, both scripts and your results. Use them the next time someone covers the desk.</p></div>
      <article className="cl-card cl-core"><p className="cl-stage">WHAT THE $500 COVERS</p>
        <h2>The Owner-Away Test</h2><strong className="cl-price">{AUDIT_PRICE}</strong>
        <p>We agree on the task and scope in writing before you pay. If you choose a repair package afterward, we apply the $500 fee toward it.</p>
        <ol style={{display:"grid",gap:"1rem",paddingLeft:"1.25rem"}}>
          <li>Choose one routine and a teammate to cover it. Show Jason how it works using a made-up example.</li>
          <li>Get a one-page guide and two scripts covering routine replies and when to ask for approval.</li>
          <li>Watch your teammate try it without coaching. Get a pass/fail scorecard, a revised guide and one retest.</li>
        </ol>
        <a className="cl-button" href="#callback">Request a free call</a>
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
      <div><p className="cl-kicker">WHO IT FITS</p><h2>Who could cover for you?</h2></div>
      <div><p className="cl-intro">Pick a recurring task and someone who can practice it. If you work solo without a backup, start with a free conversation before buying.</p>
      <p>Implementation, data migration and ongoing support are quoted separately. We provide operational help only. Valuations, brokerage, legal and tax advice are outside our scope.</p></div>
    </div></section>
    <section className="cl-band coai-callback-band" id="callback"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">START WITH A CALL</p><h2 id="callback-title">What gets stuck when you’re away?</h2>
      <p className="cl-intro">Tell us where work slows down. Only your name and number are required. Leave out private details.</p>
      <Link href="/">Explore other COAI services</Link></div>
      <div className="cl-callback"><CallbackForm transition /></div>
    </div></section>
  </main>;
}
