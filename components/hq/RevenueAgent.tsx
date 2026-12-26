"use client";
import {useCallback,useEffect,useState} from "react";
import {lane,type Seed,type Board} from "@/lib/crm/revenue";
const url="/api/hq/revenue?queue=1";
const search=(q:string)=>"https://mail.google.com/mail/u/0/#search/"+encodeURIComponent(q);
const lanes=["Callback","Replies","Follow-up","Monday lock","Campaign","Research","Hold","Done"];
export function RevenueAgent(){
 const [items,setItems]=useState<Seed[]>([]);
 const [board,setBoard]=useState<Board|null>(null);
 const [version,setVersion]=useState(0);
 const [filter,setFilter]=useState("All");
 const [busy,setBusy]=useState(false);
 const [note,setNote]=useState("");
 const load=useCallback(async(action?:string,id?:string,v?:number)=>{
  setBusy(true);setNote("");
  try{
   const res=await fetch(url,{cache:"no-store",...(action?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,id,version:v})}:{})});
   if(!res.ok)throw Error();
   const data=await res.json();
   if(data.items)setItems(data.items);
   setVersion(data.version);setBoard(data.board);
   if(!data.board)setNote("Waiting for first sync. Refresh now to retry.");
  }catch{setNote("Could not confirm this update. Reload HQ and verify your sign-in.")}
  finally{setBusy(false)}
 },[]);
 useEffect(()=>{
  void load();
  const timer=setInterval(()=>{if(!document.hidden)void load()},300000);
  return ()=>clearInterval(timer);
 },[load]);
 const now=Date.now();
 const rows=board?board.rows.map(r=>({r,group:lane(r,board,now)})).sort((a,b)=>lanes.indexOf(a.group)-lanes.indexOf(b.group)):[];
 return <section id="revenue" className="hq-prospects" data-clarity-mask="True">
  <div className="hq-eyebrow">$295 Contractor Revenue Review · Owner only</div>
  <h2>Revenue Agent</h2>
  <p>HQ checks five times daily. Queue actions stay in HQ. They never send, edit or cancel email.</p>
  {board&&<><p>Last run {new Date(board.at).toLocaleString("en-US",{timeZone:"America/Los_Angeles"})} PT · Gmail {board.gmail} · Callbacks {board.intake} · Bakersfield agendas {board.agenda}</p>
   {board.gmail!=="Checked"&&<p>Mail status may be stale. <a href="/api/hq/connect">Check account connection</a></p>}</>}
  <p><a href={search('in:drafts "contractor-revenue-review"')} target="_blank" rel="noreferrer">Gmail drafts</a> · <a href="/contractor-revenue-review" target="_blank" rel="noreferrer">Offer and sample</a></p>
  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
   <button type="button" className="hq-primary" disabled={busy} onClick={()=>load("refresh")}>{busy?"Checking…":"Refresh now"}</button>
   {["All",...lanes].map(f=>{
    const count=rows.filter(x=>f==="All"||x.group===f).length;
    return count||filter===f?<button type="button" key={f} className="hq-stage" style={{cursor:"pointer",border:filter===f?"1px solid currentColor":"1px solid transparent"}} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f} · {count}</button>:null;
   })}
  </div>
  <p role="status">{note}</p>
  <div className="hq-prospect-list">{rows.filter(x=>filter==="All"||filter===x.group).map(({r,group})=>{
   const s=r.original===undefined?null:items[r.original];
   return <details key={r.id} className="hq-prospect" style={{overflowWrap:"anywhere"}}>
    <summary style={{cursor:"pointer"}}><span className="hq-stage">{group}</span> <strong>{r.company}</strong> {r.mail} {r.due&&" · Review "+r.due}</summary>
    {r.conflict&&<p>Conflicting contact details. Verify identity first.</p>}
    {r.block&&<p>Opt-out detected. Do not contact.</p>}
    {group==="Monday lock"&&<p>Reserved through noon Pacific on December 28. The separate scheduled task controls delivery.</p>}
    {r.callback&&<p>Open callback request · {new Date(r.callback).toLocaleString()}</p>}
    {group==="Follow-up"&&<p>Three working days since the send. Check Gmail and any opt-outs before deciding.</p>}
    <p>{r.email} {r.phone?.replace("tel:","")} {s&&<a target="_blank" rel="noreferrer" href={search('{from:'+s.email+' to:'+s.email+'}')}>Check Gmail</a>}</p>
    {r.signals.some(e=>e.date)&&<p>Agenda evidence only. Verify approval, contact and project status.</p>}
    {r.signals.map(e=><p key={e.url}>{e.date} <a href={e.url} target="_blank" rel="noreferrer">{e.title}</a></p>)}
    {s&&<details><summary>Original pitch · {s.subject}</summary><p style={{whiteSpace:"pre-wrap"}}>{s.body}</p></details>}
    {group!=="Monday lock"&&!r.block&&!r.conflict&&<div style={{display:"flex",gap:10,marginTop:10}}>
     {(group==="Done"||group==="Hold"?["Reopen"]:["Done","Hold"]).map(action=><button type="button" key={action} className="hq-primary" disabled={busy} onClick={()=>load(action,r.id,version)}>{action}</button>)}
    </div>}
   </details>
  })}</div>
 </section>
}
