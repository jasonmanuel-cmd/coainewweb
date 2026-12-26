export type Evidence={title:string,url:string,date:string};
export type Seed={company:string,email:string,subject:string,phone:string,source:string,body:string};
export type Opportunity={
 id:string, company:string,email?:string,phone?:string,signals:Evidence[],original?:number,
 mail?:string,event?:string,due?:string,block?:boolean,callback?:string,conflict?:boolean,
 decision?:'Done'|'Hold',handled?:string,protected?:boolean
};
export type Board={rows:Opportunity[],at:string,agenda:string,gmail:string,intake:string};
export const pacific=(time:number)=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(time);
export function nextReview(time:number){
 const d=new Date(pacific(time)+'T12:00:00Z');
 for(let left=3;left;){
  d.setUTCDate(d.getUTCDate()+1);
  if(d.getUTCDay()%6&&!['01-01','07-04','12-25'].includes(d.toISOString().slice(5,10)))left--;
 }
 return d.toISOString().slice(0,10);
}
export function key(name:string){
 return name.toLowerCase().split(/\bd\.?b\.?a\.?\s+/).pop()!.replace(/[^a-z0-9]/g,'').replace(/(incorporated|corporation|llc|inc|corp)$/,'');
}
const phone=(s='')=>s.replace(/\D/g,'').slice(-10);
export function merge(rows:Opportunity[],item:Opportunity){
 const found=rows.filter(r=>r.id===item.id||
  (r.email&&r.email.toLowerCase()===item.email?.toLowerCase())||
  (key(item.company).length>=5&&key(r.company)===key(item.company))||
  (phone(r.phone).length===10&&phone(r.phone)===phone(item.phone)));
 if(!found.length){rows.push(item);return item}
 const r=found[0];
 if(found.length>1||r.email&&item.email&&r.email.toLowerCase()!==item.email.toLowerCase()||
    (phone(r.phone)&&phone(item.phone)&&phone(r.phone)!==phone(item.phone))){
   for(const match of found)match.conflict=true;
   if(!found.some(m=>m.id===item.id))rows.push({...item,conflict:true});
   return r;
 }
 r.email ||= item.email;
 r.phone ||= item.phone;
 if(item.callback&&(!r.callback||item.callback>r.callback))r.callback=item.callback;
 for(const e of item.signals)if(!r.signals.some(x=>x.url===e.url))r.signals.push(e);
 r.signals.sort((a,b)=>b.date.localeCompare(a.date));
 return r;
}
export const base='https://cities-index.com/bakersfield/';
export function parseAgenda(html:string,date:string){
 const items:Opportunity[]=[];
 for(const m of html.matchAll(/<a href="(attachment-[\w-]+\.html)">([^<]{1,400})<\/a>/gi)){
  const title=m[2].replace(/&amp;/g,'&').replace(/\.pdf$/i,'').trim();
  if(!/change order|approve[d]? contract|amendment|award.*bid/i.test(title))continue;
  const name=title.split(/\s(?:with|contract to|awarded to)\s+/i)[1]?.split(/\s+in an?\b|,\s*(?:Bakersfield|CA|California)|\s+\(|\s+for\s+/i)[0]
    .split(/\bdba\s+/i).pop()?.replace(/[,.\s]+$/,'').trim();
  if(!name||!/(electric|construction|paving|asphalt|builders?|mechanical|plumbing|roofing|engineering|landscap|contracting|concrete|irrigation|pipeline|excavat|grading|fenc|masonry|striping|drilling|painting)/i.test(name))continue;
  merge(items,{id:'city-'+key(name),company:name,signals:[{title,date,url:base+date+'-city-council/'+m[1]}]});
 }
 return items;
}
export function reply(text:string){
 const s=text.split(/On .{0,120} wrote:|-----Original Message-----/i)[0];
 if(/\b(unsubscribe|remove me|stop|do not contact|don.t (?:email|contact)|opt out|take me off)\b/i.test(s))return 'Opt-out';
 if(/out of (?:the )?office|automatic reply|auto.reply/i.test(s))return 'Auto reply';
 if(/not interested|no thanks|no thank you|no longer/i.test(s))return 'Declined';
 if(/interested|call me|send (?:me|it)|pricing|how much|let.s talk/i.test(s))return 'Possible interest';
 return 'Review reply';
}
export const marker=(r:Opportunity)=>[r.callback,r.event,r.signals[0]?.date].join('|');
export function lane(r:Opportunity,b:Board,now:number){
 if(r.protected&&now<Date.parse('2026-12-28T20:00:00Z'))return 'Monday lock';
 if(r.block||r.decision==='Hold'||r.conflict)return 'Hold';
 if(r.decision==='Done'&&r.handled===marker(r))return 'Done';
 if(r.callback)return 'Callback';
 if(r.mail==='Sent'&&r.due&&r.due<=pacific(now)&&b.gmail==='Checked'&&now-Date.parse(b.at)<6*3600000)return 'Follow-up';
 if(r.mail&&!['Draft','Sent','Unverified'].includes(r.mail))return 'Replies';
 return r.original!==undefined?'Campaign':'Research';
}
