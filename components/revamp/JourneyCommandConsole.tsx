"use client";

import { AlertTriangle, ArrowRight, CheckCircle2, PhoneMissed, Radar, ShieldCheck, Sparkles } from "lucide-react";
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
    short: "Show up cleanly across Google and AI answers",
    leakScenario:
      "Inconsistent listings, missing LocalBusiness JSON-LD, and slow mobile pages send local searchers straight to competitors.",
    wiredScenario:
      "Structured entity schema, clean canonical tags, and fast mobile pages help local search engines verify who you serve.",
    signalTag: "Search & AI Visibility",
    artifact: "Verified search foundation"
  },
  {
    number: "02",
    title: "Convert",
    short: "Give mobile callers one clear next step",
    leakScenario:
      "Cluttered templates bury your phone number and force urgent buyers through broken or vague contact forms.",
    wiredScenario:
      "Tap-to-call access, focused quote intake, and visual project proof load fast while the buyer still needs help today.",
    signalTag: "Mobile Quote Path",
    artifact: "Tested intake route"
  },
  {
    number: "03",
    title: "Capture",
    short: "Route every call and inquiry to one organized log",
    leakScenario:
      "Leads scatter across voicemails, texts, and email threads before anyone on your crew has time to follow up.",
    wiredScenario:
      "Every web form, callback request, and call inquiry routes into one timestamped inbox with retry safety.",
    signalTag: "Central Lead Inbox",
    artifact: "Reliable delivery tracking"
  },
  {
    number: "04",
    title: "Recover",
    short: "Catch missed rings while your hands are full",
    leakScenario:
      "You are on a job at 4:15 PM, the call drops to voicemail, and the homeowner calls the next shop within two minutes.",
    wiredScenario:
      "Eligible missed rings trigger an approved text-back workflow to collect job type and ZIP so you call back prepared.",
    signalTag: "Missed-Call Text",
    artifact: "Consent-based recovery"
  },
  {
    number: "05",
    title: "Optimize",
    short: "See what actually rings your phone",
    leakScenario:
      "Monthly retainers send generic click counts while you still do not know which systems produced real booked work.",
    wiredScenario:
      "Verified call and inquiry reporting, regular maintenance, and full code and account ownership stay in your name.",
    signalTag: "Verified Ownership",
    artifact: "Client-owned stack"
  }
];

export function JourneyCommandConsole() {
  const [activeIndex, setActiveIndex] = useState(3);
  const [mode, setMode] = useState<"wired" | "leak">("wired");
  const reducedMotion = useReducedMotion();
  const active = STAGES[activeIndex];

  return (
    <aside className="coai-console" aria-label="Interactive customer journey blueprint">
      <div className="coai-console-bar">
        <div className="coai-console-id">
          <span>Connected Customer Journey</span>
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
        Select any stage above to see how your phone, website, and follow-up work together.
      </p>
    </aside>
  );
}
