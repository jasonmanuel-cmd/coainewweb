import {it,expect} from 'vitest';
import {sample,summary,enhance} from '../lib/crm/pilot-health';
it('preserves verified receipts when the network fails without logging sensitive errors',async()=>{
 const good=await sample(undefined,async()=>({'1':'verified'}));
 const bad=await sample(good,async()=>{throw Error('private details')});
 expect(bad.data).toEqual(good.data);
 expect(bad.success).toBe(good.at);
 expect(summary(bad).count).toBeNull();
 expect(JSON.stringify(bad)).not.toContain('private details');
 const off=await sample(bad,async()=>null);
 expect(off.failures).toBe(2);
 expect(off.status).toBe('Not connected');
 const back=await sample(off,async()=>({}));
 expect(back.failures).toBe(0);
 expect(summary(back).count).toBe(0);
 expect(back.data).toEqual({});
});
it('records renewals and isolates reconnection failures',async()=>{
 const f=await sample(undefined,async()=>{throw Error('Reconnect')},{renewed:'time'});
 expect(f.renewed).toBe('time');
 expect(f.status).toBe('Reconnect');
});
it('adds an owner status panel and keeps ambiguous senders out of replied',()=>{
 const html=enhance('<div id=metrics></div> if(mail&&!closed(r)){}');
 expect(html).toContain('syncHealth');
 expect(html).toContain("mail!=='Review'");
});
