import {grant,exchange} from './pilot-auth';
// Provider access is read-only. Never retain inbox content or unrelated transactions.
export type Lead = {id:number;email:string;subject:string;plan:string;order?:string};
type Mail = Record<string,'Sent'|'Replied'|'Review'|'Draft'>;
type Payments = Record<string,string>;
type Message = {id:string;labelIds:string[];payload:{headers:{name:string;value:string}[]}};
const gmail = 'https://gmail.googleapis.com/gmail/v1/users/me';
const get = async (url:string,token:string) => {
  const res=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(9000),headers:{Authorization:'Bearer '+token}});
  if(!res.ok) throw Error(res.status===429?'Rate limited':res.status===401?'Reconnect':'Provider unavailable');
  return res.json();
};
function address(m:Message,key:string){
  const h=m.payload.headers.find(x=>x.name.toLowerCase()===key)?.value||'';
  return (h.match(/<([^<>]+)>/)?.[1]||h).trim().toLowerCase();
}
export function classify(messages:Message[],lead:Lead,account:string){
  const match=messages.findIndex(m=>m.labelIds.includes('SENT')&&address(m,'to')===lead.email.toLowerCase()&&address(m,'from')===account&&m.payload.headers.some(h=>h.name.toLowerCase()==='subject'&&h.value===lead.subject));
  if(match<0)return;
  const incoming=messages.slice(match+1).filter(m=>!m.labelIds.some(v=>['DRAFT','SENT','TRASH','SPAM'].includes(v)));
  return incoming.some(m=>address(m,'from')===lead.email.toLowerCase())?'Replied':incoming.length?'Review':'Sent';
}
async function reader(account:string,stats?:{renewed?:string}){
  const g=await grant('gmail');
  const client_id=g?.id||process.env.GMAIL_CLIENT_ID,client_secret=g?.secret||process.env.GMAIL_CLIENT_SECRET,refresh_token=g?.refresh||process.env.GMAIL_REFRESH_TOKEN;
  if(!client_id||!client_secret||!refresh_token)return null;
  const res=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({client_id,client_secret,refresh_token,grant_type:'refresh_token'}),signal:AbortSignal.timeout(8000)});
  if(!res.ok)throw Error('Reconnect');
  const token=(await res.json()).access_token;
  if((await get(gmail+'/profile',token)).emailAddress.toLowerCase()!==account)throw Error('Mailbox mismatch');
  if(stats)stats.renewed=new Date().toISOString();
  return (path:string)=>get(gmail+path,token);
}
export async function mailbox(leads:Lead[],account:string,includeDrafts=false,stats?:{renewed?:string}){
  const read=await reader(account,stats);
  if(!read)return null;
  const result:Mail={};
  const q=(includeDrafts?'':'in:sent ')+'after:2026/12/25 {'+leads.map(l=>'to:'+l.email).join(' ')+'}';
  const list=await read('/threads?maxResults=100&q='+encodeURIComponent(q));
  if(list.nextPageToken)throw Error('Review volume');
  const threads:{id:string}[]=list.threads||[];
  for(let i=0;i<threads.length;i+=4)await Promise.all(threads.slice(i,i+4).map(async t=>{
    const thread=await read('/threads/'+encodeURIComponent(t.id)+'?format=metadata&metadataHeaders=To&metadataHeaders=From&metadataHeaders=Subject');
    for(const l of leads){
      const status=classify(thread.messages,l,account);
      if(includeDrafts&&!result[l.id]&&thread.messages.some((m:Message)=>
        m.labelIds.includes('DRAFT')&&!m.labelIds.includes('TRASH')&&address(m,'to')===l.email.toLowerCase()&&
        m.payload.headers.some(h=>h.name.toLowerCase()==='subject'&&h.value===l.subject)))result[l.id]='Draft';
      if(status&&(!result[l.id]||result[l.id]==='Draft'||status==='Replied'||(status==='Review'&&result[l.id]==='Sent')))result[l.id]=status;
    }
  }));
  return result;
}
type Payment={id:string;order_id?:string;status:string;amount_money?:{amount:number;currency:string};refunded_money?:{amount:number}};
export function reconcile(leads:Lead[],payments:Payment[]){
  const result:Payments={};
  for(const l of leads){
    if(!l.order||leads.filter(x=>x.order===l.order).length!==1)continue;
    const rows=payments.filter(p=>p.order_id===l.order&&p.status==='COMPLETED');
    const p=rows[0];
    if(rows.length===1&&p.amount_money?.currency==='USD'&&p.amount_money.amount===(l.plan==='Property'?14900:24900)&&!p.refunded_money?.amount)result[l.id]=p.id;
  }
  return result;
}
export async function square(leads:Lead[],stats?:{renewed?:string;review?:number[]}){
  const c=await grant('square');
  let token=c?.access;
  if(!c)token=process.env.SQUARE_ACCESS_TOKEN;
  else if(!token||!c.renew||c.renew<=Date.now()){
    token=await exchange(c);
    if(stats)stats.renewed=new Date().toISOString();
  }
  if(!token)return null;
  let cursor='',count=0;
  const rows:Payment[]=[];
  do{
    const url=new URL('https://connect.squareup.com/v2/payments');
    url.searchParams.set('begin_time','2026-12-25T00:00:00Z');
    if(cursor)url.searchParams.set('cursor',cursor);
    const data=await get(url.href,token);
    rows.push(...(data.payments||[]));cursor=data.cursor;
    if(++count>20)throw Error('Review volume');
  }while(cursor);
  const matched=reconcile(leads,rows);
  if(stats)stats.review=leads.filter(l=>l.order&&!matched[l.id]&&rows.some(p=>p.order_id===l.order)).map(l=>l.id);
  return matched;
}

