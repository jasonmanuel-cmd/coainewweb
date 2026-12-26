import {randomBytes} from 'node:crypto';
import {cookies} from 'next/headers';
import {requireHqOwner,HQ_COOKIE} from '@/lib/crm/auth';
import {sql} from '@/lib/crm/neon-store';
import {privateJson,crmError} from '@/lib/crm/response';
import {grant,init,seal,unseal,hash,origin,callback,exchange} from '@/lib/crm/pilot-auth';
export const dynamic='force-dynamic';
function page(body:string,script:string){
 const nonce=randomBytes(18).toString('hex');
 return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Connect accounts | COAI HQ</title>
 <style>body{font:16px/1.55 system-ui;background:#f4f5ef;color:#133c39;max-width:670px;margin:5vh auto;padding:18px}section{background:white;padding:24px;border:1px solid #d0e1d9;border-radius:18px;margin:14px 0}input,button{padding:12px;border:1px solid #bed3cf;border-radius:8px;font:inherit}input{width:100%;box-sizing:border-box;margin:4px 0 13px}button{background:#103b39;color:white;cursor:pointer}a{color:#15564d}code{overflow-wrap:anywhere}h2{margin:0}#result{font-weight:700}</style>
 <a href="/api/hq/desk">&larr; Coordination desk</a><h1>Connect accounts</h1>${body}<p id="result" role="status"></p><script nonce="${nonce}">${script}</script></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private,no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"}});
}
const post=`async function send(data){let r=await fetch('/api/hq/connect',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!r.ok)throw Error();return r.json()}`;
export async function GET(r:Request){
 const u=new URL(r.url);
 if(u.searchParams.has('code')||u.searchParams.has('error')){
 // The existing strict session cookie is only sent on the subsequent same-origin request.
 return page('Confirming access.',post+`const q=new URLSearchParams(location.search);history.replaceState({},'',location.pathname);
 send({code:q.get('code'),state:q.get('state')}).then(()=>fetch('/api/hq/desk?action=refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).then(()=>location.replace('/api/hq/desk')).catch(()=>document.getElementById('result').textContent='Connection incomplete. Sign in to HQ and retry with the matching COAI account.');`);
 }
 try{
 await requireHqOwner();
 const [g,s]=await Promise.all([grant('gmail'),grant('square')]);
 return page(`<p>Use the COAI business accounts. HQ reads campaign headers, temporary reply snippets for triage, and payment status. It cannot send messages or charge customers through these connections.</p>
 <p>Registered redirect URL for both apps<br><code>${callback}</code></p>
 <section><h2>Gmail - ${g?'Authorized':'Setup needed'}</h2><p>Choose the web client JSON from <a href="https://console.cloud.google.com/auth/clients" target="_blank" rel="noreferrer">Google Cloud</a>. Only the client ID and secret go to HQ. Use the COAI mailbox on the consent screen.</p><input type="file" id="google" accept=".json"><details><summary>Enter web client credentials instead</summary><p>Use only a new client with the exact redirect URL above. Never paste credentials into chat.</p><label>Google client ID<input id="gid" autocomplete="off"></label><label>Google client secret<input id="gsecret" type="password" autocomplete="new-password"></label></details><button id="gmail">Authorize Gmail</button></section>
 <section><h2>Square - ${s?'Authorized':'Setup needed'}</h2><p>Use the production OAuth credentials from the <a href="https://developer.squareup.com/apps" target="_blank" rel="noreferrer">Square Developer Console</a>. Leave the personal access token unused.</p><label>Application ID<input id="app" autocomplete="off"></label><label>Application secret<input type="password" id="secret" autocomplete="off"></label><button id="square">Authorize payment reads</button></section>
 <small>HQ encrypts credentials before saving. Revoke access in your Google or Square account to stop provider access.</small>`,post+`
 const el=id=>document.getElementById(id);
 async function start(provider,id,secret){try{el('result').textContent='Opening authorization.';const r=await send({provider,id,secret});location.assign(r.url)}catch{el('result').textContent='Check app credentials and sign in to HQ again.'}}
 el('gmail').onclick=async()=>{try{if(!el('google').files.length){
 const id=el('gid').value.trim(),secret=el('gsecret').value.trim();
 if(!id.endsWith('.apps.googleusercontent.com')||!secret.startsWith('GOCSPX-'))throw Error();
 el('gsecret').value='';return await start('gmail',id,secret)
 }let c=JSON.parse(await el('google').files[0].text()).web;if(!c.redirect_uris.includes('${callback}'))throw Error();await start('gmail',c.client_id,c.client_secret)}catch{el('result').textContent='Choose the matching web client JSON or enter its client ID and secret.'}};
 el('square').onclick=()=>start('square',el('app').value.trim(),el('secret').value.trim());`);
 }catch(e){return crmError(e)}
}
export async function POST(r:Request){
 try{
 await requireHqOwner();
 const fail=()=>privateJson({error:'Could not authorize'},400);
 if(r.headers.get('origin')!==origin||r.headers.get('content-type')!=='application/json')return fail();
 const session=hash((await cookies()).get(HQ_COOKIE)!.value);
 const raw=await r.text();if(raw.length>16000)return fail();
 const data=JSON.parse(raw),db=sql();
 if(data.code){
  if(typeof data.code!=='string'||!(/^[a-f0-9]{64}$/).test(data.state))return fail();
  const [row]=await db`delete from coai_hq.pilot_grants where name=${'pending-'+hash(data.state)} and expires>now() returning sealed`;
  if(!row)return fail();
  const c=unseal(row.sealed);
  if(c.session!==session)return fail();
  await exchange(c,data.code);
  return privateJson({ok:true});
 }
 const {provider,id,secret}=data;
 if(!['gmail','square'].includes(provider)||typeof id!=='string'||typeof secret!=='string'||secret.length<10||!(provider==='gmail'?/^[\w-]+\.apps\.googleusercontent\.com$/:/^sq0idp-[\w-]+$/).test(id))return fail();
 await init();
 const state=randomBytes(32).toString('hex');
 await db`insert into coai_hq.pilot_grants(name,sealed,expires) values(${'pending-'+hash(state)},${seal({provider,id,secret,session})},now()+interval '10 minutes')`;
 const url=new URL(provider==='gmail'?'https://accounts.google.com/o/oauth2/v2/auth':'https://connect.squareup.com/oauth2/authorize');
 url.search=new URLSearchParams({client_id:id,state,response_type:'code',redirect_uri:callback,...(provider==='gmail'?{scope:'https://www.googleapis.com/auth/gmail.readonly',prompt:'consent',access_type:'offline'}:{scope:'PAYMENTS_READ',session:'false'})}).toString();
 return privateJson({url:url.href});
 }catch{return privateJson({error:'Authorization incomplete'},400)}
}
