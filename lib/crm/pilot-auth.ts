import {createCipheriv,createDecipheriv,createHash,hkdfSync,randomBytes} from "node:crypto";
import {sql} from "./neon-store";
export type Provider="gmail"|"square";
export const origin="https://www.chaoticallyorganizedai.com";
export const callback=origin+"/api/hq/connect";
export type Credentials={id:string;secret:string;refresh?:string;access?:string;renew?:number;expires?:number;session?:string;provider:Provider};
export const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
function key(){
 const secret=process.env.HQ_SESSION_SECRET;
 if(!secret)throw Error("Missing encryption key");
 return Buffer.from(hkdfSync("sha256",secret,"coai-hq","pilot-provider-v1",32));
}
export function seal(data:Credentials){
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key(),iv);
 const bytes=Buffer.concat([cipher.update(JSON.stringify(data)),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString("base64url");
}
export function unseal(text:string){
 const buf=Buffer.from(text,"base64url"),dec=createDecipheriv("aes-256-gcm",key(),buf.subarray(0,12));
 dec.setAuthTag(buf.subarray(12,28));
 return JSON.parse(Buffer.concat([dec.update(buf.subarray(28)),dec.final()]).toString()) as Credentials;
}
export async function init(){
 const db=sql();
 await db`create table if not exists coai_hq.pilot_grants(name text primary key, sealed text not null, expires timestamptz)`;
 await db`revoke all on coai_hq.pilot_grants from public`;
 await db`delete from coai_hq.pilot_grants where expires<now()`;
}
export async function grant(p:Provider){
 const db=sql();
 const [table]=await db`select to_regclass('coai_hq.pilot_grants')::text as name`;
 if(!table.name)return null;
 const [row]=await db`select sealed from coai_hq.pilot_grants where name=${p}`;
 if(!row)return null;
 const c=unseal(row.sealed);
 if(c.provider!==p)throw Error();
 return c;
}
export async function exchange(c:Credentials,code?:string){
 const gmail=c.provider==="gmail";
 const fields={client_id:c.id,client_secret:c.secret,...(code?{code,grant_type:'authorization_code',redirect_uri:callback}:{refresh_token:c.refresh!,grant_type:'refresh_token'})};
 const res=await fetch(gmail?'https://oauth2.googleapis.com/token':'https://connect.squareup.com/oauth2/token',{
  method:'POST',cache:'no-store',signal:AbortSignal.timeout(10000),...(gmail?{body:new URLSearchParams(fields)}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(fields)})});
 if(!res.ok)throw Error();
 const t=await res.json();
 if(!t.access_token||!(t.refresh_token||c.refresh))throw Error();
 if(gmail){
  const r=await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile",{cache:'no-store',headers:{Authorization:"Bearer "+t.access_token}});
  const [row]=await sql()`select manifest->>'account' as account from coai_hq.pilot_desk where id=1`;
  if(!r.ok||(await r.json()).emailAddress.toLowerCase()!==row.account)throw Error();
 }else if(!t.merchant_id||hash(t.merchant_id)!=='54aa39802df99bb10c8256c5a5f512e47318b3e824d2a58455c1a32a7042d050')throw Error();
 const sealed=seal({id:c.id,secret:c.secret,provider:c.provider,refresh:t.refresh_token||c.refresh,...(gmail?{}:{access:t.access_token,renew:Date.now()+6*86400000})});
 await sql()`insert into coai_hq.pilot_grants(name,sealed) values(${c.provider},${sealed}) on conflict(name) do update set sealed=excluded.sealed`;
 return t.access_token as string;
}
