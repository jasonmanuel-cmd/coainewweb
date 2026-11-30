"use client";

import { useEffect, useRef, useState } from "react";
import { revenueAtRisk } from "@/lib/revenue-at-risk";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

const TRADE_PRESETS = [
  { label: "Hauling / Auto", calls: 6, ticket: 450 },
  { label: "HVAC / Plumbing", calls: 7, ticket: 650 },
  { label: "Roofing / Remodel", calls: 3, ticket: 3500 }
] as const;

function toCount(raw: string): number {
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function AnimatedCurrency({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const start = currentRef.current;
    const delta = value - start;
    if (delta === 0) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }

    let raf = 0;
    const duration = 360;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(start + delta * eased);
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        raf = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = value;
      }
    };

    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [value]);

  return <span className="signal-calc__num">{usdFormatter.format(display)}</span>;
}

export function RevenueCalculator() {
  const [missedCalls, setMissedCalls] = useState("6");
  const [jobValue, setJobValue] = useState("450");
  const callsCount = toCount(missedCalls);
  const ticketCount = toCount(jobValue);
  const risk = revenueAtRisk(callsCount, ticketCount);

  return (
    <div className="signal-calc">
      <div className="signal-calc__presets" role="group" aria-label="Example trade presets">
        {TRADE_PRESETS.map((preset) => {
          const active = callsCount === preset.calls && ticketCount === preset.ticket;
          return (
            <button
              key={preset.label}
              type="button"
              className={`signal-calc__preset${active ? " is-active" : ""}`}
              onClick={() => {
                setMissedCalls(String(preset.calls));
                setJobValue(String(preset.ticket));
              }}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="signal-calc__controls">
        <label>
          <span className="signal-calc__label-top">
            <span>Missed qualified calls / week</span>
            <input
              type="number"
              min={0}
              max={60}
              inputMode="numeric"
              value={missedCalls}
              onChange={(event) => setMissedCalls(event.target.value)}
            />
          </span>
          <input
            type="range"
            aria-label="Adjust missed qualified calls per week"
            min={0}
            max={25}
            step={1}
            value={Math.min(25, callsCount)}
            onChange={(event) => setMissedCalls(event.target.value)}
            className="signal-calc__slider"
          />
        </label>

        <label>
          <span className="signal-calc__label-top">
            <span>Average booked job value ($)</span>
            <input
              type="number"
              min={0}
              step={50}
              inputMode="numeric"
              value={jobValue}
              onChange={(event) => setJobValue(event.target.value)}
            />
          </span>
          <input
            type="range"
            aria-label="Adjust average booked job value"
            min={100}
            max={5000}
            step={50}
            value={Math.min(5000, Math.max(100, ticketCount))}
            onChange={(event) => setJobValue(event.target.value)}
            className="signal-calc__slider"
          />
        </label>
      </div>

      <div className="signal-calc__output" aria-live="polite">
        <div>
          <span>Conservative</span>
          <strong>
            <AnimatedCurrency value={risk.low} />
            <small>/mo</small>
          </strong>
        </div>
        <div className="is-primary">
          <span>Base case at risk</span>
          <strong>
            <AnimatedCurrency value={risk.base} />
            <small>/mo</small>
          </strong>
        </div>
        <div>
          <span>Upper range</span>
          <strong>
            <AnimatedCurrency value={risk.high} />
            <small>/mo</small>
          </strong>
        </div>
      </div>

      <p className="signal-calc__note">
        Uses your inputs. Base assumes 40% of missed calls receive a late or absent response and 25% of those
        would have booked. This estimates revenue at risk, not a guaranteed loss or earnings projection.
      </p>
    </div>
  );
}
