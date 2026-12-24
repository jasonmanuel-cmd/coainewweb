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

const answers = [
  ["Only me", "The quote waits for you.", "Name a backup. Give them the estimate, the last message and a follow-up date. Keep price changes with you."],
  ["With my help", "Set an approval limit.", "Write down what your teammate can offer and when to ask you about a discount or a new start date."],
  ["My team can", "Try one exception.", "Pretend the customer wants 10% off and a Monday start. Can your team log both requests without promising either?"]
];

export function OwnerYard({home=false}:{home?:boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{id:number; x:number; start:number} | null>(null);
  const [angle,setAngle] = useState(0);
  const [choice,setChoice] = useState<number|null>(null);
  const [available,setAvailable] = useState(true);
  const clamp = (n:number) => Math.max(-1, Math.min(1,n));

  useEffect(()=>{
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) { setAvailable(false); return; }
    ctx.setTransform(2,0,0,2,0,0);
    drawYard(ctx, .62 + angle * .51, .49, choice);
  },[angle,choice]);

  return <aside className="yard" aria-label="Owner-Away Test preview" id="owner-demo">
    <Spotlight />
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
      <div className="yard-cap"><span>Owner-Away Test</span>
        <button type="button" disabled={choice===null && angle===0} onClick={()=>{setChoice(null);setAngle(0)}}><RotateCcw size={16}/> Reset</button>
      </div>
      <p id="quote-question">You sent an estimate three days ago. Who can follow up while you’re out?</p>
      <div className="yard-options" role="group" aria-labelledby="quote-question">
        {answers.map(([label],i)=><button key={label} type="button" aria-pressed={choice===i} onClick={()=>setChoice(i)}>{label}</button>)}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {choice!==null && <div className="yard-tip">
          <strong>{answers[choice][1]}</strong>{answers[choice][2]}
          <a href={home?"/business-transition":"#callback"}>{home?"See the $500 test":"Request a free call"} <ArrowRight size={16}/></a>
        </div>}
      </div>
    </div>
  </aside>;
}
