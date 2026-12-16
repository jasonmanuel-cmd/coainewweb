import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { Finding, ScanReport } from "@/lib/scan/deep-scan";

const SEVERITY_ORDER = { high: 0, medium: 1, low: 2, ok: 3 } as const;
const SEVERITY_LABEL = { high: "High", medium: "Medium", low: "Low", ok: "Pass" } as const;

function Chip({ label, on }: { label: string; on: boolean }) {
  return (
    <li className={`coai-scan-chip ${on ? "is-on" : "is-off"}`}>
      <span aria-hidden="true">{on ? "✓" : "✕"}</span> {label}
    </li>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  const tone = value >= 80 ? "is-pass" : value >= 55 ? "is-warn" : "is-fail";
  return (
    <div className={`coai-scan-score ${tone}`}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function FindingRow({ finding }: { finding: Finding }) {
  const ok = finding.severity === "ok";
  return (
    <li className={`coai-scan-finding ${ok ? "is-ok" : "is-issue"}`}>
      {ok ? <CheckCircle2 size={16} aria-hidden="true" /> : <ShieldAlert size={16} aria-hidden="true" />}
      <div>
        <p className="coai-scan-finding-title">
          {finding.title} <span className={`coai-scan-sev sev-${finding.severity}`}>{SEVERITY_LABEL[finding.severity]}</span>
          <span className="coai-scan-cat">{finding.category}</span>
        </p>
        <p className="coai-scan-finding-evidence">{finding.evidence}</p>
        {ok ? null : <p className="coai-scan-finding-fix">Fix: {finding.fix}</p>}
      </div>
    </li>
  );
}

export function SiteScanPanel({ report }: { report: ScanReport }) {
  const findings = [...report.findings].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  return (
    <section className="coai-scan-panel" aria-label="Search and AI readiness check">
      <div className="coai-scan-head">
        <div>
          <span className="coai-mono-tag">Search and AI readiness</span>
          <strong>{report.finalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}</strong>
          <small>Built on: {report.platformLabel}</small>
        </div>
        <div className="coai-scan-scores">
          <Score label="SEO" value={report.scores.seo} />
          <Score label="AI answers" value={report.scores.aeo} />
          <Score label="Local" value={report.scores.geo} />
        </div>
      </div>
      <ul className="coai-scan-chips" aria-label="Files found">
        <Chip label="robots.txt" on={report.robots.present} />
        <Chip label="sitemap" on={report.sitemap || report.robots.sitemaps.length > 0} />
        <Chip label="llms.txt" on={report.llmsTxt} />
        <Chip label="HTTPS" on={report.https} />
        <Chip label="LocalBusiness data" on={Boolean(report.onPage?.hasLocalBusinessSchema)} />
      </ul>
      <ul className="coai-scan-findings">
        {findings.map((finding) => (
          <FindingRow key={finding.id} finding={finding} />
        ))}
      </ul>
      <p className="coai-scanner-disclaimer">
        Read from the public home page, robots.txt, llms.txt and sitemap only. Scores are our own checklist, not a Google score, and fixing items does not guarantee rankings or AI citations.
      </p>
    </section>
  );
}
