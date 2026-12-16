"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Globe, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { AuditResult } from "@/lib/audit/run-audit";
import type { ScanReport } from "@/lib/scan/deep-scan";
import { SiteScanPanel } from "./SiteScanPanel";

type DiagnosticPreset = {
  id: string;
  label: string;
  url: string;
  note: string;
  data: AuditResult;
};

const SAMPLE_PROFILES: DiagnosticPreset[] = [
  {
    id: "typical-leak",
    label: "Sample: Typical Unwired Trade Site",
    url: "example-local-contractor.com",
    note: "Illustrative example showing gaps commonly found during $500 audits.",
    data: {
      performanceScore: 46,
      schemaScore: 25,
      issueCount: 4,
      recommendations: [
        "Missing JSON-LD schema layer.",
        "No ProfessionalService/LocalBusiness entity found.",
        "Missing canonical tag.",
        "Mobile bundle blocks instant tap-to-call rendering."
      ],
      raw: {}
    }
  },
  {
    id: "coai-build",
    label: "Benchmark: COAI-Built Infrastructure",
    url: "www.chaoticallyorganizedai.com",
    note: "Verified structural baseline shipped on COAI custom builds.",
    data: {
      performanceScore: 96,
      schemaScore: 100,
      issueCount: 0,
      recommendations: [
        "JSON-LD Organization + LocalBusiness + OfferCatalog verified.",
        "Canonical origin, metadata, and mobile CTA routes intact.",
        "Zero external platform lock-in or bloated page-builder scripts."
      ],
      raw: {}
    }
  }
];

/** Must stay below the route's 60s maxDuration, with room for the JSON round trip. */
const SCAN_TIMEOUT_MS = 50_000;

function scanErrorMessage(error: unknown): string {
  const name = error instanceof Error || error instanceof DOMException ? error.name : "";
  if (name === "TimeoutError" || name === "AbortError") {
    return "The speed test ran past our 50-second limit. Try again, or run it later when Google's PageSpeed service is less busy.";
  }
  return "Scan could not reach the server. Check your connection and try again, or use a sample below.";
}

function ScoreRing({ label, score, unavailable }: { label: string; score: number; unavailable?: boolean }) {
  const safe = Math.max(0, Math.min(100, Math.round(score)));
  const tone = unavailable ? "is-na" : safe >= 80 ? "is-pass" : safe >= 55 ? "is-warn" : "is-fail";
  const dash = unavailable ? "0, 100" : `${safe}, 100`;

  return (
    <div className={`coai-ring-card ${tone}`}>
      <svg viewBox="0 0 36 36" className="coai-ring-svg" aria-hidden="true">
        <path
          className="coai-ring-track"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path
          className="coai-ring-fill"
          strokeDasharray={dash}
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <div className="coai-ring-meta">
        <strong>{unavailable ? "N/A" : `${safe}/100`}</strong>
        <span>{unavailable ? "Speed API busy" : label}</span>
      </div>
    </div>
  );
}

