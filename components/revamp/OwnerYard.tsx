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
  ["Only me", "Start with the next call.", "Name a backup. Give them the quote, last contact and a date to check in. Keep price changes with you."],
  ["Someone, with help", "Write down the approval limit.", "Give your backup a reply they can use now and a rule for when a discount or a new start date needs your approval."],
  ["My team can", "Try one exception.", "Ask for 10% off and a Monday start. If your backup records both and routes them without making a promise, pick a harder task to test."]
];

export function OwnerYard({home=false}:{home?:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const [choice,setChoice]=useState<number|null>(null);
  const answered=choice!==null;
  const ready=choice===2;
  useEffect(()=>{
    const el=canvas.current;
    if(!el)return;
    const ctx=el.getContext("2d");
    if(!ctx)return;
    let frame=0;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint=(dx=0,dy=0)=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        ctx.setTransform(2,0,0,2,0,0);
        drawYard(ctx,.55+dx*.27,.49+dy*.12,ready);
      });
    };
    const move=(e:PointerEvent)=>{
      if(reduced.matches)return;
      const r=el.getBoundingClientRect();
      paint((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);
    };
    const reset=()=>paint();
    paint();
    el.addEventListener("pointermove",move);
    el.addEventListener("pointerleave",reset);
    return ()=>{cancelAnimationFrame(frame);el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",reset)};
  },[ready]);
  return <aside className="yard" aria-label="Owner-Away Test preview" id="owner-demo">
    <Spotlight />
    <div className="yard-cap"><span>COAI / FIELD DEMO</span><span><MoveHorizontal size={15}/> 3D VIEW</span></div>
    <canvas ref={canvas} width="1280" height="912" aria-hidden="true" />
    <div className="yard-panel">
      <div className="yard-cap"><span>OWNER-AWAY TEST</span>
        <button type="button" disabled={!answered} onClick={()=>setChoice(null)}><RotateCcw size={14}/> Reset</button>
      </div>
      <div aria-live="polite">
        {choice===null ? <p>A quote went quiet three days ago. Who can follow up while you’re out?</p> :
          <><p>{answers[choice][1]}</p><div className="yard-tip">{answers[choice][2]}</div></>}
      </div>
      <div className="yard-options" role="group" aria-label="Who can follow up?">
        {answers.map(([label],i)=><button key={label} type="button" aria-pressed={choice===i} onClick={()=>setChoice(i)}>{label}</button>)}
      </div>
      {answered && <a href={home?"/business-transition":"#callback"}>{home?"See the $500 test":"Request a free fit call"} <ArrowRight size={16}/></a>}
    </div>
  </aside>;
}
