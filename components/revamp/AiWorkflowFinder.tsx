"use client";

import Link from "next/link";
import { useState } from "react";
import { CoaiIntroTrigger } from "@/components/revamp/CoaiIntro";
import { ArrowRight, CheckCircle2, ClipboardCheck, FileText, GraduationCap, Phone, Workflow } from "lucide-react";

const options = [
  { key: "job-notes", icon: ClipboardCheck, label: "Job notes & photos", hint: "Turn what happens on-site into usable records.", example: "Crew sends a short voice note and photos after a job.", next: "Organize the information into a job summary and draft the customer update.", guardrail: "You confirm the work done, measurements and any commitments before sending.", check: "Compare the draft to the original note and photos." },
  { key: "follow-up", icon: Workflow, label: "Quotes & follow-up", hint: "Keep prospective jobs from falling through the cracks.", example: "An estimate is sent but nobody has followed up.", next: "Flag it for review and prepare a personal follow-up with the job details.", guardrail: "You decide whether, when and how to contact each customer.", check: "Test one estimate against its actual status." },
  { key: "phone", icon: Phone, label: "Calls & scheduling", hint: "Capture the work you miss while your hands are full.", example: "A homeowner calls while the crew is working.", next: "Capture the inquiry, identify the next step and put it in an organized callback queue.", guardrail: "Agree on consent, disclosure, opt-out and urgent-call routing before activation.", check: "Make a controlled test call and verify it reaches the right person." },
  { key: "paperwork", icon: FileText, label: "Office paperwork", hint: "Less copying between email, spreadsheets and files.", example: "A supplier receipt arrives in the inbox.", next: "Extract a draft of the relevant details and flag anything missing or uncertain.", guardrail: "A person checks amounts and records; AI never authorizes payments.", check: "Check a sample receipt against its source." },
  { key: "training", icon: GraduationCap, label: "Learn to use AI", hint: "Get comfortable with the tools you already have.", example: "Your team has tried an AI chat tool but is unsure what to do with it.", next: "Walk through one safe work task and practice a repeatable prompt together.", guardrail: "Use fictional or approved data and teach the team to check every output.", check: "Have an employee repeat the workflow without help." }
] as const;

export function AiWorkflowFinder() {
  const [active, setActive] = useState<(typeof options)[number]["key"]>("job-notes");
  const selected = options.find((option) => option.key === active) ?? options[0];

  return (
    <aside id="ai-fit" className="coai-console ai-fit-console" aria-labelledby="ai-fit-title">
      <div className="coai-console-bar">
        <div className="coai-console-id">COAI / WORKFLOW FINDER</div>
        <CoaiIntroTrigger className="coai-console-film" />
      </div>
      <h2 id="ai-fit-title">Where would AI help you?</h2>
      <p className="ai-fit-intro">Pick the task that takes too much of your day. See an illustrative way to start.</p>
      <div className="coai-console-rows" role="group" aria-label="Choose a business task">
        {options.map(({ key, icon: Icon, label, hint }) => (
          <button type="button" key={key} onClick={() => setActive(key)}
            aria-pressed={key === active} className={`coai-console-row${key === active ? " is-current" : ""}`}>
            <Icon size={20} aria-hidden="true" className="ai-fit-icon" />
            <span className="coai-row-text"><strong>{label}</strong><small>{hint}</small></span>
            <ArrowRight size={15} className="coai-row-arrow" aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="coai-console-inspector ai-fit-result" aria-live="polite">
        <div className="coai-inspector-head">
          <span className="coai-inspector-tag"><CheckCircle2 size={15} aria-hidden="true" /> A WORKFLOW TO TEST</span>
        </div>
        <ol className="ai-fit-steps">
          <li><strong>01 / Start with:</strong> {selected.example}</li>
          <li><strong>02 / AI assists:</strong> {selected.next}</li>
          <li><strong>03 / You stay in charge:</strong> {selected.guardrail}</li>
        </ol>
        <p><strong>Proof before launch:</strong> {selected.check}</p>
      </div>
      <p className="coai-console-foot">This is a guided example, not a live AI tool or a promise of savings. No files, customer details or account access are needed.</p>
      <Link className="cl-button ai-fit-cta" href="/#callback">Talk through this with Jason <ArrowRight size={17} aria-hidden="true" /></Link>
    </aside>
  );
}
