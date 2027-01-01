'use strict';
(function(host){const ns=Object.create(null);

// platform.js SHA d67a2bdf8533bb0a3e924fc22166ea52eb0808bea83478edf86b9277d71d87dd
(function(window,module,exports,require){
'use strict';
(function(root,factory){const v=factory();if(typeof module!=='undefined')module.exports=v;else root.UNINativePlatform=v})(typeof window!=='undefined'?window:null,function(){
const MAX=16384, ID=/^[1-9]\d{0,19}$/, BAD=/[\x00-\x1f\x7f]/, HASH=/^[0-9a-f]{64}$/i, SIGN=/^[A-Za-z0-9_-]{43}=?$/, JOIN='https://t.me/kgeu_schedule_bot/schedule?startapp=', VK_LINK='https://mitrofanovdaniil53-max.github.io/kgeu-telegram-miniapp/apps/vk/?groupId=';
function rawPart(x){x=String(x||'').replace(/^[?#]/,'');const n=x.indexOf('?');return n<0?x:x.slice(n+1)}
function uniqueParams(raw){if(typeof raw!=='string'||raw.length===0||raw.length>MAX||BAD.test(raw))return null;
const p=new URLSearchParams(raw),seen=new Set();for(const [k,v] of p){if(!k||seen.has(k)||BAD.test(k)||BAD.test(v))return null;seen.add(k)}return p}
function proofExpiry(p,key,ttl,now){const v=p.get(key);if(!v||!/^[1-9]\d{0,11}$/.test(v))return 0;const t=Number(v)*1000;
if(!Number.isSafeInteger(t)||t>now+60000||t+ttl<=now)return 0;return t+ttl}
function vkCandidate(raw,now){const p=new URLSearchParams(raw);
if(!p.has('sign')&&!Array.from(p.keys()).some(k=>k.startsWith('vk_')))return {present:false};
const q=uniqueParams(raw);if(!q||!SIGN.test(q.get('sign')||'')||!ID.test(q.get('vk_app_id')||'')||!ID.test(q.get('vk_user_id')||''))return {present:true};
const expiresAt=proofExpiry(q,'vk_ts',3600000,now);if(!expiresAt)return {present:true};
const signed=new URLSearchParams();for(const [k,v] of q)if(k==='sign'||k.startsWith('vk_'))signed.append(k,v);
const sorted=new URLSearchParams([...signed].sort(([a],[b])=>a<b?-1:a>b?1:0)).toString();
return {present:true,signedLaunch:signed.toString(),sorted,expiresAt}}
function extractVk(loc,now){const candidates=[vkCandidate(rawPart(loc.search),now),vkCandidate(rawPart(loc.hash),now)].filter(c=>c.present);
if(!candidates.length)return {present:false};
const c=candidates[0];if(!c.signedLaunch||candidates.some(x=>!x.signedLaunch||x.sorted!==c.sorted))return{present:true};
return c}
function freshTgFragment(loc,signed){
 try{const hash=typeof loc?.hash==='string'?loc.hash:'',search=typeof loc?.search==='string'?loc.search:'';if(!hash.startsWith('#')||hash.length>MAX||search.length>MAX||new URLSearchParams(rawPart(search)).has('tgWebAppData'))return false;const raw=rawPart(hash);if(!raw||/%(?![0-9a-f]{2})/i.test(raw))return false;decodeURIComponent(raw);const p=uniqueParams(raw);return !!p&&p.has('tgWebAppData')&&p.get('tgWebAppData')===signed}catch{return false}
}
function publicStartParam(w){try{const raw=tgRaw(w);if(!raw||!freshTgFragment(w.location||{},raw))return '';const p=uniqueParams(raw);const v=p?.get('start_param')||'';return /^[1-9]\d{0,9}$/.test(v)?v:''}catch{return ''}}
function tgRaw(w){const t=w.Telegram?.WebApp?.initData;return typeof t==='string'?t:''}
function create({platform,win,now=Date.now,onInvalidated=()=>{},requireFreshTgFragment=false}={}){
if(!['tg','vk'].includes(platform)||!win||typeof now!=='function')throw Error('native bridge configuration');
let initPromise=null,ready=false,alive=true,active=null,callback=null,registered=false,tgBack=null,swipeSeq=0,swipeQueue=Promise.resolve(),disposed=false;
const telegram=()=>win.Telegram?.WebApp, vk=()=>win.vkBridge||win.VKBridge, doc=win.document;
function revoke(){const existed=!!active;active=null;if(existed){try{onInvalidated()}catch{}}}
function nativeRead(){if(disposed||!alive||!ready||doc?.visibilityState==='hidden')return null;
try{const t=tgRaw(win),v=extractVk(win.location||{},now());
if(platform==='tg'){if(v.present||!t||requireFreshTgFragment&&!freshTgFragment(win.location||{},t))return null;const p=uniqueParams(t);if(!p||!HASH.test(p.get('hash')||'')||!p.has('user'))return null;
const expiresAt=proofExpiry(p,'auth_date',86400000,now());return expiresAt?{signedLaunch:t,expiresAt}:null}
if(t||new URLSearchParams(rawPart(win.location?.search)).has('tgWebAppData')||new URLSearchParams(rawPart(win.location?.hash)).has('tgWebAppData')||!v.signedLaunch)return null;return {signedLaunch:v.signedLaunch,expiresAt:v.expiresAt}}catch{return null}}
function sync(){const f=nativeRead();if(!f){revoke();return null}
if(active&&active.signedLaunch===f.signedLaunch&&active.expiresAt===f.expiresAt)return active;
revoke();active={generation:Object.freeze({}),...f};return active}
const launch=Object.freeze({
acquire({signal}={}){if(signal?.aborted)return null;const x=sync();return x&&!signal?.aborted?Object.freeze({generation:x.generation,signedLaunch:x.signedLaunch,expiresAt:x.expiresAt}):null},
current(generation){if(!generation||typeof generation!=='object')return false;return sync()?.generation===generation}
});
function hide(){alive=false;revoke()}
function show(){if(!disposed){alive=true}}
function visibility(){if(doc?.visibilityState==='hidden')hide();else show()}
win.addEventListener?.('pagehide',hide);win.addEventListener?.('pageshow',show);doc?.addEventListener?.('visibilitychange',visibility);
function init(){if(disposed)return Promise.resolve(false);if(initPromise)return initPromise;
initPromise=(async()=>{try{if(platform==='tg'){const tg=telegram();if(!tg||typeof tg.ready!=='function')return false;tg.ready();tg.expand?.();ready=true;return true}
const bridge=vk();if(!bridge||typeof bridge.send!=='function')return false;const result=await bridge.send('VKWebAppInit');
if(disposed||result?.result!==true)return false;ready=true;try{await bridge.send('VKWebAppEnableSwipeBack')}catch{};return !disposed}catch{return false}})();return initPromise}
function dispatchBack(){if(!disposed&&typeof callback==='function')callback()}
async function setBackButton(show,onBack){if(disposed||!ready)return false;callback=show&&typeof onBack==='function'?onBack:null;
try{if(platform==='tg'){const b=telegram()?.BackButton;if(!b)return false;if(!registered||tgBack!==b){if(registered)tgBack?.offClick?.(dispatchBack);b.onClick(dispatchBack);tgBack=b;registered=true}if(show)b.show();else b.hide();return true}
const bridge=vk();if(!bridge||typeof bridge.send!=='function')return false;const seq=++swipeSeq;const job=swipeQueue.then(async()=>{if(disposed||seq!==swipeSeq)return false;await bridge.send(show?'VKWebAppDisableSwipeBack':'VKWebAppEnableSwipeBack');return !disposed&&seq===swipeSeq});swipeQueue=job.catch(()=>false);return await job}catch{return false}}
function shareAvailable(){return !disposed&&ready&&(platform==='tg'?typeof telegram()?.openTelegramLink==='function':typeof vk()?.send==='function')}
async function shareLink(link,text=''){if(!shareAvailable()||!alive||typeof link!=='string'||typeof text!=='string'||text.length>12000)return false;
const prefix=platform==='tg'?JOIN:VK_LINK;if(!link.startsWith(prefix)||!/^[1-9]\d{0,9}$/.test(link.slice(prefix.length)))return false;
try{if(platform==='tg'){telegram().openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(link)+(text?'&text='+encodeURIComponent(text):''));return true}
const result=await vk().send('VKWebAppShare',{link});return result?.result===true}catch{return false}}
function dispose(){if(disposed)return;disposed=true;ready=false;revoke();callback=null;try{if(tgBack){tgBack.hide();tgBack.offClick?.(dispatchBack)}}catch{};win.removeEventListener?.('pagehide',hide);win.removeEventListener?.('pageshow',show);doc?.removeEventListener?.('visibilitychange',visibility)}
return Object.freeze({platform,init,setBackButton,shareAvailable,shareLink,launch,revoke,dispose})}
return Object.freeze({create,publicStartParam})
});

})(ns,undefined,undefined,undefined);

// native-release-entry.js SHA eb9af5f041050dea2c9a54d01dabcaced7fd78cc0e3b9fd989b07587d32ebfd3
(function(window,module,exports,require){
'use strict';
// Rebuilt offline candidate. Private admission MUST stay hard-off pending real
// UI/WebView, document-drain, persistence, legal and staged cutover acceptance.
(function(root,factory){const v=factory(typeof module!=='undefined'?require('./native-account-composition.js'):root.UNINativeAccountComposition,typeof module!=='undefined'?require('./account-contract.js'):root.UNIAccountContract,typeof module!=='undefined'?require('./platform.js'):root.UNINativePlatform,typeof module!=='undefined'?require('./native-public.js'):root.UNINativePublic);if(typeof module!=='undefined')module.exports=v;else root.UNINativeReleaseEntry=v})(typeof window!=='undefined'?window:null,function(C,A,N,P){
 const RELEASE_NATIVE_ENABLED=false, LEGACY_PRIVATE_BUILD=true;
 const FRONT='https://mitrofanovdaniil53-max.github.io',ROOT='/kgeu-telegram-miniapp/',CORE='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev',REMINDERS={tg:'https://kgeu-schedule-bot.2vkv544dmd.workers.dev',vk:'https://kgeu-vk-bot.2vkv544dmd.workers.dev'},uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 const admitted=new WeakSet(),bridges=new WeakMap(),publicControllers=new WeakMap();
 function validEntry(platform,loc){const base=ROOT+(platform==='vk'?'apps/vk/':'');return ['tg','vk'].includes(platform)&&loc?.origin===FRONT&&[base,base+'index.html'].includes(loc.pathname)}
 // TG bytes were not retained across workspace reset; use exact previously
 // verified SRI at official URL, failing closed if CDN content changes. VK bytes
 // are restored and SHA-verified from the reviewed Library package.
 const vendors={tg:{file:'https://telegram.org/js/telegram-web-app.js',integrity:'sha256-uqeIpvaG9CONsbgs6OdkcJMK90EbGLUh67laLBSAomc='},vk:{file:'vendor/vk-bridge-3.1.0.min.js',integrity:'sha256-cVwx+HlDhqVwF4bmej2dJEiQrEPjTnoWqHGw6vPQH5c='}};
 const sdkPresent=(platform,win)=>platform==='tg'?typeof win.Telegram?.WebApp?.ready==='function':typeof (win.vkBridge||win.VKBridge)?.send==='function';
 function sdkReady(platform,win){const vendor=vendors[platform];if(!vendor||!validEntry(platform,win.location)||typeof win.document?.createElement!=='function')return Promise.resolve(false);
  return new Promise(resolve=>{let settled=false,script=win.document.createElement('script'),timer;const finish=ok=>{if(settled)return;settled=true;win.clearTimeout(timer);script.onload=script.onerror=null;if(!ok)script.remove();resolve(ok)};script.src=vendor.file;script.integrity=vendor.integrity;script.crossOrigin='anonymous';script.referrerPolicy='no-referrer';script.onload=()=>finish(sdkPresent(platform,win));script.onerror=()=>finish(false);timer=win.setTimeout(()=>finish(false),2500);win.document.head.append(script)});
 }
 function sharedFor(platform,win,marker){if(marker!==platform||!validEntry(platform,win?.location)||!N)return null;const prior=bridges.get(win);if(prior)return prior.platform===platform?prior:null;const callbacks=new Set(),base=N.create({platform,win,requireFreshTgFragment:platform==='tg',onInvalidated:()=>{for(const f of [...callbacks])try{f()}catch{}}});let initializing=null;
  const bridge=Object.freeze({...base,init(){if(!initializing)initializing=(async()=>await sdkReady(platform,win)?base.init():false)();return initializing}});
  const shared=Object.freeze({platform,bridge,subscribeInvalidation(fn){if(typeof fn!=='function')throw Error('invalid listener');callbacks.add(fn);return()=>callbacks.delete(fn)}});bridges.set(win,shared);return shared}
 function createPublic({platform,win,marker}={}){const shared=sharedFor(platform,win,marker);if(!shared||!P)return Object.freeze({init:async()=>false,available:()=>false,share:async()=> 'unavailable',updateBack(){}});const prior=publicControllers.get(win);if(prior)return prior;const api=P.create({platform,marker,document:win.document,win,bridge:shared.bridge,navigator:win.navigator});publicControllers.set(win,api);return api}
 function route(platform,url,method){let u;try{u=new URL(url)}catch{return false}if(!['tg','vk'].includes(platform)||u.href!==url||u.username||u.password||u.hash)return false;
  if(u.origin===CORE){if(u.pathname==='/api/account/me/v2')return method==='GET'&&!u.search;if(u.pathname==='/api/sync/v2')return method==='POST'&&!u.search||method==='GET'&&(!u.search||/^\?knownRevision=[1-9]\d{0,15}$/.test(u.search)&&Number.isSafeInteger(Number(u.searchParams.get('knownRevision'))));return !u.search&&(['/api/account/link-code/v2','/api/account/link/v2','/api/account/link-receipt/v2'].includes(u.pathname)&&method==='POST'||u.pathname==='/api/account/enrollment/v2'&&['GET','POST'].includes(method))}
  if(u.origin===REMINDERS[platform]&&u.pathname==='/api/reminders')return ['GET','POST'].includes(method)&&!u.search||method==='DELETE'&&u.searchParams.size===1&&u.searchParams.has('id')&&uuid.test(u.searchParams.get('id'))&&u.search==='?id='+u.searchParams.get('id');return false}
 function requestGuard(platform,dispatch,live=()=>true){if(typeof dispatch!=='function')throw Error('request unavailable');return async(url,o)=>{
  if(!live()||!route(platform,url,o?.method)||o.credentials!=='omit'||o.mode!=='cors'||o.cache!=='no-store'||o.redirect!=='error'||o.referrerPolicy!=='no-referrer'||o.signal?.aborted)throw Error('native request denied');
  const h=new Headers(o.headers),auth=platform==='tg'?'x-telegram-init-data':'x-vk-launch-params',allow=new Set(['accept',auth,'content-type','x-uni-expected-account','x-uni-expected-provider','x-uni-expected-provider-user','x-uni-expected-binding']),proof=h.get(auth);
  if(!proof||proof.length>16384||/[\x00-\x1f\x7f]/.test(proof)||h.get('accept')!=='application/json'||[...h.keys()].some(k=>!allow.has(k)))throw Error('native headers denied');
  const write=o.method==='POST';if(write?(h.get('content-type')!=='application/json'||typeof o.body!=='string'||new TextEncoder().encode(o.body).length>1200000):o.body!==undefined||h.has('content-type'))throw Error('native body denied');
  const expected=['x-uni-expected-account','x-uni-expected-provider','x-uni-expected-provider-user','x-uni-expected-binding'],present=expected.filter(k=>h.has(k));if(present.length&&(present.length!==4||!/^((tg|vk):[1-9]\d{0,19})$/.test(h.get(expected[0]))||h.get(expected[1])!==(platform==='tg'?'telegram':'vk')||!/^[1-9]\d{0,19}$/.test(h.get(expected[2]))||!/^\d{1,16}$/.test(h.get(expected[3]))))throw Error('native bound headers denied');
  if(!live()||o.signal?.aborted)throw Error('native request denied');return dispatch(url,{method:o.method,headers:h,body:o.body,credentials:'omit',mode:'cors',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:o.signal});
 }}
 function groupProof(currentGroup,currentAdmission){let selected=null,proof=null,admission=null;const clear=()=>{selected=null;proof=null;admission=null};const current=()=>typeof currentAdmission==='function'?currentAdmission():null;return Object.freeze({clear,commit(g){clear();if(g&&Number.isSafeInteger(current())&&typeof currentGroup==='function'&&/^[1-9]\d{0,9}$/.test(String(g.id))){selected=Number(g.id);admission=current();proof=Object.freeze({})}},current(){return proof&&current()===admission&&String(currentGroup())===String(selected)?{activeGroupId:selected,selectionProof:proof}:null},verify(p,id,owner){return p===proof&&!!proof&&id===selected&&current()===admission&&String(currentGroup())===String(selected)&&!!owner?.accountId}})}
 function documentLease(locks){let held=false,release=null,requesting=null,generation=0;return Object.freeze({held:()=>held,acquire(){if(held)return Promise.resolve(true);if(requesting)return requesting;if(typeof locks?.request!=='function')return Promise.resolve(false);const e=++generation;requesting=new Promise(resolve=>{let settled=false;const finish=v=>{if(!settled){settled=true;resolve(v)}};Promise.resolve(locks.request('uni-native-document-owner-v1',{mode:'exclusive',ifAvailable:true},lock=>{if(!lock||e!==generation){finish(false);return null}held=true;finish(true);return new Promise(r=>{release=()=>{held=false;release=null;r()}})})).catch(()=>finish(false));}).finally(()=>{requesting=null});return requesting},release(){generation++;release?.()}})}
 const locked=()=>Object.freeze({adapter:null,capabilities:Object.freeze({mode:'locked'}),init:async()=>false,lock(){},dispose(){}});
 // Distinct compatibility path; old RELEAS E_NATIVE_ENABLED stays false.
 function legacyPrivatePorts({platform,win,marker}={}){
  if(!LEGACY_PRIVATE_BUILD||!validEntry(platform,win?.location)||win.isSecureContext!==true||marker!==platform||typeof win.navigator?.locks?.request!=='function')return null;
  const shared=sharedFor(platform,win,marker),lease=documentLease(win.navigator.locks);if(!shared)return null;
  return Object.freeze({launch:shared.bridge.launch,init:shared.bridge.init,held:lease.held,acquire:lease.acquire,release:lease.release,subscribeInvalidation:shared.subscribeInvalidation,notificationPermission:null})
 }
 function create({platform,win,marker,onChange=()=>{},verifyProfileSelection=null}={}){
  if(!RELEASE_NATIVE_ENABLED)return locked();
  if(!validEntry(platform,win?.location)||win.isSecureContext!==true||typeof win.fetch!=='function'||typeof win.navigator?.locks?.request!=='function'||marker!==platform)return locked();
  const shared=sharedFor(platform,win,marker),lease=documentLease(win.navigator.locks),writer=A.profileWriterFromLocks(win.navigator.locks);if(!writer||!shared)return locked();let scopedStorage;try{const ls=win.localStorage;scopedStorage={getItem:k=>ls.getItem(k),setItem:(k,v)=>ls.setItem(k,v)}}catch{return locked()}
  const capabilities=Object.freeze({mode:'verified-native',service:true,sync:true,profile:true,reminders:true,link:true,reconcile:true,enrollment:true});admitted.add(capabilities);
  const c=C.create({mode:'verified-native',platform,win,sharedBridge:shared,storage:scopedStorage,request:requestGuard(platform,win.fetch.bind(win),()=>lease.held()&&win.document.visibilityState!=='hidden'),profileWriter:writer,verifyProfileSelection,capabilities,onChange,watch:(fn,ms)=>{const t=win.setInterval(fn,ms);return()=>win.clearInterval(t)}});
  const adapter={...c.adapter};for(const name of ['authenticate','prepareEnrollment']){const fn=adapter[name]||c.unlock;adapter[name]=async(...args)=>{if(!await lease.acquire())return {ok:false,reason:'document_owner_hold'};return fn(...args)}}
  function lock(){c.lock();lease.release()}
  adapter.logout=lock;const visible=()=>{if(win.document.visibilityState==='hidden')lock()};win.addEventListener('pagehide',lock);win.document.addEventListener('visibilitychange',visible);
  return Object.freeze({adapter:Object.freeze(adapter),capabilities,init:c.init,lock,dispose(){lock();c.dispose();win.removeEventListener('pagehide',lock);win.document.removeEventListener('visibilitychange',visible)}})
 }
 return Object.freeze({create,createPublic,legacyPrivatePorts,validEntry,route,requestGuard,groupProof,documentLease,isBridge:(shared,win,platform)=>bridges.get(win)===shared&&shared?.platform===platform,isCapability:v=>admitted.has(v),releaseEnabled:()=>RELEASE_NATIVE_ENABLED});
});

})(ns,undefined,undefined,undefined);
'use strict';
(function(root){function fixture(platform){const label=platform==='tg'?'TG':'VK',provider=platform==='tg'?'telegram':'vk',user=platform==='tg'?'900000000001':'900000000002',metadata={ok:true,protocolVersion:1,status:'existing',accountId:platform+':'+user,provider,providerUserId:user,bindingVersion:1,linkedProviders:[provider],source:'canonical',found:true,revision:7,updatedAt:1000,schemaVersion:4};const raw=JSON.stringify({envelopeVersion:1,serviceData:{version:4,schemaVersion:4,updatedAt:1000,tasks:[{id:'synthetic-'+label,title:'СИНТЕТИЧЕСКАЯ задача '+label,dueDate:'2027-01-02',subject:'',note:'',done:false}],deadlines:[],events:[],hostel:{totalGoal:250,adminGoal:100,socialGoal:150,work:[],social:[]},reminders:{enabled:false,taskDays:1,deadlineDays:1,eventDays:1}},personalData:{version:1,notes:{математика:'СИНТЕТИЧЕСКИЙ архив '+label,'group:42::математика':'СИНТЕТИЧЕСКАЯ заметка '+label},updatedAt:1000},profileData:{settings:{theme:'dark'},fixture:'READ_ONLY'}});return Object.freeze({metadata,raw})}function check(platform,value,state){if(!['tg','vk'].includes(platform)||!value||typeof value!=='object'||Array.isArray(value))return false;const {metadata,raw}=fixture(platform),wanted=state?{...metadata,stateRaw:raw}:metadata;return Object.keys(value).length===Object.keys(wanted).length&&Object.keys(wanted).every(k=>Object.hasOwn(value,k)&&JSON.stringify(value[k])===JSON.stringify(wanted[k]))}const api=Object.freeze({fixture,check});if(typeof module!=='undefined')module.exports=api;else Object.defineProperty(root,'UNIOwnerCanaryContract',{value:api,writable:false,configurable:false})})(window);

if(!Object.hasOwn(host,'UNIOwnerFinalNative'))Object.defineProperty(host,'UNIOwnerFinalNative',{value:Object.freeze({ports:(platform,win)=>ns.UNINativeReleaseEntry.legacyPrivatePorts({platform,win,marker:platform})}),writable:false,configurable:false});
})(window);
