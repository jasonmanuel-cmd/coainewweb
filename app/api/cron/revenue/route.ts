import {timingSafeEqual} from 'node:crypto';
import {privateJson,crmError} from '@/lib/crm/response';
import {stats,synchronize} from '@/lib/crm/revenue-store';
export const maxDuration=60;
export const dynamic='force-dynamic';
export async function GET(r:Request){
 const a=Buffer.from(r.headers.get('authorization')||''),b=Buffer.from('Bearer '+process.env.CRON_SECRET);
 if(!process.env.CRON_SECRET||a.length!==b.length||!timingSafeEqual(a,b))return privateJson({error:'Forbidden'},403);
 try{return privateJson(stats((await synchronize()).board))}catch(e){return crmError(e)}
}
