import { describe,expect,it } from 'vitest';
import { classify,reconcile } from '../lib/crm/pilot-sync';
const lead={id:1,email:'example@example.org',subject:'Example',plan:'Property',order:'order1'};
const sender='office@example.org';
function msg(from:string,to:string,subject:string,label:string){
 return {id:'m',labelIds:[label],payload:{headers:[{name:'From',value:from},{name:'To',value:to},{name:'Subject',value:subject}]}};
}
describe('pilot reconciliation',()=>{
 it('requires a sent message on the exact campaign thread',()=>{
  const sent=msg(sender,lead.email,lead.subject,'SENT');
  expect(classify([msg(sender,lead.email,'Other','SENT')],lead,sender)).toBeUndefined();
  expect(classify([msg(sender,lead.email,lead.subject,'DRAFT')],lead,sender)).toBeUndefined();
  expect(classify([sent],lead,sender)).toBe('Sent');
  expect(classify([sent,msg(lead.email,sender,'Re: Example','INBOX')],lead,sender)).toBe('Replied');
  expect(classify([sent,msg('other@example.org',sender,'Re: Example','INBOX')],lead,sender)).toBe('Review');
 });
 it('only accepts unique completed full USD payments on assigned orders',()=>{
  const payment={id:'receipt',order_id:'order1',amount_money:{currency:'USD',amount:14900},status:'COMPLETED'};
  expect(reconcile([lead],[payment])).toEqual({1:'receipt'});
  for(const diff of [{order_id:'another'},{status:'PENDING'},{refunded_money:{amount:1}},{amount_money:{amount:500,currency:'USD'}},{amount_money:{amount:14900,currency:'CAD'}}]){
    expect(reconcile([lead],[{...payment,...diff}])).toEqual({});
  }
  expect(reconcile([lead],[payment,payment])).toEqual({});
  expect(reconcile([lead,{...lead,id:2}],[payment])).toEqual({});
 });
});
