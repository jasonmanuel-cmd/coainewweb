"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, PhoneMissed, Radar, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { CoaiIntroTrigger } from "@/components/revamp/CoaiIntro";

type JourneyStage = {
  number: string;
  title: string;
  short: string;
  leakScenario: string;
  wiredScenario: string;
  signalTag: string;
  artifact: string;
};

const STAGES: JourneyStage[] = [
  {
    number: "01",
    title: "Discover",
    short: "Show up cleanly across Google & AI answers",
    leakScenario: "Inconsistent listings, missing LocalBusiness JSON-LD, and slow mobile pages send local searchers straight to competitors.",
    wiredScenario: "Structured entity schema, clean canonical tags, and fast mobile pages help local search engines verify who you serve.",
    signalTag: "GBP + SCHEMA_ENTITY",
    artifact: "Verified search foundation"
  },
  {
    number: "02",
    title: "Convert",
    short: "Give mobile callers one unmistakable next step",
    leakScenario: "Cluttered rented templates bury your phone number and force urgent buyers through dead contact boxes.",
    wiredScenario: "Tap-to-call bar, focused quote intake, and visual project proof load fast while the buyer still needs help today.",
    signalTag: "MOBILE_CTA_PATH",
    artifact: "Tested intake route"
  },
  {
    number: "03",
    title: "Capture",
    short: "Route every call & inquiry to one organized log",
    leakScenario: "Leads scatter across sticky notes, missed voicemails, DMs, and buried email threads before anyone follows up.",
    wiredScenario: "Every web form, callback request, and call inquiry routes into one timestamped inbox with retry safety.",
    signalTag: "CENTRAL_INTAKE_LOG",
    artifact: "Zero lost submissions"
  },
  {
    number: "04",
    title: "Recover",
    short: "Catch missed rings while your hands are full",
    leakScenario: "You're on a ladder at 4:15 PM. Call drops to generic carrier voicemail. Homeowner dials the next shop within 90 seconds.",
    wiredScenario: "Eligible missed rings trigger an approved text-back workflow to collect job type & ZIP so you call back ready.",
    signalTag: "MISSED_CALL_SMS",
    artifact: "Consent-based recovery"
  },
  {
    number: "05",
    title: "Optimize",
    short: "See what actually rings your phone",
    leakScenario: "Guesswork retainers send vague click vanity reports while you still don't know which systems actually delivered inquiries.",
    wiredScenario: "Verified telemetry, monthly health checks, and full code & account ownership stay in your hands.",
    signalTag: "VERIFIED_HANDOFF",
    artifact: "Client-owned stack"
  }
];

export function JourneyCommandConsole() {
  const [activeIndex, setActiveIndex] = useState(3);
  const [mode, setMode] = useState<"wired" | "leak">("wired");
  const reducedMotion = useReducedMotion();
  const active = STAGES[activeIndex];

  return (
    <aside className="coai-console" aria-label="Interactive customer journey console">
      <div className="coai-console-bar">
        <div className="coai-console-id">
          <span className="coai-console-dot" aria-hidden="true" />
          <Terminal size={13} aria-hidden="true" />
          <span>JOURNEY_ARCHITECTURE // LIVE BLUEPRINT</span>
        </div>
        <CoaiIntroTrigger className="coai-console-film" />
      </div>

      <div className="coai-console-toggle" role="tablist" aria-label="Compare business infrastructure state">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "wired"}
          className={`coai-toggle-pill${mode === "wired" ? " is-active-wired" : ""}`}
          onClick={() => setMode("wired")}
        >
          <ShieldCheck size={14} aria-hidden="true" />
          With COAI Wired
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "leak"}
          className={`coai-toggle-pill${mode === "leak" ? " is-active-leak" : ""}`}
          onClick={() => setMode("leak")}
        >
          <PhoneMissed size={14} aria-hidden="true" />
          Unwired Leak
        </button>
      </div>

      <div className="coai-console-rows" role="list">
        {STAGES.map((stage, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={stage.number}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`coai-console-row${isCurrent ? " is-current" : ""}${mode === "leak" && isCurrent ? " is-leak" : ""}`}
              aria-current={isCurrent ? "step" : undefined}
            >
              {isCurrent && !reducedMotion ? (
                <motion.span
                  layoutId="coai-console-highlight"
                  className={`coai-row-glow${mode === "leak" ? " is-leak" : ""}`}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  aria-hidden="true"
                />
              ) : null}
              <span className="coai-row-num">{stage.number}</span>
              <span className="coai-row-text">
                <strong>{stage.title}</strong>
                <small>{stage.short}</small>
              </span>
              <ArrowRight size={15} className="coai-row-arrow" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className={`coai-console-inspector${mode === "leak" ? " is-leak" : ""}`} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${active.number}-${mode}`}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="coai-inspector-body"
          >
            <div className="coai-inspector-head">
              <span className="coai-inspector-tag">
                {mode === "wired" ? <CheckCircle2 size={14} aria-hidden="true" /> : <AlertTriangle size={14} aria-hidden="true" />}
                {active.signalTag}
              </span>
              <span className="coai-inspector-artifact">
                {mode === "wired" ? <Sparkles size={13} aria-hidden="true" /> : <Radar size={13} aria-hidden="true" />}
                {mode === "wired" ? active.artifact : "Revenue leakage risk"}
              </span>
            </div>
            <p>{mode === "wired" ? active.wiredScenario : active.leakScenario}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <p className="coai-console-foot">
        Click any stage above to inspect how your phone, website, and follow-up connect · Scoped per client.
      </p>
    </aside>
  );
}
