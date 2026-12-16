"use client";

import { useState, type FormEvent } from "react";
import { SavedProspects } from "./SavedProspects";

type Reason = { code: string; label: string; evidence: string };
type Result = {
  placeId: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  websiteKind: "none" | "social" | "own";
  rating: number | null;
  reviewCount: number;
  mapsUrl: string;
  score: number;
  reasons: Reason[];
  suggestedOffers: Array<"presence" | "missed-call">;
  scanned: boolean;
  consistency: Array<{ id: string; status: "match" | "mismatch" | "missing" | "unknown"; label: string; evidence: string }>;
  scan: { platform: string; scores: { overall: number }; llmsTxt: boolean; robots: boolean } | null;
};

const OFFER_LABEL = { presence: "Online Presence & Local Search", "missed-call": "Missed-Call Text-Back + CRM" } as const;

export function ProspectFinder() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("Bakersfield, CA");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Result[] | null>(null);
  const [savedVersion, setSavedVersion] = useState(0);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [saveError, setSaveError] = useState("");

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/hq/prospects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, area }), cache: "no-store", signal: AbortSignal.timeout(58000) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Search failed. Please try again.");
      setResults(body.results as Result[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function saveResult(r: Result) {
    setSaveError("");
    try {
      const response = await fetch("/api/hq/prospects/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ place_id: r.placeId, name: r.name, address: r.address, phone: r.phone, website: r.website, score: r.score, reasons: r.reasons, consistency: r.consistency, suggested_offers: r.suggestedOffers }),
        cache: "no-store"
      });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || "Could not save that prospect.");
      setSavedIds((ids) => new Set(ids).add(r.placeId));
      setSavedVersion((v) => v + 1);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Could not save that prospect.");
    }
  }

  return (
    <section className="hq-prospects" aria-label="Find businesses">
      <span className="hq-eyebrow">PROSPECT FINDER</span>
      <h2>Find businesses that need help.</h2>
      <p>Searches Google business listings, reads each public website, and ranks by visible gaps. It never contacts a business. Outreach stays manual and yours to approve.</p>
      <form onSubmit={search} className="hq-prospect-form">
        <label>Business type<input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="roofing contractor" maxLength={100} required /></label>
        <label>Area<input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Bakersfield, CA" maxLength={100} /></label>
        <button className="hq-primary" disabled={busy || query.trim().length < 3}>{busy ? "Searching and scanning…" : "Find businesses"}</button>
      </form>
      {error && <p role="alert" className="hq-error">{error}</p>}
      {saveError && <p role="alert" className="hq-error">{saveError}</p>}
      {results && !results.length && <p role="status">No operating businesses came back for that search.</p>}
      {results && results.length > 0 && (
        <ol className="hq-prospect-list">
          {results.map((r) => (
            <li key={r.placeId} className="hq-prospect">
              <div className="hq-prospect-top">
                <strong>{r.name}</strong>
                <span className="hq-prospect-score" aria-label={`Opportunity score ${r.score} out of 100`}>{r.score}</span>
              </div>
              <p className="hq-small">{r.address}{r.phone ? ` · ${r.phone}` : ""}{r.rating !== null ? ` · ${r.rating}★ (${r.reviewCount})` : ` · ${r.reviewCount} reviews`}</p>
              <p className="hq-small">{r.websiteKind === "none" ? "No website listed" : r.websiteKind === "social" ? `Social or directory page: ${r.website}` : r.scan ? `${r.website} · ${r.scan.platform} · checklist ${r.scan.scores.overall}/100` : `${r.website} · not scanned (limit reached)`}</p>
              {r.reasons.length > 0 && <ul className="hq-prospect-reasons">{r.reasons.slice(0, 5).map((x) => <li key={x.code}><strong>{x.label}.</strong> {x.evidence}</li>)}</ul>}
              {r.consistency.length > 0 && (
                <ul className="hq-prospect-consistency" aria-label="Google listing vs website">
                  {r.consistency.map((c) => <li key={c.id} className={`is-${c.status}`}><strong>{c.label}:</strong> {c.status === "match" ? "matches" : c.status === "mismatch" ? "differs" : c.status === "missing" ? "not on site" : "n/a"}. {c.evidence}</li>)}
                </ul>
              )}
              {r.suggestedOffers.length > 0 && <p className="hq-small">Possible fit (our inference from public data): {r.suggestedOffers.map((o) => OFFER_LABEL[o]).join(", ")}</p>}
              <button type="button" onClick={() => saveResult(r)} disabled={savedIds.has(r.placeId)}>{savedIds.has(r.placeId) ? "Saved" : "Save to shortlist"}</button>
              {r.mapsUrl && <a href={r.mapsUrl} target="_blank" rel="noopener noreferrer">Open on Google Maps</a>}
            </li>
          ))}
        </ol>
      )}
      <SavedProspects version={savedVersion} onChanged={() => setSavedVersion((v) => v + 1)} />
    </section>
  );
}
