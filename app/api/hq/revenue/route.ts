import {initialize,stats,synchronize,snapshot,decide} from "@/lib/crm/revenue-store";
import { createHash } from "node:crypto";
import { requireHqOwner } from "@/lib/crm/auth";
import { sql } from "@/lib/crm/neon-store";
import { crmError, privateJson } from "@/lib/crm/response";
import { mailbox } from "@/lib/crm/pilot-sync";

export const maxDuration = 60;
const digest = "fee24d3adf651e1ac4f988083689c04e6408c3329e1574202db50f1e039d0a57";
const matches = (body:string) => createHash("sha256").update(body).digest("hex") === digest;
type Prospect = {company:string; email:string; subject:string; mid:string};

// Only the pinned, privately prepared batch may be provisioned. No arbitrary writes.
export async function POST(request:Request) {
  try {
    if(new URL(request.url).searchParams.has("queue")){
      await requireHqOwner();
      if(request.headers.get("origin")!==new URL(request.url).origin||request.headers.get("content-type")!=="application/json")return privateJson({error:"Forbidden"},403);
      const {action,id,version}=await request.json();
      return privateJson(action==="refresh"?await synchronize():await decide(id,action,version));
    }
    if(request.headers.get("x-coai-batch")!==digest || Number(request.headers.get("content-length"))>50000)
      return privateJson({error:"Forbidden"},403);
    const batch=await request.text();
    if(!matches(batch))return privateJson({error:"Forbidden"},403);
    const db=sql();
    await db`create table if not exists coai_hq.revenue_batch(id integer primary key check(id=1),batch text not null)`;
    await db`revoke all on coai_hq.revenue_batch from public`;
    await db`insert into coai_hq.revenue_batch(id,batch) values(1,${batch}) on conflict(id) do nothing`;
    const [row]=await db`select batch from coai_hq.revenue_batch where id=1`;
    if(!matches(row.batch))return privateJson({installed:false},409);
    const first=await initialize();
    const state=first?await synchronize():await snapshot();
    return privateJson({installed:true,count:JSON.parse(row.batch).length,...(state.board?stats(state.board):{})});
  }catch(e){return crmError(e)}
}

export async function GET(request:Request){
  try{
    await requireHqOwner();
    const [row]=await sql()`select batch from coai_hq.revenue_batch where id=1`;
    if(!row||!matches(row.batch))return privateJson({error:"Batch unavailable"},503);
    const items:Prospect[]=JSON.parse(row.batch);
    if(new URL(request.url).searchParams.has("queue"))return privateJson({items,...await snapshot()});
    if(new URL(request.url).searchParams.get("live")!=="1")return privateJson({items});
    const [desk]=await sql()`select manifest->>'account' as account from coai_hq.pilot_desk where id=1`;
    if(!desk?.account)return privateJson({status:null});
    const status=await mailbox(items.map((x,i)=>({id:i,email:x.email,subject:x.subject,plan:"Revenue"})),desk.account,true);
    return privateJson({status});
  }catch(e){return crmError(e)}
}
