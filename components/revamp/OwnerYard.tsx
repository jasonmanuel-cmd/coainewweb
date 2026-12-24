"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw, MoveHorizontal } from "lucide-react";
import { drawYard } from "./yard";
import "./yard.css";

// Adapted from ibelick's Spotlight on 21st.dev / Motion Primitives.
// CSS replaces the spring dependency. See public/spotlight-license.txt.
function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const light = ref.current, parent = light?.parentElement;
    if (!parent || !light) return;
    const controller = new AbortController();
    const opts = {signal:controller.signal};
    parent.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const {left,top}=parent.getBoundingClientRect();
      light.style.transform = `translate(${e.clientX-left-160}px,${e.clientY-top-160}px)`;
      light.style.opacity = "1";
    },opts);
    parent.addEventListener("pointerleave",()=>{light.style.opacity="0"},opts);
    return ()=>controller.abort();
  },[]);
  return <div className="yard-light" ref={ref} aria-hidden="true" />;
}


const tasks = [
  ["Estimates", "Who can follow up on an estimate sent three days ago?", "Leave the estimate, last message and next call date together. Spell out who can approve a discount."],
  ["New calls", "Who can return a missed call and decide what happens next?", "Give the person answering calls three things to record — the job, location and best callback time. Name who gets urgent requests."],
  ["Scheduling", "Who can reschedule a job and notify the crew and customer?", "Mark the slots your team can offer. Have one person update the calendar and confirm the change with both sides."],
  ["Job details", "Who can give the crew the address, scope and materials list for tomorrow’s job?", "Keep the address, agreed work and materials on one job sheet. Ask a crew member to find it without calling you."],
  ["Changes", "Who can record extra work and route it for approval before the crew starts?", "Write down the change, added time and cost. Name the approver and keep extra work on hold until they sign off."],
  ["Billing", "Who can prepare an invoice from a completed job and check the amount?", "Put the signed estimate and approved changes together. Ask a teammate to reconcile a sample invoice before sending it."],
  ["Customer issues", "Who can handle a complaint and set a time to call the customer back?", "Log the issue, assign a person and set a callback time. List which refunds or repairs need approval."]
] as const;
const answers = ["Only me", "With my help", "My team can"];

function Score({values,home}:{values:number[];home:boolean}) {
  const points = values.reduce((sum,value)=>sum+value,0);
  const total = tasks.length*2;
  const first = values.indexOf(Math.min(...values));
  const independent = values.filter(v=>v===2).length;
  const blocked = values.filter(v=>v===0).length;
  const [label,,tip] = tasks[first];
  return <div className="yard-result">
    <div className="yard-score">{Math.round(points*100/total)}<span> / 100</span></div>
    <p>Your team can handle {independent} of 7 tasks on its own. {blocked===0 ? "None depend entirely on you." : blocked===1 ? "One still depends entirely on you." : blocked+" still depend entirely on you."}</p>
    <div className="yard-tip">
      <strong>{independent===7 ? "Try a tougher scenario" : "Start with "+label.toLowerCase()}</strong>
      {independent===7 ? "A customer asks for 10% off and a Monday start. Can your team record both requests and route them for approval without promising either?" : tip}
    </div>
    <details>
      <summary>Review all seven tasks and scoring</summary>
      {tasks.map(([name,,advice],i)=><div className="yard-row" key={name}>
        <strong>{name}</strong> · {answers[values[i]]} ({values[i]}/2)
        {values[i]<2 && <div>{advice}</div>}
      </div>)}
      <div>You earned {points} of {total} points. Each task counts equally. “Only me” earns 0, “With my help” earns 1 and “My team can” earns 2. We round the percentage to the nearest whole number. Ties go to the first task listed. This is a self-assessment.</div>
    </details>
    <div className="yard-offer-copy">
      <strong>Owner-Away Test · $500</strong>
      {independent===7 ? "Consider a paid test only if a practice run reveals a gap." : "Have a teammate who can practice? We’ll test one task with them, write a one-page guide and two scripts, then retest it with a scorecard."}
      {blocked===7 && " Working solo? Choose a backup before paying."}
      <a href={home?"/business-transition#test-details":"#callback"}>{home?"See what the $500 test covers":"Request a free call about the test"} <ArrowRight size={17}/></a>
    </div>
  </div>;
}

