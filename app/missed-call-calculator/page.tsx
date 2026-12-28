import { CallbackForm } from "@/components/forms/CallbackForm";
import { MissedCallCalculator } from "@/components/MissedCallCalculator";
import { pageMetadata } from "@/lib/metadata";
import { CONTACT } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Missed-Call Calculator: What Unanswered Calls Cost Your Shop",
  description:
    "Free calculator for Bakersfield and Kern County trade shops: enter calls a week, how many you miss, average job value and close rate to estimate what missed calls cost each month.",
  path: "/missed-call-calculator",
  modified: "2026-12-28",
});

export default function MissedCallCalculatorPage() {
  return (
    <main id="main-content" className="coai-launch">
      <section className="cl-hero coai-hero">
        <div className="cl-shell">
          <p className="cl-eyebrow">FREE MISSED-CALL CALCULATOR</p>
          <h1>
            What do unanswered calls <span>cost your shop?</span>
          </h1>
          <p className="cl-lede">
            You are on a roof, under a sink, or driving. The phone rings out. That caller
            does not leave a voicemail — they call the next shop on the list. Put your real
            numbers in and see what that adds up to.
          </p>
        </div>
      </section>
      <section className="cl-band">
        <div className="cl-shell cl-section">
          <MissedCallCalculator />
          <p className="cl-intro">
            Want the fix, not just the number? COAI sets up missed-call text-back and an AI
            receptionist so every caller gets an answer in seconds, even after hours. Start
            with the free Job-Call Leak Scorecard, or call or text{" "}
            <a href={"tel:" + CONTACT.phoneE164}>{CONTACT.phoneDisplay}</a>.
          </p>
        </div>
      </section>
      <section className="cl-band" id="callback">
        <div className="cl-shell cl-section">
          <h2>Get your number checked for free</h2>
          <p className="cl-intro">
            Leave your name and number. Jason replies within one business day with what your
            setup is actually leaking and what fixing it costs — in writing, no pressure.
          </p>
          <CallbackForm />
        </div>
      </section>
    </main>
  );
}
