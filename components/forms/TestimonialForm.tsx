"use client";

import { Check, Quote } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { TurnstileField } from "@/components/security/TurnstileField";
import { trackEvent } from "@/lib/analytics/client";
import { inquiryAttribution } from "@/lib/crm/attribution";
import { finishSubmission, submissionIdentity } from "@/lib/forms/submission-identity";
import { CONTACT, GOOGLE_BUSINESS_PROFILE_URL } from "@/lib/site";
import { HIGHLIGHT_OPTIONS } from "@/lib/validators/testimonial";
import "./testimonial-form.css";

/**
 * The form a client receives by link. Written for a phone, in the order a person actually
 * answers: who you are, what we did, what changed, then the sentence we can quote.
 *
 * No star rating on purpose. A star picker invites gating ("only ask the happy ones") and the
 * thing the site needs is a sentence, not a score.
 */
export function TestimonialForm() {
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const [highlights, setHighlights] = useState<string[]>([]);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  function toggleHighlight(option: string) {
    setHighlights((current) =>
      current.includes(option) ? current.filter((item) => item !== option) : [...current, option]
    );
  }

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
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...entries,
          highlights,
          name_ok: entries.name_ok === "yes" ? "yes" : "no",
          submission_id: submissionIdentity("testimonial"),
          attribution: inquiryAttribution(),
          turnstileToken
        }),
        signal: AbortSignal.timeout(25_000)
      });
      if (response.ok) {
        finishSubmission("testimonial");
        trackEvent("testimonial_submit", {});
        setDone(true);
        return;
      }
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      trackEvent("testimonial_error", { status: response.status });
      setError(body?.error || `Something went wrong. You can email ${CONTACT.email} instead.`);
      setTurnstileToken("");
      setVerificationAttempt((attempt) => attempt + 1);
    } catch {
      trackEvent("testimonial_error", { status: 0 });
      setError(`Network error. You can email ${CONTACT.email} instead.`);
      setTurnstileToken("");
      setVerificationAttempt((attempt) => attempt + 1);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="tf-wrap">
        <p role="status" className="tf-success">
          <strong>Got it, thank you.</strong> Jason reads every one of these personally. Nothing is
          published until you see the exact wording, and you can change your mind at any time.
        </p>
        <div className="tf-success-actions">
          <a
            className="tf-secondary-link"
            href={GOOGLE_BUSINESS_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Also leave a Google review
          </a>
          <span className="tf-secondary-note">
            Google reviews are what make the phone ring, so if you have thirty more seconds, that
            one helps twice.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="tf-wrap">
      <form className="tf-form" onSubmit={onSubmit} data-clarity-mask="True">
        <div className="tf-trap" aria-hidden="true">
          <label htmlFor="tf-reference">Leave this field blank</label>
          <input
            id="tf-reference"
            name="contact_reference"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            data-lpignore="true"
            data-1p-ignore="true"
          />
        </div>

        <fieldset className="tf-set">
          <legend>Who you are</legend>
          <div className="tf-row">
            <label className="tf-field">
              <span>Your name</span>
              <input name="name" placeholder="First and last" required autoComplete="name" />
            </label>
            <label className="tf-field">
              <span>Business name</span>
              <input name="business" placeholder="As it appears on your truck or sign" required autoComplete="organization" />
            </label>
          </div>
          <div className="tf-row">
            <label className="tf-field">
              <span>Trade or industry <em>optional</em></span>
              <input name="trade" placeholder="Hauling, HVAC, builder, restaurant" />
            </label>
            <label className="tf-field">
              <span>Best way to reach you <em>optional</em></span>
              <input name="contact" placeholder="Phone or email" autoComplete="email" />
            </label>
          </div>
        </fieldset>

        <fieldset className="tf-set">
          <legend>What we did</legend>
          <label className="tf-field">
            <span>What did COAI build or fix for you?</span>
            <textarea
              name="built"
              rows={3}
              required
              minLength={10}
              placeholder="Example: a new site with tap-to-call, plus a text-back when I miss a call."
            />
          </label>
          <label className="tf-field">
            <span>What changed afterwards?</span>
            <textarea
              name="changed"
              rows={3}
              required
              minLength={10}
              placeholder="Example: I answer fewer calls now because people book through the site, and the ones I miss get a text back."
            />
          </label>
          <div className="tf-field">
            <span>What mattered most? <em>tap any</em></span>
            <div className="tf-chips">
              {HIGHLIGHT_OPTIONS.map((option) => {
                const active = highlights.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    className={`tf-chip${active ? " is-on" : ""}`}
                    onClick={() => toggleHighlight(option)}
                  >
                    {active ? <Check size={13} aria-hidden="true" /> : null}
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </fieldset>

        <fieldset className="tf-set">
          <legend>The line we can quote</legend>
          <label className="tf-field">
            <span>If this were on our website, what would you want it to say?</span>
            <textarea
              name="quote"
              rows={3}
              required
              minLength={10}
              maxLength={400}
              placeholder="One or two sentences, in your own words. Plain is better than polished."
            />
          </label>

          <div className="tf-consent">
            <label className="tf-check">
              <input type="checkbox" name="publish_ok" value="yes" required />
              <span>
                You may publish this testimonial on the COAI website. Jason will send you the exact
                wording first, and you can withdraw it at any time.
              </span>
            </label>
            <label className="tf-check">
              <input type="checkbox" name="name_ok" value="yes" />
              <span>You may include my name and business name. Leave this unticked for an anonymous quote.</span>
            </label>
          </div>
        </fieldset>

        <button type="submit" className="tf-submit" disabled={submitting}>
          <Quote size={16} aria-hidden="true" />
          <span>{submitting ? "Sending…" : "Send my testimonial"}</span>
        </button>

        <TurnstileField
          key={verificationAttempt}
          className="tf-verify"
          onToken={setTurnstileToken}
          onExpire={() => setTurnstileToken("")}
        />
        {error ? (
          <p ref={errorRef} tabIndex={-1} role="alert" className="tf-error">
            {error}
          </p>
        ) : null}
        <p className="tf-note">
          Takes about two minutes. Nothing here is published automatically, and we never edit a
          quote without asking. Questions? Call {CONTACT.phoneDisplay}.
        </p>
      </form>
    </div>
  );
}