export function OwnerYard({home=false}:{home?:boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{id:number; x:number; start:number} | null>(null);
  const [angle,setAngle] = useState(0);
  const [values,setValues] = useState<number[]>([]);
  const [step,setStep] = useState(0);
  const done = step === tasks.length;
  const choice = done ? Math.min(...values) : values[step] ?? null;
  const prompt = useRef<HTMLDivElement>(null);
  const moving = useRef(false);
  function go(next:number) {
    moving.current = true;
    setStep(next);
  }
  useEffect(()=>{
    if (!moving.current) return;
    moving.current = false;
    prompt.current?.focus({preventScroll:true});
    prompt.current?.scrollIntoView?.({block:step===tasks.length?"start":"nearest"});
  },[step]);
  const [available,setAvailable] = useState(true);
  const clamp = (n:number) => Math.max(-1, Math.min(1,n));

  useEffect(()=>{
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) { setAvailable(false); return; }
    ctx.setTransform(2,0,0,2,0,0);
    drawYard(ctx, .62 + angle * .51, .49, choice);
  },[angle,choice]);

  return <aside className="yard" aria-label="Free Owner Independence Score" id="owner-demo">
    <Spotlight />
    <div className="yard-title">Free Owner Independence Score</div>
    <div className="yard-intro">If you took a week off, what would still get done? Answer 7 questions. No email needed.</div>
    {available && <>
      <div className="yard-cap">
        <button type="button" aria-label="Rotate left" disabled={angle<=-1} onClick={()=>setAngle(v=>clamp(v-.5))}>←</button>
        <span><MoveHorizontal size={18}/> Drag to turn the shop</span>
        <button type="button" aria-label="Rotate right" disabled={angle>=1} onClick={()=>setAngle(v=>clamp(v+.5))}>→</button>
      </div>
      <canvas ref={canvas} width="1280" height="912" aria-hidden="true"
        onPointerDown={e=>{
          if (!e.isPrimary || e.button!==0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current={id:e.pointerId,x:e.clientX,start:angle};
        }}
        onPointerMove={e=>{
          const d=drag.current;
          if (d?.id===e.pointerId) setAngle(clamp(d.start+(e.clientX-d.x)*3/e.currentTarget.clientWidth));
        }}
        onLostPointerCapture={()=>{drag.current=null}}
        onPointerCancel={()=>{drag.current=null}}
      />
    </>}
    <div className="yard-panel">
      <div className="yard-cap"><span>{done?"Your Owner Independence Score":"Question "+(step+1)+" of 7"}</span>
        <button type="button" disabled={!values.length && angle===0} onClick={()=>{setValues([]);setAngle(0);go(0)}}><RotateCcw size={16}/> Reset</button>
      </div>
      <div className="yard-track" aria-hidden="true">
        {tasks.map(([name],i)=><span key={name} data-value={values[i]} data-current={i===step}/>)}
      </div>
      <div tabIndex={-1} ref={prompt} className="yard-prompt" aria-live="polite">
        {done ? <Score values={values} home={home}/> :
          <p id="quote-question"><span className="coai-sr-only">Question {step+1} of 7. </span>{tasks[step][1]}</p>}
      </div>
      {!done && <div className="yard-options" role="group" aria-labelledby="quote-question">
        {answers.map((label,i)=><button key={label} type="button" aria-pressed={choice===i} onClick={()=>{
          const next=values.slice();
          next[step]=i;
          setValues(next);
        }}>{label}</button>)}
      </div>}
      <div className="yard-nav">
        <button type="button" disabled={step===0} onClick={()=>go(step-1)}>{done?"Edit answers":"Back"}</button>
        {!done && <button type="button" disabled={choice===null} onClick={()=>go(step+1)}>{step===6?"See my score":"Next question"} <ArrowRight size={16}/></button>}
      </div>
    </div>
  </aside>;
}
