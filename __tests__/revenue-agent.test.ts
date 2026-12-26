import { expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/hq/revenue/route";
import { sql } from "@/lib/crm/neon-store";
vi.mock("@/lib/crm/auth",()=>({requireHqOwner:async()=>{throw Error("denied")}}));
vi.mock("@/lib/crm/neon-store",()=>({sql:vi.fn()}));
it("does not load a campaign for unauthenticated visitors",async()=>{
 for(const suffix of ["","?live=1"]){
  const res=await GET(new Request("https://example.org/api/hq/revenue"+suffix));
  expect(res.ok).toBe(false);expect(res.headers.get("cache-control")).toContain("no-store");
 }
 expect(sql).not.toHaveBeenCalled();
});
it("rejects arbitrary provisioning requests",async()=>{
 const r=await POST(new Request("https://example.org/api/hq/revenue",{method:"POST",body:"[]"}));
 expect(r.status).toBe(403);expect(sql).not.toHaveBeenCalled();
});
