"use client";
import { useMemo, useState } from "react";

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function MissedCallCalculator() {
  const [calls, setCalls] = useState(40);
  const [missedPct, setMissedPct] = useState(25);
  const [jobValue, setJobValue] = useState(450);
  const [closePct, setClosePct] = useState(40);

  const r = useMemo(() => {
    const missedWeek = (calls * missedPct) / 100;
    const missedMonth = missedWeek * 4.33;
    const jobsMonth = (missedMonth * closePct) / 100;
    const leakMonth = jobsMonth * jobValue;
    return { missedMonth, jobsMonth, leakMonth, leakYear: leakMonth * 12 };
  }, [calls, missedPct, jobValue, closePct]);

  const mailto =
    "mailto:chaoticallyorganizedai@gmail.com?subject=" +
    encodeURIComponent("My missed-call numbers") +
    "&body=" +
    encodeURIComponent(
      `Calls a week: ${calls}\nMissed: ${missedPct}%\nAverage job: ${money(jobValue)}\nClose rate: ${closePct}%\nEstimated leak: ${money(r.leakMonth)}/month (estimate from the calculator)\n\nName:\nBusiness:\nBest phone:`
    );

  const field = (
    label: string,
    value: number,
    set: (n: number) => void,
    min: number,
    max: number,
    suffix: string
  ) => (
    <label style={{ display: "grid", gap: ".4rem" }}>
      <span>
        <strong>{label}</strong>{" "}
        <span aria-live="polite">
          {suffix === "$" ? money(value) : `${value}${suffix}`}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        aria-label={label}
      />
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(Math.max(min, Math.min(max, Number(e.target.value) || min)))}
        aria-label={`${label} (number)`}
      />
    </label>
  );

  return (
    <div className="cl-card">
      <div style={{ display: "grid", gap: "1.25rem" }}>
        {field("Calls your shop gets a week", calls, setCalls, 1, 300, "")}
        {field("How many go unanswered", missedPct, setMissedPct, 0, 90, "%")}
        {field("Average job is worth", jobValue, setJobValue, 50, 10000, "$")}
        {field("Of the calls you answer, how many turn into jobs", closePct, setClosePct, 1, 100, "%")}
      </div>
      <hr style={{ margin: "1.5rem 0" }} />
      <p aria-live="polite" style={{ display: "grid", gap: ".5rem" }}>
        <span>Missed calls a month: <strong>{Math.round(r.missedMonth)}</strong></span>
        <span>Jobs those calls could have been: <strong>{r.jobsMonth.toFixed(1)}</strong></span>
        <span style={{ fontSize: "1.6rem" }}>
          Estimated leak: <strong>{money(r.leakMonth)}/month</strong>
        </span>
        <span>That is about <strong>{money(r.leakYear)} a year</strong> walking to whoever answers first.</span>
      </p>
      <p>
        <em>
          This is an estimate from your numbers, not a promise. It assumes missed callers
          would have closed at the same rate as answered ones. Your real number could be
          lower or higher — the free Scorecard checks your actual call setup.
        </em>
      </p>
      <p>
        <a className="cl-button" href="#callback">Send me my number and a fix</a>{" "}
        <a className="cl-button cl-outline" href={mailto}>Email these numbers to COAI</a>
      </p>
    </div>
  );
}
