type Data=Record<string,string>;
export type Feed={status:string;at:string;data:Data|null;success?:string;failures?:number;ms?:number;renewed?:string};
export async function sample(previous:Feed|undefined,read:()=>Promise<Data|null>,stats:{renewed?:string}={}):Promise<Feed>{
 const start=Date.now();
 let data:Data|null=null,status='Check failed';
 try{
   data=await read();
   status=data?'Checked':'Not connected';
 }catch(error){
   const reason=error instanceof Error?error.message:'';
   if(['Reconnect','Mailbox mismatch'].includes(reason))status='Reconnect';
   if(reason==='Review volume')status='Review volume';
   if(reason==='Rate limited')status=reason;
   if(error instanceof Error&&error.name==='TimeoutError')status='Timed out';
 }
 const at=new Date().toISOString();
 return {at,status,ms:Date.now()-start,data:data??previous?.data??null,
   success:data?at:previous?.success??(previous?.status==='Checked'?previous.at:undefined),
   failures:data?0:(previous?.failures??0)+1,renewed:stats.renewed??previous?.renewed};
}

export function summary(f:Feed){
 return {status:f.status,ms:f.ms,count:f.status==='Checked'?Object.keys(f.data??{}).length:null};
}

// Only insert into the pinned, owner-only bundle. Never interpolate provider strings as markup.
export function enhance(html:string){
 return html
 .replace('<div id=metrics>', '<section class="box" id="syncHealth" aria-label="Sync health"></section><div id=metrics>')
 .replace('const feed=a.feeds',`const feed=a.feeds
 const health=$('syncHealth')
 const stamp=v=>v?new Date(v).toLocaleString('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' PT':'Not recorded'
 const late=!feed.scheduled||Date.now()-Date.parse(feed.scheduled)>45*60000
 const issues=[],info=[]
 if(late)issues.push(feed.scheduled?'Scheduled check overdue. Verify Vercel logs.':'Waiting for the first scheduled check.')
 for(const [label,f] of [['Gmail',feed.gmail],['Square',feed.payments]]){
   if(f?.status!=='Checked')issues.push(label+' - '+(f?.status||'Waiting')+(f?.failures>=2?' - '+f.failures+' consecutive misses':'')+'. Check '+label+' directly.')
   info.push(label+' - Last success '+stamp(f?.success)+' - Token refresh '+stamp(f?.renewed))
 }
 if(feed.missing?.length)issues.push(feed.missing.length+' pilots need an order ID for automatic payment tracking.')
 if(feed.review?.length)issues.push('Review Square for pilot numbers '+feed.review.join(', ')+'.')
 const uncertain=Object.keys(feed.gmail?.data||{}).filter(k=>feed.gmail.data[k]==='Review')
 if(uncertain.length)issues.push('Verify sender in Gmail for pilot numbers '+uncertain.join(', ')+'.')
 const expanded=health.querySelector('details')?.open
 health.replaceChildren()
 const add=(tag,text,parent=health)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
 add('strong',late?'Check scheduler':'Last scheduled run - '+stamp(feed.scheduled))
 for(const issue of issues)add('p',issue).style.color='#944111'
 const d=add('details','');d.open=!!expanded
 add('summary','Check history and order coverage',d)
 add('p','Last scheduled run - '+stamp(feed.scheduled),d)
 for(const line of info)add('p',line,d)
 if(feed.missing?.length)add('p','Missing order IDs - '+feed.missing.join(', '),d)
 for(const run of feed.history||[]){
   const fmt=f=>f.status+(f.count==null?'':' ('+f.count+' matches)')
   add('p',stamp(run.at)+' - '+run.source+' - Gmail '+fmt(run.gmail)+' - Square '+fmt(run.payments),d)
 }
 `)
 .replace('mail=feeds.gmail?.data?.[x.id],receipt=feeds.payments?.data?.[x.id]',"mail=feeds.gmail?.status==='Checked'?feeds.gmail.data?.[x.id]:null,receipt=feeds.payments?.status==='Checked'&&(!feeds.orders||!(x.id in feeds.orders)||feeds.orders[x.id]===r.order)?feeds.payments.data?.[x.id]:null")
 .replace('if(mail&&!closed(r)',"if(mail&&mail!=='Review'&&!closed(r)")
 .replace("r.autoReceipt&&!receipt&&feeds.payments?.status==='Checked'","r.autoReceipt&&!receipt&&feeds.payments?.status==='Checked'&&(!feeds.orders||!(x.id in feeds.orders)||feeds.orders[x.id]===r.order)");
}
