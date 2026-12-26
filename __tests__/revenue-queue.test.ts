import {expect,it} from 'vitest';
import {parseAgenda,merge,lane,reply,nextReview,type Board,type Opportunity} from '@/lib/crm/revenue';
import {inspect} from '@/lib/crm/pilot-sync';
import {GET} from '@/app/api/cron/revenue/route';
const seed={company:'Test Electric',email:'x@example.org',subject:'Project',phone:'',source:'',body:''};
const account='owner@example.org';
function message(id:string,label:string,snippet=''){
 const incoming=label==='INBOX';
 const headers=[{name:'To',value:incoming?account:seed.email},{name:'From',value:incoming?seed.email:account},{name:'Subject',value:seed.subject}];
 return {id,labelIds:[label],internalDate:id,payload:{headers},snippet};
}
it('retains separate evidence for a DBA without manufacturing companies',()=>{
 const rows:Opportunity[]=[{id:'test',company:seed.company,signals:[]}];
 const html='<a href="attachment-bid-1.html">Accept bid and approve contract to A, Incorporated, dba Test Electric, Bakersfield, CA, in an amount.pdf</a><a href="attachment-c-2.html">Change Order with Test Electric LLC.pdf</a><a href="attachment-c-3.html">Change Order No. 3.pdf</a>';
 for(let i=0;i<2;i++)for(const r of parseAgenda(html,'2026-12-16'))merge(rows,r);
 expect(rows).toHaveLength(1);
 expect(rows[0].signals).toHaveLength(2);
});
it('holds conflicting identities',()=>{
 const rows:Opportunity[]=[{...seed,id:'1',signals:[]}];
 merge(rows,{...seed,id:'2',email:'different@example.org',signals:[]});
 expect(rows.every(x=>x.conflict)).toBe(true);
});
it('never interprets an unsent draft or a prior reply as a sent pitch',()=>{
 expect(inspect([message('1','DRAFT'),message('2','INBOX')],seed,account)).toEqual({mail:'Draft'});
});
it('keeps opt-outs across later replies',()=>{
 expect(inspect([message('1','SENT'),message('2','INBOX','stop'),message('3','INBOX','call me')],seed,account).block).toBe(true);
 expect(reply('not interested')).toBe('Declined');
 expect(reply('How much?')).toBe('Possible interest');
 expect(reply('Automatic reply')).toBe('Auto reply');
});
it('locks the first group and fails closed on stale data',()=>{
 const r={id:'x',company:'x',signals:[],protected:true,original:0,mail:'Sent',due:'2026-12-28'};
 const b:Board={rows:[r],gmail:'Checked',agenda:'',intake:'',at:'2026-12-28T19:59:00Z'};
 expect(lane(r,b,Date.parse(b.at))).toBe('Monday lock');
 expect(lane(r,b,Date.parse('2026-12-28T20:01:00Z'))).toBe('Follow-up');
 expect(lane(r,b,Date.parse('2026-12-29T20:01:00Z'))).toBe('Campaign');
 expect(nextReview(Date.parse('2026-12-28T16:00:00Z'))).toBe('2026-12-31');
});
it('rejects anonymous cron requests',async()=>{
 expect((await GET(new Request('https://example.org/api/cron/revenue'))).status).toBe(403);
});
