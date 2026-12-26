"use client";

import { Phone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TurnstileField } from "@/components/security/TurnstileField";
import { trackEvent } from "@/lib/analytics/client";
import { inquiryAttribution } from "@/lib/crm/attribution";
import { finishSubmission, submissionIdentity } from "@/lib/forms/submission-identity";
import { BOOKING_URL, CONTACT } from "@/lib/site";
import "./callback-form.css";

/** Two-field "call me back" request: the shortest path from a visitor to Jason's phone. */
export function CallbackForm({ headingId = "callback-title", transition = false, contractorReview = false, contactIntent }: { headingId?: string; transition?: boolean; contractorReview?: boolean; contactIntent?: "jason" }) {
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    // Capture the personal page first-touch before a visitor follows a shared navigation link.
    if (contactIntent === "jason") inquiryAttribution();
  }, [contactIntent]);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError(null);
    if (siteKey && !turnstileToken) {
      setError("Complete the verification step.");
      return;
    }
    const form = event.currentTarget;
    const entries = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    setSubmitting(true);
    try {
      const response = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...entries, submission_id: submissionIdentity("callback"), attribution: { ...inquiryAttribution(), ...(contactIntent ? { contact_intent: contactIntent } : {}) }, turnstileToken }),
        signal: AbortSignal.timeout(25_000)
      });
      if (response.ok) {
        finishSubmission("callback");
        trackEvent("callback_submit", contactIntent ? { page: window.location.pathname, intent: contactIntent } : {});
        setDone(true);
        form.reset();
        setTurnstileToken("");
        return;
      }
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      trackEvent("callback_error", { status: response.status });
      setError(body?.error || `Something went wrong. Please call ${CONTACT.phoneDisplay} instead.`);
      setTurnstileToken("");
      setVerificationAttempt((attempt) => attempt + 1);
    } catch {
      trackEvent("callback_error", { status: 0 });
      setError(`Network error. Please call ${CONTACT.phoneDisplay} instead.`);
      setTurnstileToken("");
      setVerificationAttempt((attempt) => attempt + 1);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="cb-wrap">
        <p role="status" className="cb-success">
          ✓ Request received. Jason will call you back to arrange a time.{" "}
          Want a set time instead? <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a call</a>.
        </p>
      </div>
    );
  }

  return (
    <div className="cb-wrap">
      <form className="cb-form" onSubmit={onSubmit} aria-labelledby={headingId} data-clarity-mask="True">
        <div className="cb-trap" aria-hidden="true">
          <label htmlFor="cb-reference">Leave this field blank</label>
          <input id="cb-reference" name="contact_reference" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore="true" />
        </div>
        {transition && <input type="hidden" name="service" value="Business Transition" />}
        {contractorReview ? <input type="hidden" name="service" value="Contractor Revenue Review" /> : <details className="cb-check" open={transition || undefined}>
          <summary>Five optional questions before we call</summary>
          {[
            ["team", "Who runs the business?", "Just me", "2–5 people", "6–15 people", "16+ people"],
            ["goal", "What would help most?", ...(contactIntent === "jason" ? ["AI automation and integration", "Catch missed calls", "Follow up on quotes", "Connect existing tools", "Train my team"] : ["Catch missed calls", "Follow up on quotes", "Improve my website", "Hand off a task", "Prepare for a change of owner"])],
            ["obstacle", "What gets in the way?", "No time", "Only I know how", "Scattered records", "Tools don’t work together", "Other"],
            ["budget", "What budget makes sense?", "Exploring", "Under $500", "$500–$1,500", "Above $1,500"]
          ].map(([name,label,...options]) => <label key={name}>{label}<select name={name}><option value="">Skip</option>{options.map(o => <option key={o}>{o}</option>)}</select></label>)}
          <label>What task would you hand off first?<textarea name="task" maxLength={240} placeholder="No customer data or passwords" /></label>
        </details>}
        <div className="cb-row">
          <div className="cb-field">
            <label htmlFor="cb-name">Name</label>
            <input id="cb-name" name="first_name" placeholder="Your name" required autoComplete="given-name" />
          </div>
          <div className="cb-field">
            <label htmlFor="cb-phone">Phone</label>
            <input id="cb-phone" name="phone" type="tel" placeholder="(661) 000-0000" required autoComplete="tel" />
          </div>
          <button type="submit" className="cb-submit" disabled={submitting}>
            <Phone aria-hidden="true" />
            <span>{submitting ? "Sending request…" : "Call me back"}</span>
          </button>
        </div>
        <TurnstileField key={verificationAttempt} className="cb-verify" onToken={setTurnstileToken} onExpire={() => setTurnstileToken("")} />
        {error ? <p ref={errorRef} tabIndex={-1} role="alert" className="cb-error">{error}</p> : null}
        <p className="cb-note">
          We use your number only to return this call. No sales list, no texts. Prefer a set time?{" "}
          <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Book a call</a>.
        </p>
      </form>
    </div>
  );
}
