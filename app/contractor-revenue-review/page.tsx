import { CallbackForm } from "@/components/forms/CallbackForm";
import { pageMetadata } from "@/lib/metadata";
import { CONTACT, FOUNDER_TRADE_YEARS } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contractor Revenue Review | Bakersfield, CA",
  description: "Check up to ten change orders against billing on one commercial job. Jason Manuel reviews the records for $295. Start with a free fit call.",
  path: "/contractor-revenue-review", modified: "2026-12-26"
});

export default function ContractorRevenueReview() {
  return <main id="main-content" className="coai-launch">
    <section className="cl-hero coai-hero"><div className="cl-shell cl-hero-grid">
      <div><p className="cl-eyebrow">CONTRACTOR REVENUE REVIEW · BAKERSFIELD</p>
        <h1>Did every approved extra <span>make the bill?</span></h1>
        <p className="cl-lede">Before your next cutoff, Jason checks up to ten changes on one commercial job against your actual billing. Get a two-page report and a 20-minute walkthrough.</p>
        <div className="yard-offer" style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap",marginBlock:18,fontSize:28}}><strong>$295</strong><span>One job · One fixed fee</span></div>
        <div className="cl-actions"><a className="cl-button" href="#callback">Request a free fit call</a>
          <a className="cl-button cl-outline" href="/contractor-review/COAI-Sample-Review.pdf">See sample PDF</a></div>
      </div>
      <article style={{background:"#fff",color:"#10243b",padding:"clamp(22px,4vw,44px)",borderRadius:18,boxShadow:"0 14px 48px #0003"}}>
        <div style={{fontWeight:800,letterSpacing:"0.09em",fontSize:12,color:"#086659"}}>FICTIONAL EXAMPLE / CHANGE 17</div>
        <div style={{fontSize:26,fontWeight:800,marginBlock:12}}>Relocate electrical boxes</div>
        <dl>{[["Written approval","$1,200"],["Billed to date","$400"],["Balance to verify","$800"]].map(([k,v])=>
          <div key={k} style={{display:"flex",justifyContent:"space-between",paddingBlock:12,borderTop:"1px solid #cfd9df",fontSize:18}}>
            <dt>{k}</dt><dd style={{fontWeight:800,margin:0}}>{v}</dd></div>)}</dl>
        <div style={{background:"#e6f5f2",padding:16,borderRadius:8}}>Was the work complete? Was part deferred? Confirm both before billing. A difference alone does not mean money is owed.</div>
      </article>
    </div></section>
    <section className="cl-band"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">CHECK ONE ITEM YOURSELF</p><h2>Try your last change order.</h2>
        <p className="cl-intro">Find the latest written approval. Match its change number to the cumulative bill before retainage. If the totals differ, check for partial completion, credits and timing.</p>
        <p>If you can explain every difference, you may already have what you need. If the trail goes cold, bring the question to Jason.</p>
      </div>
      <article className="cl-card"><h3>What you get</h3>
        <p>A comparison of written approvals and billing, pending requests listed separately, and a short list of missing records with a person and next step for each.</p>
        <p>Jason Manuel brings {FOUNDER_TRADE_YEARS} years in construction and reviews the records personally. The fee covers the check even if everything matches.</p>
        <p>You decide what to bill. No collection, legal advice, certified audit or guarantee of payment.</p>
      </article>
    </div></section>
    <section className="cl-band"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">PRIVATE INTAKE</p><h2>Keep control of your records.</h2>
        <p className="cl-intro">No public upload. No passwords, payroll identifiers or bank records. No external AI processing of project files without separate written consent.</p>
        <p><a href="/contractor-review/COAI-Review-Agreement.pdf"><u>Agreement and confidentiality terms (PDF)</u></a></p>
        <p><a href="/contractor-review/COAI-Secure-Intake.pdf"><u>Private intake checklist (PDF)</u></a></p>
      </div>
      <div className="cl-card"><h3>1. Confirm the job</h3><p>On a free 10-minute call, check fit and dates. Both sides sign before Jason sends a Review ID and private Square link. One payment of $295.</p>
        <h3>2. Share the minimum</h3><p>Use an unrecorded screen share or a restricted folder you control. Limit the redacted records to 30 pages. Verify access details by phone first.</p>
        <h3>3. Review the findings</h3><p>Get the report within two business days after payment and complete intake. Save your copy and revoke access. Working copies are deleted within 14 days of delivery or cancellation unless legally required.</p>
      </div>
    </div></section>
    <section className="cl-band coai-callback-band" id="callback"><div className="cl-shell cl-section cl-split">
      <div><p className="cl-kicker">FREE 10-MINUTE CALL</p><h2 id="callback-title">When is your next billing cutoff?</h2>
        <p className="cl-intro">Leave just your name and number. Keep job details off this form. Prefer to call Jason?</p>
        <a className="cl-button" href={"tel:" + CONTACT.phoneE164}>{CONTACT.phoneDisplay}</a></div>
      <div className="cl-callback"><CallbackForm contractorReview /></div>
    </div></section>
  </main>;
}
