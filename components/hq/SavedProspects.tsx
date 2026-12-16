"use client";

import { useEffect, useState, type FormEvent } from "react";

const STATUSES = [
  ["new", "New"],
  ["reviewing", "Reviewing"],
  ["contacted", "Contacted (by you)"],
  ["client", "Client"],
  ["skip", "Skip"]
] as const;

type Saved = {
  place_id: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  score: number;
  reasons: Array<{ label?: string; evidence?: string }>;
  status: (typeof STATUSES)[number][0];
  notes: string;
};

function Row({ item, onSaved }: { item: Saved; onSaved: () => void }) {
  const [status, setStatus] = useState(item.status);
  const [notes, setNotes] = useState(item.notes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty = status !== item.status || notes !== item.notes;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/hq/prospects/saved", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ place_id: item.place_id, status, notes }), cache: "no-store" });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || "Save failed.");
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="hq-prospect">
      <div className="hq-prospect-top">
        <strong>{item.name}</strong>
        <span className="hq-prospect-score" aria-label={`Opportunity score ${item.score} out of 100`}>{item.score}</span>
      </div>
      <p className="hq-small">{[item.address, item.phone, item.website].filter(Boolean).join(" · ")}</p>
      {item.reasons.length > 0 && <ul className="hq-prospect-reasons">{item.reasons.slice(0, 3).map((r, i) => <li key={i}><strong>{r.label}.</strong> {r.evidence}</li>)}</ul>}
      <form onSubmit={save} className="hq-saved-form">
        <label>Status<select value={status} onChange={(e) => setStatus(e.target.value as Saved["status"])} disabled={busy}>{STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Notes<textarea rows={2} maxLength={10000} value={notes} onChange={(e) => setNotes(e.target.value)} disabled={busy} /></label>
        {error && <p role="alert" className="hq-error">{error}</p>}
        <button className="hq-primary" disabled={busy || !dirty}>{busy ? "Saving…" : dirty ? "Save changes" : "Saved"}</button>
      </form>
    </li>
  );
}

export function SavedProspects({ version, onChanged }: { version: number; onChanged: () => void }) {
  const [items, setItems] = useState<Saved[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/hq/prospects/saved", { cache: "no-store", signal: AbortSignal.timeout(15000) })
      .then(async (response) => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(body.error || "Saved prospects are unavailable.");
        if (active) { setItems(body.prospects as Saved[]); setError(""); }
      })
      .catch((e) => { if (active) { setItems(null); setError(e instanceof Error ? e.message : "Saved prospects are unavailable."); } });
    return () => { active = false; };
  }, [version]);

  return (
    <div className="hq-saved">
      <h3>Saved prospects</h3>
      <p className="hq-small">Your shortlist. Status and notes are yours; the system never contacts anyone. These are not leads and do not appear in the inquiry inbox.</p>
      {error && <p role="status" className="hq-error">{error}</p>}
      {items && !items.length && <p>No saved prospects yet. Save one from the search results above.</p>}
      {items && items.length > 0 && <ol className="hq-prospect-list">{items.map((item) => <Row key={`${item.place_id}:${item.status}:${item.notes}`} item={item} onSaved={onChanged} />)}</ol>}
    </div>
  );
}
