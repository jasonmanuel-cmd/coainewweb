import {createHash} from 'node:crypto';
import {sql} from './neon-store';
import {campaign} from './pilot-sync';
import {base,merge,parseAgenda,type Board,type Seed,marker,lane} from './revenue';
import {PublicError} from '@/lib/public-error';
async function page(path:string){
 const res=await fetch(base+path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(7500)});
 if(!res.ok)throw Error();
 const html=await res.text();
 if(html.length>2000000)throw Error();
 return html;
}
export async function city(){
 const dates=[...new Set(Array.from((await page('')).matchAll(/href="(\d{4}-\d\d-\d\d)-city-council\/index.html"/g),m=>m[1]))].sort().reverse().slice(0,4);
 if(!dates.length)throw Error();
 const results=await Promise.allSettled(dates.map(async date=>parseAgenda(await page(date+'-city-council/index.html'),date)));
 return {items:results.flatMap(x=>x.status==='fulfilled'?x.value:[]),date:dates[0],partial:results.some(r=>r.status==='rejected')};
}
export async function initialize(){
 const db=sql();
 await db`create table if not exists coai_hq.revenue_pipeline(id int primary key check(id=1),version int not null default 0,board jsonb)`;
 await db`revoke all on coai_hq.revenue_pipeline from public`;
 return !!(await db`insert into coai_hq.revenue_pipeline(id) values(1) on conflict do nothing returning id`).length;
}
export async function snapshot(){
 const [row]=await sql()`select version,board from coai_hq.revenue_pipeline where id=1`;
 return {version:row.version as number,board:row.board as Board|null};
}
async function save(version:number,board:Board){
 const rows=await sql()`update coai_hq.revenue_pipeline set board=${JSON.stringify(board)}::jsonb,version=version+1 where id=1 and version=${version} returning version`;
 if(!rows.length)throw new PublicError('Queue changed. Reload to see the latest version.',409);
 return {board,version:version+1};
}
export async function decide(id:string,decision:string,version:number){
 const current=await snapshot();
 const board=current.board;
 const r=board?.rows.find(x=>x.id===id);
 if(!board||!r||current.version!==version||lane(r,board,Date.now())==='Monday lock')throw new PublicError('Locked or changed. Refresh HQ.',409);
 if(decision==='Done'||decision==='Hold')r.decision=decision;
 else if(decision==='Reopen')delete r.decision;
 else throw new PublicError('Unknown action',400);
 r.handled=marker(r);
 return save(version,board);
}
export async function synchronize(){
 const db=sql();
 const {board:old,version}=await snapshot();
 const [data]=await db`select batch,(select manifest->>'account' from coai_hq.pilot_desk where id=1) as account from coai_hq.revenue_batch where id=1`;
 if(createHash('sha256').update(data.batch).digest('hex')!=='fee24d3adf651e1ac4f988083689c04e6408c3329e1574202db50f1e039d0a57')throw Error();
 const seeds:Seed[]=JSON.parse(data.batch);
 const board:Board={rows:old?.rows||[],gmail:'Disconnected',agenda:'Unavailable',at:new Date().toISOString(),intake:'Unavailable'};
 const [agenda,mail,intake]=await Promise.allSettled([city(),data.account?campaign(seeds,data.account):Promise.resolve(null),
  db`select id,business_name,email,phone,created_at from coai_hq.leads where (details->>'service'='Contractor Revenue Review' or business_name ilike 'Contractor Revenue Review callback%') and stage not in ('won','lost','archived') order by created_at asc limit 500`]);
 if(mail.status==='rejected')board.gmail='Check failed';
 else if(mail.value)board.gmail='Checked';
 seeds.forEach((s,i)=>{
  const r=merge(board.rows,{id:'batch-'+i,company:s.company,email:s.email,phone:s.phone,original:i,protected:i<3,signals:[{title:'Original project source',date:'',url:s.source}]});
  if(mail.status==='fulfilled'&&mail.value){
   const status=mail.value[i],block=!!(r.block||status.block);
   Object.assign(r,{due:undefined,event:undefined},status,{block});
   if(block)r.mail='Opt-out';
  }
 });
 if(agenda.status==='fulfilled'){
  const {items,date,partial}=agenda.value;
  board.agenda=(partial?'Partial':items.length?'Checked':'No matches, verify feed')+' · '+date;
  for(const item of items)merge(board.rows,item);
 }
 if(intake.status==='fulfilled'){
  board.intake=intake.value.length===500?'Check volume':'Checked';
  board.rows=board.rows.filter(r=>!r.id.startsWith('in-')||r.signals.length||intake.value.some(x=>'in-'+x.id===r.id));
  for(const r of board.rows)delete r.callback;
  for(const x of intake.value)merge(board.rows,{id:'in-'+x.id,company:/^Contractor Revenue Review callback/i.test(x.business_name)?'Callback #'+x.id:x.business_name||'Request #'+x.id,email:x.email,phone:x.phone,signals:[],callback:new Date(x.created_at).toISOString()});
 }
 return save(version,board);
}
export function stats(b:Board){
 return {schedulerConfigured:!!process.env.CRON_SECRET,opportunities:b.rows.length,agenda:b.agenda,gmail:b.gmail,intake:b.intake};
}