import {type Seed,type Opportunity,nextReview,reply} from './revenue';
type Envelope=Message&{internalDate:string,snippet?:string};
export function inspect(messages:Envelope[],seed:Seed,account:string):Partial<Opportunity>{
 const ordered=messages.filter(x=>!x.labelIds.some(l=>['TRASH','SPAM'].includes(l))).sort((a,b)=>+a.internalDate-+b.internalDate);
 const targets=ordered.filter(x=>address(x,'to')===seed.email.toLowerCase()&&x.payload.headers.some(h=>h.name.toLowerCase()==='subject'&&h.value===seed.subject));
 const sent=targets.filter(x=>x.labelIds.includes('SENT')&&address(x,'from')===account);
 const draft=targets.some(x=>x.labelIds.includes('DRAFT'));
 if(!sent.length)return {mail:draft?'Draft':'Unverified'};
 const incoming=ordered.filter(x=>+x.internalDate>+sent[0].internalDate&&!x.labelIds.some(v=>['DRAFT','SENT'].includes(v)));
 const latest=incoming.at(-1);
 const label=(m:Envelope)=>address(m,'from')===seed.email.toLowerCase()?reply(m.snippet||''):
   /mailer-daemon|postmaster/.test(address(m,'from'))?'Bounce':'Review sender';
 const block=incoming.some(x=>label(x)==='Opt-out');
 if(latest)return {mail:block?'Opt-out':label(latest),event:latest.id,block};
 if(sent.length!==1||draft||ordered.some(x=>x.labelIds.includes('SENT')&&x.id!==sent[0].id))return {mail:'Verify thread',event:sent[0].id};
 return {mail:'Sent',event:sent[0].id,due:nextReview(+sent[0].internalDate)};
}
export async function campaign(seeds:Seed[],account:string){
 const read=await reader(account);
 if(!read)return null;
 const q='in:anywhere after:2026/12/25 {'+seeds.flatMap(x=>['to:'+x.email,'from:'+x.email]).join(' ')+'}';
 const list=await read('/threads?maxResults=40&q='+encodeURIComponent(q));
 if(list.nextPageToken)throw Error('Check volume');
 const groups:Envelope[][]=[];
 const threads:{id:string}[]=list.threads||[];
 for(let i=0;i<threads.length;i+=5)await Promise.all(threads.slice(i,i+5).map(async t=>{
   const data=await read('/threads/'+encodeURIComponent(t.id)+'?format=metadata&metadataHeaders=To&metadataHeaders=From&metadataHeaders=Subject&fields=messages(id,labelIds,internalDate,snippet,payload/headers)');
   // Some metadata responses omit snippets. Request just that field for inbound replies.
   for(const m of data.messages as Envelope[]){
    if(!m.snippet&&m.labelIds.includes('INBOX')&&seeds.some(s=>s.email.toLowerCase()===address(m,'from'))){
      m.snippet=(await read('/messages/'+encodeURIComponent(m.id)+'?format=full&fields=snippet')).snippet;
    }
   }
   groups.push(data.messages);
 }));
 return seeds.map(seed=>inspect(groups.filter(group=>group.some(x=>address(x,'from')===seed.email.toLowerCase()||address(x,'to')===seed.email.toLowerCase()||
  /mailer-daemon|postmaster/.test(address(x,'from'))&&x.payload.headers.some(h=>h.value.includes(seed.subject)))).flat(),seed,account));
}
