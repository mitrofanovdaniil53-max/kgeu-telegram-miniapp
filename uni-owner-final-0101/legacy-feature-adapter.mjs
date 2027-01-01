import {release} from './release-config.mjs';
import {strictJson} from './strict-json.mjs';
const CORE='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev', REMINDERS={tg:'https://kgeu-schedule-bot.2vkv544dmd.workers.dev',vk:'https://kgeu-vk-bot.2vkv544dmd.workers.dev'};
const provider={tg:'telegram',vk:'vk'},uid=x=>typeof x==='string'&&/^[1-9]\d{0,15}$/.test(x),aid=x=>typeof x==='string'&&/^(tg|vk):[1-9]\d{0,15}$/.test(x),uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x),code8=x=>typeof x==='string'&&/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/.test(x),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),fail=(reason,extra={})=>({ok:false,reason,...extra});
const exact=(x,keys)=>obj(x)&&Object.keys(x).sort().join('|')===[...keys].sort().join('|');
export const productionEnabled=()=>release.enabled;
export const legacyFeatureCapability=Object.freeze({legacyFeatures:true,legacyLinkDigits:8});
const dateTime=(d,t)=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d?Date.parse(d+'T'+t+':00+03:00'):NaN;
const validTitle=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=120,validNote=x=>typeof x==='string'&&x.trim()===x&&x.length<=500;
const cleanContext=(s,platform)=>s?.platform===platform&&s.provider===provider[platform]&&uid(s.userId)&&aid(s.accountId)&&Number.isSafeInteger(s.bindingVersion)&&s.bindingVersion>0&&Number.isSafeInteger(s.epoch)&&typeof s.proof==='string'&&s.proof.length>0&&s.proof.length<=16384&&!/[\x00-\x1f\x7f]/.test(s.proof)&&s.clean===true;
const same=(a,b)=>a&&b&&['platform','provider','userId','accountId','bindingVersion','epoch','proof'].every(k=>a[k]===b[k]);
const rejectErrors={
 link:['link_code_invalid','link_code_expired_or_invalid','link_requires_other_platform','provider_already_linked','sync_revision_conflict','link_rate_limited','rate_limited','invalid_json','invalid_payload','telegram_init_data_invalid','telegram_init_data_expired','vk_auth_invalid','vk_auth_expired','auth_required'],
 report:['telegram_start_bot_first','telegram_report_too_large','invalid_report','payload_too_large','telegram_only','telegram_auth_unavailable','telegram_init_data_invalid','telegram_init_data_expired','auth_required','rate_limited'],
 reminder:['invalid_init_data','vk_auth_required','vk_auth_invalid','vk_launch_params_missing','start_bot_first','reminder_limit_reached','reminder_time_out_of_range','reminder_not_found','invalid_reminder_id','invalid_reminder','invalid_date','invalid_json','payload_too_large']
};
function validReminder(x,s){
 const field=s.platform==='tg'?'telegramId':'vkId',other=s.platform==='tg'?'vkId':'telegramId';
 return obj(x)&&!Object.hasOwn(x,other)&&String(x[field])===s.userId&&uuid(x.id)&&validTitle(x.title)&&validNote(x.note)&&Number.isSafeInteger(x.fireAt)&&x.fireAt===dateTime(x.date,x.time)&&Number.isSafeInteger(x.createdAt)&&x.createdAt>0;
}
function row(x){return {id:x.id,title:x.title,note:x.note,date:x.date,time:x.time,fireAt:x.fireAt,createdAt:x.createdAt}}
export function createLegacyFeatures({mode='locked',enabled=false,platform,getContext,exclusive,request,journal,id,now=Date.now,onLinkHold,onBindingStale=null,getLinkArchive=null,notificationPermission=null}={}){
 const locked=()=>fail('legacy_feature_hold');
 if(!release.enabled||mode!=='verified-native'||enabled!==true||!provider[platform])return Object.freeze({enabled:false,linkOperation:async()=>locked(),sendWordReport:async()=>locked(),reminderOperation:async()=>locked(),requestNotificationPermission:async()=>locked()});
 if(typeof getContext!=='function'||typeof exclusive!=='function'||typeof request!=='function'||typeof id!=='function'||typeof onLinkHold!=='function'||!journal||['read','reserve','settle','clear'].some(k=>typeof journal[k]!=='function'))throw Error('legacy feature ports required');
 // One pending effect per platform identity across binding changes/reloads. Journal stores ONLY operation kind/token and acknowledged reminder ID, not content or proof.
 const scope=s=>JSON.stringify([s.platform,s.userId]),current=s=>{const a=getContext();return cleanContext(a,platform)&&same(s,a)};
 async function send(s,url,method,body){
  if(!current(s))throw Error('stale');
  const headers={Accept:'application/json',[platform==='tg'?'X-Telegram-Init-Data':'X-VK-Launch-Params']:s.proof};
  if(body!==undefined)headers['Content-Type']='application/json';
  if(method==='POST'&&(url===CORE+'/api/account/link-code'||url===CORE+'/api/account/link')){
   headers['X-UNI-Expected-Account']=s.accountId;
   headers['X-UNI-Expected-Provider']=s.provider;
   headers['X-UNI-Expected-Provider-User']=s.userId;
   headers['X-UNI-Expected-Binding']=String(s.bindingVersion);
  }
  const r=await request(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',mode:'cors'});
  if(!r||!Number.isInteger(r.status)||typeof r.text!=='string'||new TextEncoder().encode(r.text).byteLength>2000000)throw Error('unknown');
  return {status:r.status,data:strictJson(r.text)};
 }
 function definite(r,kind){return [400,401,403,404,409,413,429].includes(r.status)&&exact(r.data,['ok','error'])&&r.data.ok===false&&rejectErrors[kind].includes(r.data.error)}
 async function write(s,kind,url,method,body,validate){
  const key=scope(s),op=id(),redeem=kind==='link'&&url.endsWith('/api/account/link');
  const prior=await journal.read(key);
  if(prior?.kind==='link'&&prior.action==='redeem')onLinkHold(s);
  if(!uuid(op)||prior!==null||!current(s))return fail(kind==='reminder'?'uncertain_reminder_hold':kind==='link'?'link_hold':'report_hold');
  if(redeem){
   if(typeof getLinkArchive!=='function'||typeof journal.reserveLink!=='function')return fail('link_archive_hold');
   const archive=await getLinkArchive(s);
   if(!archive||!current(s)||await journal.reserveLink(key,{id:op,kind,state:'pending',action:'redeem'},archive)!==true)return fail('link_archive_hold');
  }else if(await journal.reserve(key,{id:op,kind,state:'pending'})!==true)return fail('effect_hold');
  if(!current(s)){await journal.clear(key,op);return fail('stale')}
  // No retries: response loss, malformed responses, stale completion and unknown
  // server errors leave an explicit durable pending hold.
  try{
   const r=await send(s,url,method,body);
   if(definite(r,kind)){if(await journal.clear(key,op)!==true)throw Error('journal');const visible=current(s);if(visible&&kind==='link'&&r.data.error==='sync_revision_conflict'){if(typeof onBindingStale==='function')onBindingStale(s);else onLinkHold(s)}return visible?fail(r.data.error):fail('stale')}
   const ack=validate(r);
   if(!ack)throw Error('unknown');
   if(ack.hold){if(await journal.settle(key,op,{id:op,kind,state:ack.hold,...(ack.bindingChanged?{action:'redeem',accountId:ack.accountId,alreadyLinked:ack.alreadyLinked}:{}),...(ack.reminderId?{reminderId:ack.reminderId}:{}),...(ack.action?{action:ack.action}:{})})!==true)throw Error('journal')}
   else if(await journal.clear(key,op)!==true)throw Error('journal');
   if(ack.bindingChanged){const visible=current(s);onLinkHold(s);return visible?{ok:true,reauthRequired:true}:fail('stale')}
   return current(s)?ack.result:fail('stale');
  }catch{if(kind==='link'&&url.endsWith('/api/account/link'))onLinkHold(s);return fail(kind==='reminder'?'uncertain_reminder_hold':kind==='link'?'link_hold':'report_hold',{pending:true})}
 }
 const run=fn=>exclusive(async()=>{const s=getContext();if(!cleanContext(s,platform))return locked();try{return await fn(Object.freeze({...s}))}catch{return fail('effect_hold')}});
 const linkOperation=(op,code,confirmation)=>run(async s=>{
  if(confirmation?.confirmed!==true||!['issue','redeem'].includes(op))return fail('confirmation_required');
  if(op==='redeem'&&!code8(code))return fail('link_code_invalid');
  return write(s,'link',CORE+(op==='issue'?'/api/account/link-code':'/api/account/link'),'POST',op==='issue'?{}:{code},r=>{
   if(op==='issue'&&r.status===200&&exact(r.data,['ok','code','expiresAt'])&&r.data.ok===true&&code8(r.data.code)&&Number.isSafeInteger(r.data.expiresAt)&&r.data.expiresAt>now()&&r.data.expiresAt<=now()+600000+5000)return {result:{ok:true,code:r.data.code,expiresAt:r.data.expiresAt}};
   if(op==='redeem'&&r.status===200&&exact(r.data,['ok','linked','alreadyLinked','accountId'])&&r.data.ok===true&&r.data.linked===true&&typeof r.data.alreadyLinked==='boolean'&&aid(r.data.accountId)&&(!r.data.alreadyLinked||r.data.accountId===s.accountId)&&(r.data.alreadyLinked||r.data.accountId!==s.accountId))return {hold:'link-review',bindingChanged:true,accountId:r.data.accountId,alreadyLinked:r.data.alreadyLinked,result:{ok:true,reauthRequired:true}};
   return null;
  })
 });
 const sendWordReport=(input,confirmation)=>run(async s=>{
  if(platform!=='tg'||confirmation?.confirmed!==true||!exact(input,['filename','content'])||typeof input.filename!=='string'||!/^[a-zA-Z0-9_-]{1,90}\.doc$/.test(input.filename)||typeof input.content!=='string'||!/<html[\s>]/i.test(input.content)||!/<body[\s>]/i.test(input.content)||new TextEncoder().encode(input.content).byteLength>8*1024*1024||new TextEncoder().encode(JSON.stringify(input)).byteLength>9*1024*1024)return fail('invalid_report');
  return write(s,'report',CORE+'/api/report/telegram','POST',input,r=>r.status===200&&exact(r.data,['ok','status','messageId'])&&r.data.ok===true&&r.data.status==='sent'&&Number.isSafeInteger(r.data.messageId)&&r.data.messageId>0?{result:{ok:true,status:'sent'}}:null);
 });
 let observed=null;
 const reminderOperation=(op,input)=>run(async s=>{
  const key=scope(s),pending=await journal.read(key),url=REMINDERS[platform]+'/api/reminders';
  if(op==='list'){
   observed=null;
   const r=await send(s,url,'GET');
   if(!current(s))return fail('stale');
   if(r.status!==200||!exact(r.data,['ok','reminders'])||r.data.ok!==true||!Array.isArray(r.data.reminders)||r.data.reminders.length>50||r.data.reminders.some(x=>!validReminder(x,s))||new Set(r.data.reminders.map(x=>x.id)).size!==r.data.reminders.length)return fail(definite(r,'reminder')?r.data.error:'reminder_list_hold');
   const rows=r.data.reminders.map(row).sort((a,b)=>a.fireAt-b.fireAt);
   if(pending!==null){
    if(pending.kind==='reminder'&&pending.state==='acknowledged'&&uuid(pending.reminderId)&&['create','delete'].includes(pending.action)){
     const found=rows.some(x=>x.id===pending.reminderId),visible=pending.action==='create'?found:!found;
     if(!visible)return {ok:false,reason:'reminder_hold',pending:true,pendingKind:'acknowledged'};
     if(await journal.clear(key,pending.id)!==true)return fail('uncertain_reminder_hold',{pending:true});
    }else return fail('uncertain_reminder_hold',{pending:true});
   }
   if(!current(s))return fail('stale');observed={context:s,ids:new Set(rows.map(x=>x.id))};return {ok:true,reminders:rows};
  }
  if(!observed||!same(observed.context,s)||pending!==null)return fail('uncertain_reminder_hold',{pending:true});
  if(op==='create'){
   if(!exact(input,['title','date','time','note']))return fail('invalid_reminder');
   const body={...input,title:typeof input.title==='string'?input.title.trim():null,note:typeof input.note==='string'?input.note.trim():null},t=dateTime(body.date,body.time);
   if(!validTitle(body.title)||!validNote(body.note)||!Number.isFinite(t)||t<=now()||t>now()+366*86400000)return fail('invalid_reminder');
   observed=null;return write(s,'reminder',url,'POST',body,r=>r.status===201&&exact(r.data,['ok','reminder'])&&r.data.ok===true&&validReminder(r.data.reminder,s)&&['title','note','date','time'].every(k=>r.data.reminder[k]===body[k])?{hold:'acknowledged',reminderId:r.data.reminder.id,action:'create',result:{ok:true,pending:true,pendingKind:'acknowledged'}}:null)
  }
  if(op==='delete'&&uuid(input)&&observed.ids.has(input)){observed=null;return write(s,'reminder',url+'?id='+encodeURIComponent(input),'DELETE',undefined,r=>r.status===200&&exact(r.data,['ok','deleted'])&&r.data.ok===true&&r.data.deleted===true?{hold:'acknowledged',reminderId:input,action:'delete',result:{ok:true,pending:true,pendingKind:'acknowledged'}}:null)}
  return fail('invalid_reminder');
 });
 // This is the legacy VK system Notification API only; not a VK delivery confirmation.
 async function requestNotificationPermission(confirmation){const s=getContext();if(platform!=='vk'||confirmation?.confirmed!==true||!cleanContext(s,platform)||typeof notificationPermission!=='function')return fail('notification_unavailable');try{const p=await notificationPermission();return current(s)&&['granted','denied','default'].includes(p)?{ok:true,permission:p}:fail('notification_unavailable')}catch{return fail('notification_unavailable')}}
 return Object.freeze({enabled:true,linkOperation,sendWordReport,reminderOperation,requestNotificationPermission});
}
