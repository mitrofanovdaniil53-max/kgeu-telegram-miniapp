import {release} from './release-config.mjs';
import {strictJson} from './strict-json.mjs';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),uid=x=>typeof x==='string'&&/^[1-9]\d{0,15}$/.test(x),aid=x=>typeof x==='string'&&/^(tg|vk):[1-9]\d{0,15}$/.test(x),pos=x=>Number.isSafeInteger(x)&&x>0,provider={tg:'telegram',vk:'vk'},fail=reason=>({ok:false,reason}),same=(a,b)=>a&&b&&['platform','userId','epoch','proof'].every(k=>a[k]===b[k]),scope=s=>JSON.stringify([s.platform,s.userId]),binding=d=>({accountId:d.accountId,provider:d.provider,providerUserId:d.providerUserId,bindingVersion:d.bindingVersion}),sameBinding=(a,b)=>a&&b&&['accountId','provider','providerUserId','bindingVersion'].every(k=>a[k]===b[k]),scoped=(s,d)=>JSON.stringify([s.platform,s.userId,d.accountId,d.bindingVersion]);
const raw=x=>{if(typeof x!=='string'||new TextEncoder().encode(x).byteLength>900000)throw Error('raw');const e=strictJson(x);if(!obj(e)||e.envelopeVersion!==1||!obj(e.serviceData)||!obj(e.personalData)||!obj(e.profileData))throw Error('raw');return e};
const stable=value=>Array.isArray(value)?value.map(stable):obj(value)?Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])])):value;
const eq=(a,b)=>JSON.stringify(stable(a))===JSON.stringify(stable(b));
function counts(e){return {tasks:e.serviceData.tasks?.length||0,deadlines:e.serviceData.deadlines?.length||0,events:e.serviceData.events?.length||0,work:e.serviceData.hostel?.work?.length||0,social:e.serviceData.hostel?.social?.length||0,notes:Object.keys(e.personalData.notes||{}).length}}
function preserved(old,current){
 let missing=0;const lists=e=>[e.serviceData.tasks,e.serviceData.deadlines,e.serviceData.events,e.serviceData.hostel?.work,e.serviceData.hostel?.social],clean=x=>Object.fromEntries(Object.entries(x).filter(([k])=>!['id','updatedAt','version','schemaVersion'].includes(k)));
 const next=lists(current);
 lists(old).forEach((list,k)=>{if(!Array.isArray(list))return;const rows=Array.isArray(next[k])?next[k]:[];for(const x of list)if(!obj(x)||!rows.some(y=>obj(y)&&((x.id===y.id)||typeof y.id==='string'&&typeof x.id==='string'&&y.id.startsWith(x.id+'-'))&&eq(clean(x),clean(y))))missing++});
 for(const [key,value] of Object.entries(old.personalData.notes||{}))if(!Object.entries(current.personalData.notes||{}).some(([k,v])=>(k===key||k.startsWith(key+' (Telegram'))&&eq(value,v)))missing++;
 return missing
}
export function productionEnabled(){return release.enabled}
export function createLinkReview({mode,enabled,platform,session,discover,journal,inspectLocal,validDocument,digest}={}){
 if(!release.enabled||mode!=='verified-native'||enabled!==true)return Object.freeze({prepare:async()=>fail('link_review_hold'),commit:async()=>fail('link_review_hold')});
 if(typeof session!=='function'||typeof discover!=='function'||typeof inspectLocal!=='function'||typeof validDocument!=='function'||typeof digest!=='function'||!journal||!['readReview','finishReview','readArchive','listArchives'].every(k=>typeof journal[k]==='function'))throw Error('review ports');
 const tickets=new WeakMap();let busy=false;
 const current=()=>{const s=session();return s?.platform===platform&&provider[s.platform]&&uid(s.userId)&&Number.isSafeInteger(s.epoch)&&typeof s.proof==='string'&&s.proof.length>0&&s.proof.length<=16384&&!/[\x00-\x1f\x7f]/.test(s.proof)?Object.freeze({...s}):null};
 const still=s=>same(s,current());
 function exact(d,s){return d?.ok===true&&d.protocolVersion===1&&d.status==='existing'&&d.provider===provider[s.platform]&&d.providerUserId===s.userId&&aid(d.accountId)&&pos(d.bindingVersion)&&Array.isArray(d.linkedProviders)&&d.linkedProviders.length===2&&new Set(d.linkedProviders).size===2&&d.linkedProviders.includes('telegram')&&d.linkedProviders.includes('vk')&&d.source==='canonical'&&d.found===true&&d.schemaVersion===4&&pos(d.revision)&&pos(d.updatedAt)}
 async function fresh(s){const a=await discover({platform:s.platform,proof:s.proof,includeState:false});if(!still(s)||!exact(a,s))throw Error('binding');const d=await discover({platform:s.platform,proof:s.proof,includeState:true,expected:binding(a)});if(!still(s)||!exact(d,s)||!sameBinding(a,d)||a.revision!==d.revision||a.updatedAt!==d.updatedAt||typeof d.stateRaw!=='string')throw Error('changed');const e=raw(d.stateRaw);if(!validDocument(e))throw Error('shape');return {binding:binding(d),revision:d.revision,updatedAt:d.updatedAt,raw:d.stateRaw,document:e}}
 function accepted(prior,d){const a=prior.archive,r=prior.record,changed=d.binding.accountId!==a.accountId||d.binding.bindingVersion!==a.bindingVersion;
  if(r.state==='pending')return changed; // Unknown unchanged binding NEVER auto-clears.
  return r.state==='link-review'&&d.binding.accountId===r.accountId&&(r.alreadyLinked||changed)
 }
 async function locals(s,prior,d){
  const old=await inspectLocal(prior.archive.oldScope),nextScope=scoped(s,d.binding),next=nextScope===prior.archive.oldScope?old:await inspectLocal(nextScope);
  if(!still(s)||!old||!next||old.pending!==false||next.pending!==false)return {ok:false,reason:'local_pending_hold'};
  function compatible(x,base,revision){return x.record===null||obj(x.record)&&x.record.dirty===false&&x.record.revision===revision&&x.record.baseRaw===base&&x.record.documentRaw===JSON.stringify(raw(base))}
  if(!compatible(old,prior.archive.stateRaw,prior.archive.revision))return {ok:false,reason:'old_local_review',oldLocal:old.record};
  // Same scope may have been already-linked; if exact old record exists, new
  // revision mismatch is a conflict, not a reason to overwrite it.
  if(!compatible(next,d.raw,d.revision))return {ok:false,reason:'new_local_review',newLocal:next.record};
  return {ok:true,old:old.record,next:next.record}
 }
 async function prepare(){
  if(busy)return fail('busy');const s=current();if(!s)return fail('link_review_hold');busy=true;
  try{const prior=await journal.readReview(scope(s));if(!prior||!still(s))return fail('link_review_hold');const d=await fresh(s);if(!accepted(prior,d))return fail('unchanged_binding_hold');const before=raw(prior.archive.stateRaw);if(!validDocument(before))return fail('archive_hold');const missing=preserved(before,d.document),local=await locals(s,prior,d);if(!still(s))return fail('stale');const ticket={};tickets.set(ticket,{s,prior,d,missing,local});return {ok:true,ticket,preview:{before:counts(before),after:counts(d.document),missing,oldRevision:prior.archive.revision,newRevision:d.revision,canAccept:missing===0&&local.ok,localReason:local.ok?null:local.reason,unknownOutcome:prior.record.state==='pending'},archiveId:prior.record.id}
  }catch{return fail('link_review_hold')}finally{busy=false}
 }
 async function exportOld(ticket,which='archive'){
  const t=tickets.get(ticket);if(!t||!still(t.s))return fail('stale');try{let stateRaw=t.prior.archive.stateRaw;if(which==='old-local'||which==='new-local'){const r=which==='old-local'?t.local.oldLocal:t.local.newLocal;if(!r||typeof r.documentRaw!=='string')return fail('archive_hold');stateRaw=r.documentRaw}
   const e=raw(stateRaw);return {ok:true,data:{format:'kgeu-student-service-sync',formatVersion:1,schemaVersion:4,...e}}
  }catch{return fail('archive_hold')}
 }
 async function commit(ticket,confirmation){
  const t=tickets.get(ticket);tickets.delete(ticket);if(busy||!t||confirmation?.confirmed!==true||!still(t.s)||t.missing!==0||!t.local.ok)return fail('review_hold');busy=true;
  try{const p=await journal.readReview(scope(t.s));if(!p||JSON.stringify(p)!==JSON.stringify(t.prior))return fail('changed');const d=await fresh(t.s);if(!sameBinding(d.binding,t.d.binding)||d.revision!==t.d.revision||d.updatedAt!==t.d.updatedAt||d.raw!==t.d.raw||!accepted(p,d)||preserved(raw(p.archive.stateRaw),d.document)!==0)return fail('changed');const l=await locals(t.s,p,d);if(!l.ok||!eq(l.old,t.local.old)||!eq(l.next,t.local.next))return fail('local_review_hold');const hash=await digest(d.raw);if(!still(t.s)||!/^[a-f0-9]{64}$/.test(hash))return fail('stale');const finalLocal=await locals(t.s,p,d);if(!still(t.s)||!finalLocal.ok||!eq(finalLocal.old,l.old)||!eq(finalLocal.next,l.next))return fail('local_review_hold');if(await journal.finishReview(scope(t.s),p,{accountId:d.binding.accountId,bindingVersion:d.binding.bindingVersion,revision:d.revision,stateHash:hash})!==true)return fail('review_hold');if(!still(t.s))return fail('stale');const postLocal=await locals(t.s,p,d);if(!still(t.s)||!postLocal.ok||!eq(postLocal.old,l.old)||!eq(postLocal.next,l.next))return fail('accepted_review_local_hold');
   // Activation remains separate. Composition reauthenticates and reads exact
   // new scope; never writes/overwrites local records here. Old archive retained.
   return {ok:true,isCurrent:()=>still(t.s),reviewed:{binding:d.binding,revision:d.revision,raw:d.raw,updatedAt:d.updatedAt}}
  }catch{return fail('review_hold')}finally{busy=false}
 }
 return Object.freeze({prepare,commit,exportOld,cancel:t=>tickets.delete(t)})
}
