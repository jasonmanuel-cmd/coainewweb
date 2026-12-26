import {describe,it,expect,vi,afterEach} from 'vitest';
import {seal,unseal} from '@/lib/crm/pilot-auth';
describe('pilot provider grants',()=>{
 afterEach(()=>vi.unstubAllEnvs());
 it('only opens intact grants with the original server key',()=>{
   vi.stubEnv('HQ_SESSION_SECRET','test-only-session-key');
   const grant={id:'test-id',secret:'test-secret',provider:'gmail' as const};
   const value=seal(grant);
   expect(unseal(value)).toEqual(grant);
   expect(seal(grant)).not.toBe(value);
   expect(()=>unseal((value[0]==='a'?'b':'a')+value.slice(1))).toThrow();
   vi.stubEnv('HQ_SESSION_SECRET','different-test-key');
   expect(()=>unseal(value)).toThrow();
 });
});
