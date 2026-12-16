"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Globe, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { AuditResult } from "@/lib/audit/run-audit";
import type { ScanReport } from "@/lib/scan/deep-scan";
import { SiteScanPanel } from "./SiteScanPanel";

/** The one site we can scan honestly without anyone's permission: our own. */
const OWN_SITE = "www.chaoticallyorganizedai.com";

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
  const [targetShown, setTargetShown] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);
  const [scan, setScan] = useState<ScanReport | null>(null);

  async function runScan(target: string) {
    const trimmed = target.trim();
    if (!trimmed || loading) return;
    setError(null);
    setPendingUrl(trimmed);
    setLoading(true);
    setScan(null);
    setResult(null);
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
      if (scanBody) setScan(scanBody);
      if (auditRes.status === "rejected") {
        if (!scanBody) throw auditRes.reason;
        setTargetShown(trimmed);
        return;
      }
      const res = auditRes.value;
      const body = (await res.json().catch(() => null)) as (AuditResult & { error?: string }) | null;
      if (!res.ok || !body) {
        if (!scanBody) setError(body?.error || "Could not inspect that domain right now. Check the URL and try again.");
        setTargetShown(trimmed);
        return;
      }
      setTargetShown(trimmed);
      setResult(body);
    } catch (scanError) {
      setError(scanErrorMessage(scanError));
    } finally {
      setLoading(false);
    }
  }

  function onScanSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runScan(urlInput);
  }

  function scanOwnSite() {
    setUrlInput(OWN_SITE);
    void runScan(OWN_SITE);
  }

  const speedUnavailable = Boolean(result?.raw?.auditError) && result?.performanceScore === 0;
  const recommendations = result?.recommendations ?? [];
  const visibleRecommendations = speedUnavailable
    ? recommendations.filter((rec) => rec !== "Performance below 90." && !rec.startsWith("Performance API issue:"))
    : recommendations;
  const displayIssueCount = result ? (speedUnavailable ? visibleRecommendations.length : result.issueCount) : 0;

  return (
    <div className="coai-scanner">
      <div className="coai-scanner-head">
        <div className="coai-scanner-presets" role="group" aria-label="Try the check on our own site">
          <button type="button" className="coai-scanner-chip" onClick={scanOwnSite} disabled={loading}>
            See a real result: scan our own site
          </button>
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
        {result ? (
        <>
        <div className="coai-scanner-scores">
          <div className="coai-scanner-target">
            <span className="coai-mono-tag">Live domain check</span>
            <strong>{targetShown}</strong>
            <small>Public HTML and mobile speed check, run just now.</small>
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
        </>
        ) : scan ? null : (
          <p className="coai-scanner-empty">
            Type your website above and run the check. You get a real read of your own public pages, not a sample.
          </p>
        )}
      </div>
      )}
      {!loading && scan ? <SiteScanPanel report={scan} /> : null}
    </div>
  );
}
