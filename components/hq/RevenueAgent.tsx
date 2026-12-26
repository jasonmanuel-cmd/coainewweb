"use client";
import {useState} from "react";
type Item={company:string;email:string;subject:string;body:string;source:string;phone:string};
const search=(q:string)=>"https://mail.google.com/mail/u/0/#search/"+encodeURIComponent(q);
const url="/api/hq/revenue";
export function RevenueAgent(){
 const [rows,setRows]=useState<Item[]>([]);
 const [status,setStatus]=useState<Record<string,string>|null>(null);
 const [note,setNote]=useState("");
 const [busy,setBusy]=useState(false);
 async function refresh(){
   setBusy(true);setStatus(null);setNote("Loading private queue…");
   try{
     const r=await fetch(url,{cache:"no-store"});
     if(!r.ok){setRows([]);setNote("Queue unavailable. Check your HQ sign-in.");return}
     setRows((await r.json()).items);setNote("Checking Gmail…");
     const s=await fetch(url+"?live=1",{cache:"no-store",signal:AbortSignal.timeout(45000)});
     if(!s.ok)throw Error();
     const live=(await s.json()).status;
     setStatus(live);setNote(live?"Gmail checked "+new Date().toLocaleTimeString():"Gmail not connected. Verify drafts directly in Gmail.");
   }catch{setNote("Live check unavailable. Verify in Gmail before acting.")}
   finally{setBusy(false)}
 }
 return <section id="revenue" className="hq-prospects" data-clarity-mask="True">
   <div className="hq-eyebrow">Contractor revenue review · $295 · Review only</div>
   <h2>Revenue Agent</h2>
   <p>Daily, Pacific time · 5:30 am awards · 6 am changes · 6:30 am qualification · 7 am drafts · 8 am briefing · noon replies · 4 pm payments · 6 pm recap</p>
   <p>Scheduled research and Square checks report in ChatGPT. The first ten original pitches are below. Gmail is the source for current edits and new drafts. No automatic sending.</p>
   <button type="button" className="hq-primary" disabled={busy} onClick={refresh}>{busy?"Checking…":rows.length?"Refresh status":"Review first 10"}</button>
   <p><a style={{color:"#7af6a8"}} target="_blank" rel="noreferrer" href={search('in:drafts "contractor-revenue-review"')}>All review drafts in Gmail ↗</a> · <a style={{color:"#7af6a8"}} href="/contractor-revenue-review" target="_blank" rel="noreferrer">Offer and sample ↗</a></p>
   <p role="status">{note}</p>
   <div className="hq-prospect-list">{rows.map((x,i)=><details className="hq-prospect" key={x.email}>
    <summary style={{cursor:"pointer"}}><span className="hq-stage">{status?(status[i]||"Check Gmail"):"Original"} · </span><strong>{i+1}. {x.company}</strong> — {x.subject}</summary>
    <p style={{overflowWrap:"anywhere"}}>{x.email} · <a href={x.phone}>Office phone</a> · <a href={x.source} target="_blank" rel="noreferrer">Project source ↗</a></p>
    <p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{x.body}</p>
    <a target="_blank" rel="noreferrer" href={search('to:'+x.email+' subject:"'+x.subject+'"')}>Review in Gmail ↗</a>
   </details>)}</div>
 </section>
}
