import type { ScanReport } from "../scan/deep-scan";
import { checkConsistency, type ConsistencyCheck } from "./consistency";
import type { Prospect } from "./places";

export type Reason = { code: string; weight: number; label: string; evidence: string };

export type Assessment = {
  score: number;
  reasons: Reason[];
  /** Inference from public signals only. A human decides what to pitch. */
  suggestedOffers: Array<"presence" | "missed-call">;
  scanned: boolean;
  consistency: ConsistencyCheck[];
};

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/**
 * Turns public signals into a ranked list of reasons a business may need help.
 * Every reason cites what was observed. Nothing here is a claim about the business's
 * quality or a prediction of results.
 */
export function assessProspect(p: Prospect, scan?: ScanReport | null): Assessment {
  const reasons: Reason[] = [];
  const add = (code: string, weight: number, label: string, evidence: string) => reasons.push({ code, weight, label, evidence });

  if (p.websiteKind === "none") add("no-website", 45, "No website listed", "Google lists no website for this business.");
  if (p.websiteKind === "social") add("social-only", 35, "Website is a social or directory page", `Listed website: ${p.website}`);
  if (scan) {
    if (!scan.reachable) add("site-down", 40, "Listed website did not load", `Fetching ${scan.url} failed or returned an error.`);
    else {
      if (scan.scores.overall < 55) add("weak-site", 25, "Website scores low on our checklist", `Overall ${scan.scores.overall}/100 on SEO, AI and local checks.`);
      for (const f of scan.findings.filter((x) => x.severity === "high")) add(`site-${f.id}`, 8, f.title, f.evidence);
      if (scan.platform === "wix" || scan.platform === "godaddy" || scan.platform === "weebly") add("builder-site", 5, `Built on ${scan.platformLabel}`, "Detected from page source markers.");
    }
  }
  const consistency = checkConsistency(p, scan ?? null);
  const weights: Record<string, number> = { phone: 15, "schema-phone": 8, address: 12, name: 4 };
  for (const c of consistency) {
    if (c.status === "mismatch") add(`inconsistent-${c.id}`, weights[c.id] ?? 5, `${c.label} differs between Google and the website`, c.evidence);
    else if (c.status === "missing" && (c.id === "phone" || c.id === "address")) add(`missing-${c.id}`, 6, `${c.label} not shown on the website`, c.evidence);
  }
  if (p.rating !== null && p.reviewCount >= 10 && p.rating < 3.5) add("poor-reputation", 25, "Low review rating", `${p.rating} stars across ${p.reviewCount} Google reviews.`);
  else if (p.rating !== null && p.reviewCount >= 10 && p.rating < 4.0) add("soft-reputation", 12, "Review rating below 4.0", `${p.rating} stars across ${p.reviewCount} Google reviews.`);
  if (p.reviewCount < 5) add("few-reviews", 10, "Very few Google reviews", `${p.reviewCount} reviews on the listing.`);
  if (!p.phone) add("no-phone", 12, "No phone number on the listing", "Google lists no phone number.");

  const tapToCall = scan?.findings.some((f) => f.id === "no-tel");
  const suggested = new Set<"presence" | "missed-call">();
  if (reasons.some((r) => /no-website|social-only|site-|weak-site|builder-site|few-reviews|soft-reputation|poor-reputation|inconsistent-|missing-/.test(r.code))) suggested.add("presence");
  if (!p.phone || tapToCall) suggested.add("missed-call");

  return {
    score: clamp(reasons.reduce((s, r) => s + r.weight, 0)),
    reasons: reasons.sort((a, b) => b.weight - a.weight),
    suggestedOffers: [...suggested],
    scanned: Boolean(scan),
    consistency
  };
}
