"use client";
import { inquiryAttribution } from "@/lib/crm/attribution";
import { finishSubmission, submissionIdentity } from "@/lib/forms/submission-identity";
import { trackEvent } from "@/lib/analytics/client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { SmsConsentField } from "@/components/forms/SmsConsentField";
import { TurnstileField } from "@/components/security/TurnstileField";
import { LAUNCH_OFFERS } from "@/lib/coai-launch";
import { describeInterest, isBuildInterest } from "@/lib/pricing";
import { CONTACT, GOOGLE_BUSINESS_PROFILE_URL, OFFERS } from "@/lib/site";

type IntakeWizardProps = {
  packageInterest?: string;
};

type IntakeData = {
  industry: string;
  website: string;
  calls: number;
  ticket: number;
  close: number;
};

type DraftPayload = {
  sessionId: string;
  data: IntakeData;
  step: number;
  updatedAt: number;
};

const STORAGE_KEY = "coai-intake-draft-v1";

function newSessionId() {
  return `intk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const INDUSTRY_OPTIONS = [
  { value: "Trades & Contractors", title: "Trades & Contractors", sub: "HVAC, plumbing, electrical, construction" },
  { value: "Food & Beverage", title: "Food & Beverage", sub: "Restaurant, food truck, catering" },
  { value: "Financial Services", title: "Financial Services", sub: "Credit, tax, consulting, insurance" },
  { value: "Retail & E-Commerce", title: "Retail & E-Commerce", sub: "Products, apparel, online store" },
  { value: "Professional Services", title: "Professional Services", sub: "Photography, consulting, creative" },
  { value: "Other", title: "Other", sub: "Tell us below" }
];

const WEBSITE_OPTIONS = [
  { value: "No website", title: "No website", sub: "Running on social media or referrals only" },
  { value: "Rented platform", title: "Wix / Squarespace / GoDaddy", sub: "Rented platform you don't truly own" },
  { value: "WordPress", title: "WordPress site", sub: "Self-managed or agency-built" },
  { value: "Custom / not sure", title: "Custom / not sure", sub: "Someone built it, not sure of the stack" }
];

export function IntakeWizard({ packageInterest }: IntakeWizardProps) {
  // The plan starts from ?pkg= and can be changed on the form, so the form offers the same five
  // plans as the home page: the free Scorecard ("scorecard", the default), the audit ("audit")
  // and the three repair packages ("1", "2", "3").
  const [plan, setPlan] = useState(packageInterest ?? "scorecard");
  const buildInquiry = isBuildInterest(plan);
  const scorecardInquiry = plan === "scorecard";
  const interest = describeInterest(plan);
  const router = useRouter();
  const [sessionId, setSessionId] = useState(newSessionId);
  const [step, setStep] = useState(1);
  const [recoveredSession, setRecoveredSession] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const [data, setData] = useState<IntakeData>({
    industry: "",
    website: "",
    calls: 0,
    ticket: 0,
    close: 0
  });

  const grossAtRisk = useMemo(() => Math.round(data.calls * 30.4 * data.ticket), [data]);
  const leak = useMemo(() => Math.round(grossAtRisk * (data.close / 100)), [grossAtRisk, data.close]);
  // Never show $0 for a shop missing calls: until they set a closing rate,
  // show gross revenue at risk; with a rate, show their expected leak.
  const displayLeak = data.close > 0 ? leak : grossAtRisk;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as DraftPayload;
      if (!parsed?.sessionId || !parsed?.data) return;
      setSessionId(parsed.sessionId);
      setData(parsed.data);
      if (parsed.step >= 1 && parsed.step <= 3) {
        setStep(parsed.step);
      }
      setRecoveredSession(true);
    } catch {
      // Ignore malformed local drafts
    }
  }, []);

  useEffect(() => {
    const draft: DraftPayload = { sessionId, data, step, updatedAt: Date.now() };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [sessionId, data, step]);

  const setField = useCallback(<K extends keyof IntakeData>(key: K, value: IntakeData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  }, []);

  useEffect(() => {
    trackEvent("intake_start", { intent: isBuildInterest(packageInterest) ? "build" : "scorecard" });
  }, [packageInterest]);

  const goStep = useCallback((n: number) => {
    trackEvent("intake_step", { step: n });
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  async function onFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data.industry || !data.website || submitting) return;
    if (siteKey && !turnstileToken) {
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("form_type", buildInquiry ? "build_inquiry" : "diagnostic_intake");
    if (plan) fd.set("package_interest", plan);
    fd.set("industry", data.industry);
    fd.set("website_type", data.website);
    fd.set("missed_calls", String(data.calls));
    fd.set("ticket_value", String(data.ticket));
    fd.set("closing_rate", `${data.close}%`);
    fd.set("revenue_leak", `$${displayLeak.toLocaleString()}`);
    fd.set("intake_session_id", sessionId);
    fd.set("intake_started_step", "1");
    fd.set("intake_completed_step", "3");
    fd.set("intake_recovery_tag", recoveredSession ? "recovered_returning_visitor" : "first_session");
    fd.set("intake_abandonment_signal", recoveredSession ? "prior_abandon_detected" : "none_detected");

    const payload = Object.fromEntries(fd.entries());

    try {
      const r = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...payload, submission_id: submissionIdentity("intake"), turnstileToken, attribution: inquiryAttribution() }),
        signal: AbortSignal.timeout(25_000)
      });
      if (!r.ok) {
        const j = (await r.json().catch(() => null)) as { error?: string } | null;
        trackEvent("intake_error", { status: r.status });
        setSubmitError(j?.error || "Could not submit. Please try again or call us.");
        setTurnstileToken("");
        setVerificationAttempt((attempt) => attempt + 1);
        setSubmitting(false);
        return;
      }
    } catch {
      trackEvent("intake_error", { status: 0 });
      setSubmitError("Network error. Please try again or call us.");
      setTurnstileToken("");
      setVerificationAttempt((attempt) => attempt + 1);
      setSubmitting(false);
      return;
    }

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    finishSubmission("intake");
    trackEvent("intake_submit", { intent: buildInquiry ? "build" : "scorecard" });
    router.push(`/intake/confirmation?session=${encodeURIComponent(sessionId)}${buildInquiry ? "&intent=build" : ""}${plan ? `&pkg=${encodeURIComponent(plan)}` : ""}`);
  }

  const step1Complete = Boolean(data.industry && data.website);

  return (
    <>
      <div className="m-intake-grid-bg" aria-hidden />
      <div className="m-intake-wrap">
        {/* Urgency banner */}
        <div className="m-urgency-banner">
          <span className="m-urgency-text">
            {interest ? interest.name : `${OFFERS.scorecard.name} · ${OFFERS.scorecard.turnaround}`}
          </span>
          <span className="m-urgency-sub">
            {interest ? interest.priceLine : `${OFFERS.scorecard.price}. ${OFFERS.scorecard.alt}.`}
          </span>
        </div>

        {/* Trust header */}
        <div className="m-trusted-by">
          <a
            href={GOOGLE_BUSINESS_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="m-trusted-link"
          >
            Read our reviews on Google
          </a>
        </div>

        {/* Progress indicator - 3 step */}
        <div className="m-step-counter">
          <div className="m-step-tracker">
            {[1, 2, 3].map((i) => (
              <div key={i} className="m-step-tracker-item">
                <div className={`m-step-circle ${step >= i ? "m-step-circle--active" : ""}`}>
                  {step > i ? "✓" : i}
                </div>
                <span className={`m-step-tracker-label ${step >= i ? "m-step-tracker-label--active" : ""}`}>
                  {i === 1 ? "Your Setup" : i === 2 ? "Optional Estimate" : buildInquiry ? "Your Inquiry" : "Your Report"}
                </span>
                {i < 3 && (
                  <div className={`m-step-tracker-line ${step > i ? "m-step-tracker-line--active" : ""}`} />
                )}
              </div>
            ))}
          </div>
          <span className="m-step-counter-detail">
            {step === 1 ? "Step 1 of 3 · about 60 seconds" : step === 2 ? "Step 2 of 3 · about 30 seconds" : "Step 3 of 3 · contact details"}
          </span>
        </div>

        {step === 1 ? (
          <div className="m-step-panel">
            <div className="m-step-label">Quick Snapshot</div>
            <h2 className="m-step-title">Tell us about your business</h2>
            <p className="m-step-sub">
              {buildInquiry ? "Share your setup, then leave your contact details. Jason will review the fit and scope before you commit. The revenue estimate is optional." : <>Finish this in about <strong>60 seconds</strong>. Use your own inputs to estimate revenue at risk, or skip ahead to request your selected plan.</>}
            </p>

            <div className="m-intake-field-group">
              <label className="m-field-label">Which plan are you asking about?</label>
              <div className="m-choice-grid" role="radiogroup" aria-label="Plan">
                {LAUNCH_OFFERS.map((offer) => (
                  <button
                    key={offer.id}
                    type="button"
                    role="radio"
                    aria-checked={plan === offer.pkg}
                    onClick={() => setPlan(offer.pkg)}
                    className={`m-choice-card ${plan === offer.pkg ? "m-selected" : ""}`}
                  >
                    <span className="m-c-title">{offer.name}</span>
                    <span className="m-c-sub">{offer.price === "Quoted after audit" ? offer.billing : `${offer.price} · ${offer.billing}`}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="m-intake-field-group">
              <label className="m-field-label">What type of business?</label>
              <div className="m-choice-grid">
                {INDUSTRY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setField("industry", opt.value)}
                    className={`m-choice-card ${data.industry === opt.value ? "m-selected" : ""}`}
                  >
                    <span className="m-c-title">{opt.title}</span>
                    <span className="m-c-sub">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="m-intake-field-group">
              <label className="m-field-label">Current website setup?</label>
              <div className="m-choice-grid">
                {WEBSITE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setField("website", opt.value)}
                    className={`m-choice-card ${data.website === opt.value ? "m-selected" : ""}`}
                  >
                    <span className="m-c-title">{opt.title}</span>
                    <span className="m-c-sub">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className={buildInquiry ? "m-btn-back" : "m-btn-next m-btn-next--block"}
              disabled={!step1Complete}
              onClick={() => goStep(2)}
            >
              Estimate revenue at risk →
            </button>

            <button type="button" className={buildInquiry ? "m-btn-next m-btn-next--block" : "m-btn-back"} disabled={!step1Complete} onClick={() => goStep(3)}>
              {buildInquiry ? "Continue to my build inquiry →" : scorecardInquiry ? "Skip the estimate and request my free Scorecard" : "Skip the estimate and request my audit"}
            </button>

            {/* Trust bar */}
            <div className="m-trust-bar">
              <span>No spam</span>
              <span>About 60 seconds</span>
              <span>Calculated from your inputs</span>
            </div>

            {/* Alternative CTA */}
            <div className="m-alt-cta">
              <div className="m-alt-cta-label">Prefer to talk to a human?</div>
              <a href={`tel:${CONTACT.phoneE164}`} className="m-phone-cta">
                {CONTACT.phoneDisplay}
              </a>
              <div className="m-alt-cta-sub">
                We test the agreed inquiry and follow-up pathways before handoff.
              </div>
              <div className="m-alt-cta-author">COAI · Scope confirmed before implementation</div>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="m-step-panel">
            <div className="m-step-label">Revenue Analysis</div>
            <h2 className="m-step-title">What are missed calls costing you?</h2>
            <p className="m-step-sub">
              Optional. The numbers you enter here estimate revenue at risk. They do not measure lost sales.
            </p>

            <div className="m-slider-group">
              <div className="m-slider-label">
                <span>Missed calls per day</span>
                <strong>{data.calls}</strong>
              </div>
              <input type="range" min={0} max={30} step={1} value={data.calls} onChange={(e) => setField("calls", Number(e.target.value))} />
            </div>

            <div className="m-slider-group">
              <div className="m-slider-label">
                <span>Average job / ticket value</span>
                <strong>${data.ticket.toLocaleString()}</strong>
              </div>
              <input type="range" min={0} max={10000} step={50} value={data.ticket} onChange={(e) => setField("ticket", Number(e.target.value))} />
            </div>

            <div className="m-slider-group">
              <div className="m-slider-label">
                <span>Your closing rate</span>
                <strong>{data.close}%</strong>
              </div>
              <input type="range" min={0} max={80} step={1} value={data.close} onChange={(e) => setField("close", Number(e.target.value))} />
            </div>

            <div className="m-result-revenue">
              <div className="m-r-label">Revenue at risk per month</div>
              <div className="m-r-num">${displayLeak.toLocaleString()}</div>
              <div className="m-r-sub">
                {data.close > 0
                  ? "Based on the numbers you entered above"
                  : "Before your closing rate. Set it above to see your expected leak."}
              </div>
            </div>

            <div className="m-step-nav">
              <button type="button" className="m-btn-back" onClick={() => goStep(1)}>
                ← Back
              </button>
              <button
                type="button"
                className="m-btn-next m-btn-next--block"
                onClick={() => goStep(3)}
              >
                Continue to the request →
              </button>
            </div>

            <div className="m-leak-disclaimer">
              This figure comes from <strong className="m-leak-strong">your own inputs</strong>. It estimates revenue at
              risk under your assumptions. It does not measure a loss or promise a result.
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="m-step-panel">
            <div className="m-step-label">{buildInquiry ? "Discuss Your Build" : scorecardInquiry ? "Request Your Free Scorecard" : "Request Your Audit"}</div>
            <h2 className="m-step-title">{buildInquiry ? "Tell us where to follow up about your build." : "Where should we send your baseline report?"}</h2>
            <p className="m-step-sub">
              You get a confirmation once the request goes through.{" "}
              <strong>Jason reads every inquiry before any work begins</strong>, and scope, price, and timing are
              confirmed in writing.
            </p>

            {/* Urgency banner */}
            <div className="m-intake-urgency">
              <strong>Scope check:</strong> {scorecardInquiry ? "No charge for the free Scorecard. You are not booking or paying for an audit." : "Qualification, timing, and the audit fee are confirmed before work begins."}
              {interest ? <p>{interest.name}: {interest.priceLine}. This is an inquiry, not a purchase or booking.</p> : null}
            </div>

            <form onSubmit={onFormSubmit} className="m-intake-form" data-clarity-mask="True">
              <input type="hidden" name="form_type" value="diagnostic_intake" />
              <div className="m-sr-only-field" aria-hidden>
                <label htmlFor="intake-reference">Leave this field blank</label>
                <input id="intake-reference" name="contact_reference" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-1p-ignore="true" />
              </div>

              <div className="m-field">
                <label htmlFor="intake-first-name">Name</label>
                <input
                  id="intake-first-name"
                  name="first_name"
                  placeholder="Your name"
                  required
                  autoComplete="name"
                />
              </div>

              <div className="m-field">
                <label htmlFor="intake-business-name">Business Name</label>
                <input id="intake-business-name" name="business_name" placeholder="Your business name" autoComplete="organization" required />
              </div>

              <div className="m-field-row">
                <div className="m-field">
                  <label htmlFor="intake-phone">Phone</label>
                  <input id="intake-phone" name="phone" type="tel" placeholder="(661) 000-0000" required autoComplete="tel" />
                </div>
                <div className="m-field">
                  <label htmlFor="intake-email">Email</label>
                  <input id="intake-email" name="email" type="email" placeholder="you@business.com" required autoComplete="email" />
                </div>
              </div>

              <div className="m-field">
                <label htmlFor="intake-web">Business Website</label>
                <input
                  id="intake-web"
                  name="business_website"
                  defaultValue={data.website === "No website" ? "none" : undefined}
                  type="text"
                  inputMode="url"
                  placeholder="https://yourbusiness.com"
                  required
                  autoComplete="url"
                />
                <p className="m-field-hint">No site yet? Enter <strong>none</strong> (lowercase).</p>
              </div>

              <SmsConsentField idPrefix="intake" />

              <TurnstileField
                key={verificationAttempt}
                className="m-field"
                onToken={setTurnstileToken}
                onExpire={() => setTurnstileToken("")}
              />
              {siteKey && !turnstileToken ? (
                <p className="m-field-hint m-field-hint--error">Complete the verification above to submit.</p>
              ) : null}
              {submitError ? (
                <p role="alert" className="m-field-hint m-field-hint--error">
                  {submitError} <a href={`tel:${CONTACT.phoneE164}`}>Call {CONTACT.phoneDisplay}</a> or <a href={`mailto:${CONTACT.email}`}>email Jason</a>.
                </p>
              ) : null}

              <div className="m-intake-footer-note">
                <span>Used to respond to your inquiry. <a href="/privacy">Read the privacy policy.</a></span>
              </div>

              <div className="m-step-nav">
                <button type="button" className="m-btn-back" onClick={() => goStep(2)} disabled={submitting}>
                  ← Back
                </button>
                <button
                  type="submit"
                  className="m-btn-next m-btn-next--block"
                  disabled={submitting || (Boolean(siteKey) && !turnstileToken)}
                >
                  {submitting ? "Submitting..." : buildInquiry ? "Discuss my build →" : scorecardInquiry ? "Request my free Scorecard →" : "Request my audit →"}
                </button>
              </div>
            </form>

            <div className="m-trust-bar m-trust-bar--footer">
              <span>Written scope before work</span>
              <span>Jason reviews every inquiry</span>
              <span>Pricing confirmed in writing</span>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