export function LiveLeakScanner() {
  const [urlInput, setUrlInput] = useState("");
  const [pendingUrl, setPendingUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeLabel, setActiveLabel] = useState(SAMPLE_PROFILES[0].label);
  const [targetShown, setTargetShown] = useState(SAMPLE_PROFILES[0].url);
  const [note, setNote] = useState(SAMPLE_PROFILES[0].note);
  const [result, setResult] = useState<AuditResult>(SAMPLE_PROFILES[0].data);
  const [scan, setScan] = useState<ScanReport | null>(null);

  function selectPreset(preset: DiagnosticPreset) {
    setError(null);
    setActiveLabel(preset.label);
    setTargetShown(preset.url);
    setNote(preset.note);
    setResult(preset.data);
    setScan(null);
  }

  async function onScanSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed || loading) return;
    setError(null);
    setPendingUrl(trimmed);
    setLoading(true);
    setScan(null);
    const post = (path: string, ms: number) =>
      fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
        signal: AbortSignal.timeout(ms)
      });
    try {
      // Speed test and the search/AI readiness read run side by side; either can fail alone.
      const [auditRes, scanRes] = await Promise.allSettled([post("/api/audit", SCAN_TIMEOUT_MS), post("/api/scan", 35_000)]);
      let scanBody: ScanReport | null = null;
      if (scanRes.status === "fulfilled" && scanRes.value.ok) {
        scanBody = (await scanRes.value.json().catch(() => null)) as ScanReport | null;
      }
      if (auditRes.status === "rejected") throw auditRes.reason;
      const res = auditRes.value;
      const body = (await res.json().catch(() => null)) as (AuditResult & { error?: string }) | null;
      if (scanBody) setScan(scanBody);
      if (!res.ok || !body) {
        setError(body?.error || "Could not inspect that domain right now. Check the URL or try a sample below.");
        return;
      }
      setActiveLabel("Live domain check");
      setTargetShown(trimmed);
      setNote("Public HTML and mobile speed check, run just now.");
      setResult(body);
    } catch (scanError) {
      setError(scanErrorMessage(scanError));
    } finally {
      setLoading(false);
    }
  }

  const speedUnavailable = Boolean(result.raw?.auditError) && result.performanceScore === 0;
  const visibleRecommendations = speedUnavailable
    ? result.recommendations.filter(
        (rec) => rec !== "Performance below 90." && !rec.startsWith("Performance API issue:")
      )
    : result.recommendations;
  const displayIssueCount = speedUnavailable ? visibleRecommendations.length : result.issueCount;

  return (
    <div className="coai-scanner">
      <div className="coai-scanner-head">
        <div className="coai-scanner-presets" role="group" aria-label="Sample diagnostic presets">
          {SAMPLE_PROFILES.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`coai-scanner-chip${activeLabel === preset.label ? " is-active" : ""}`}
              onClick={() => selectPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <form className="coai-scanner-form" onSubmit={onScanSubmit}>
          <label htmlFor="coai-scan-url" className="coai-sr-only">Website URL to check</label>
          <div className="coai-scanner-input-wrap">
            <Globe size={16} aria-hidden="true" />
            <input
              id="coai-scan-url"
              type="text"
              inputMode="url"
              placeholder="Check your website (e.g. yourcompany.com)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
            />
          </div>
          <button type="submit" className="coai-scanner-submit" disabled={loading || !urlInput.trim()}>
            {loading ? <Loader2 size={16} className="coai-spin" aria-hidden="true" /> : null}
            <span>{loading ? "Scanning…" : "Run live check"}</span>
          </button>
        </form>
      </div>

      {error ? (
        <p role="alert" className="coai-scanner-error">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}

      {loading ? (
        <p className="coai-scanner-loading" role="status">
          <Loader2 size={16} className="coai-spin" aria-hidden="true" />
          <span>
            Scanning {pendingUrl}. Reading public HTML, robots.txt and llms.txt, and running a mobile speed test. This can take up to 40
            seconds.
          </span>
        </p>
      ) : (
      <div className="coai-scanner-grid" aria-live="polite">
        <div className="coai-scanner-scores">
          <div className="coai-scanner-target">
            <span className="coai-mono-tag">{activeLabel}</span>
            <strong>{targetShown}</strong>
            <small>{note}</small>
          </div>
          <div className="coai-rings-row">
            <ScoreRing label="Mobile Speed" score={result.performanceScore} unavailable={speedUnavailable} />
            <ScoreRing label="Schema & AI Signals" score={result.schemaScore} />
          </div>
        </div>

        <div className="coai-scanner-findings">
          <div className="coai-findings-header">
            <span>
              {displayIssueCount === 0 && speedUnavailable
                ? "HTML and schema passed (Speed API momentarily busy)"
                : `Findings (${displayIssueCount} ${displayIssueCount === 1 ? "gap" : "gaps"} detected)`}
            </span>
            <Link href="/intake" className="coai-findings-link">
              Book full $500 audit <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <ul className="coai-findings-list">
            {visibleRecommendations.length > 0 ? (
              visibleRecommendations.map((rec) => {
                const positive = displayIssueCount === 0;
                return (
                  <li key={rec} className={positive ? "is-ok" : "is-issue"}>
                    {positive ? <CheckCircle2 size={16} aria-hidden="true" /> : <ShieldAlert size={16} aria-hidden="true" />}
                    <span>{rec}</span>
                  </li>
                );
              })
            ) : (
              <li className="is-ok">
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Public JSON-LD schema, canonical link, and metadata passed.</span>
              </li>
            )}
          </ul>
          <p className="coai-scanner-disclaimer">
            Automated scan reads public HTML tags and mobile speed signals. Call flow, missed-call recovery, and Google Business Profile verification happen inside the $500 audit.
          </p>
        </div>
      </div>
      )}
      {!loading && scan ? <SiteScanPanel report={scan} /> : null}
    </div>
  );
}
