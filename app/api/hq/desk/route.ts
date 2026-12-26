import {createHash,timingSafeEqual} from 'node:crypto';
import {requireHqOwner} from '@/lib/crm/auth';
import {privateJson,crmError} from '@/lib/crm/response';
import {sql} from '@/lib/crm/neon-store';
import {mailbox,square,type Lead} from '@/lib/crm/pilot-sync';

export const maxDuration=60;
// The public repository contains no client lists, documents or checkout links.
// Only the exact, preapproved owner bundle can be installed. Installation is insert-only.
const digest='54661a2bbcb3e5720229b133dc0467fcd06d8478edf9756fcbf304e87d0a5b7a';
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
const deny=()=>privateJson({error:'Forbidden'},403);
function cron(r:Request){
  if(!process.env.CRON_SECRET)return false;
  const a=Buffer.from(r.headers.get('authorization')||''),b=Buffer.from('Bearer '+process.env.CRON_SECRET);
  return a.length===b.length&&timingSafeEqual(a,b);
}
async function refresh(){
  const db=sql();
  const [row]=await db`select manifest, state from coai_hq.pilot_desk where id=1`;
  if(!row)return privateJson({error:'Setup incomplete'},503);
  const leads:Lead[]=row.manifest.leads.map((l:Lead)=>({...l,order:l.order||row.state?.[l.id]?.order||undefined}));
  async function check(fn:()=>Promise<unknown>){
    try{const data=await fn();return {status:data?'Checked':'Not connected',at:new Date().toISOString(),data}}catch{return {status:'Check failed',at:new Date().toISOString(),data:null}}
  }
  const [gmail,payments]=await Promise.all([check(()=>mailbox(leads,row.manifest.account)),check(()=>square(leads))]);
  await db`update coai_hq.pilot_desk set feeds=${JSON.stringify({gmail,payments})}::jsonb where id=1`;
  return privateJson({gmail:gmail.status,square:payments.status});
}
export async function GET(r:Request){
  try{
    const action=new URL(r.url).searchParams.get('action');
    if(action==='cron')return cron(r)?await refresh():deny();
    await requireHqOwner();
    const db=sql();
    if(action==='state'){
      const [row]=await db`select state,version,feeds from coai_hq.pilot_desk where id=1`;
      return row?privateJson(row):privateJson({error:'Setup incomplete'},503);
    }
    const [row]=await db`select bundle from coai_hq.pilot_desk where id=1`;
    if(!row||hash(row.bundle)!==digest)return privateJson({error:'Setup incomplete'},503);
    return new Response(JSON.parse(row.bundle).html.replace('<button onclick="backup()">','<a href="/api/hq/connect" style="color:white">Connect accounts</a><button onclick="backup()">'),{headers:{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'self'; frame-src 'self' about:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'"}});
  }catch(e){return crmError(e)}
}
export async function POST(r:Request){
  try{
    const url=new URL(r.url),action=url.searchParams.get('action');
    if(action==='install'){
      if(r.headers.get('x-bundle-sha256')!==digest||Number(r.headers.get('content-length'))>2500000)return deny();
      const bundle=await r.text();
      if(hash(bundle)!==digest)return deny();
      const db=sql(),manifest=JSON.parse(bundle).manifest;
      await db`create table if not exists coai_hq.pilot_desk(id integer primary key check(id=1),bundle text not null,manifest jsonb not null,state jsonb not null default '{}',version integer not null default 0,feeds jsonb not null default '{}')`;
      await db`revoke all on coai_hq.pilot_desk from public`;
      await db`insert into coai_hq.pilot_desk(id,bundle,manifest) values (1,${bundle},${JSON.stringify(manifest)}::jsonb) on conflict(id) do nothing`;
      const [row]=await db`select bundle from coai_hq.pilot_desk where id=1`;
      return privateJson({installed:hash(row.bundle)===digest,count:manifest.leads.length});
    }
    await requireHqOwner();
    if(r.headers.get('origin')!==url.origin||r.headers.get('content-type')!=='application/json')return deny();
    if(action==='refresh')return await refresh();
    const body=await r.text();
    if(body.length>1500000)return deny();
    const {state,version}=JSON.parse(body);
    if(!Number.isSafeInteger(version)||!state||typeof state!=='object'||Array.isArray(state)||Object.keys(state).length!==30||Object.keys(state).some(id=>!/^\d{1,2}$/.test(id)))return deny();
    const [row]=await sql()`update coai_hq.pilot_desk set state=${JSON.stringify(state)}::jsonb,version=version+1 where id=1 and version=${version} returning version`;
    return row?privateJson(row):privateJson({error:'Changed in another tab. Back up and reload.'},409);
  }catch(e){return crmError(e)}
}
