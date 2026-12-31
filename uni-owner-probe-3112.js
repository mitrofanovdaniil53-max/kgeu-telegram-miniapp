'use strict';
// Separate owner canary UI helper; no account activation, no storage, no automatic fetch.
(function(root,factory){const v=factory();if(typeof module!=='undefined')module.exports=v;else root.UNINativeProbeClient=v})(typeof window!=='undefined'?window:null,function(){
const URL='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/uni-native-probe';
function create({platform,bridge,win,request,gateInput,onResult=()=>{}}){
 if(!['tg','vk'].includes(platform)||bridge?.platform!==platform||typeof bridge?.launch?.acquire!=='function'||typeof bridge?.launch?.current!=='function'||typeof request!=='function'||!gateInput||typeof win?.AbortController!=='function')throw Error('configuration');
 let current=null;
 const cancel=()=>{current?.abort();current=null;gateInput.value='';};
 win.addEventListener?.('pagehide',cancel);win.document?.addEventListener?.('visibilitychange',()=>{if(win.document.visibilityState==='hidden')cancel()});
 async function check(event){
  if(event?.isTrusted!==true||current||win.document?.visibilityState!=='visible')return false;
  const gate=gateInput.value;gateInput.value='';if(!/^[A-Za-z0-9_-]{43,128}$/.test(gate||''))return false;
  const ctl=new win.AbortController();current=ctl;
  try{
   const proof=await bridge.launch.acquire({signal:ctl.signal});if(!proof||ctl.signal.aborted||current!==ctl||!bridge.launch.current(proof.generation)||typeof proof.signedLaunch!=='string')throw Error('invalid_native');
   const h={'X-UNI-Native-Probe':gate,[platform==='tg'?'X-Telegram-Init-Data':'X-VK-Launch-Params']:proof.signedLaunch};
   const r=await request(URL,{method:'POST',headers:h,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctl.signal});
   if(!r.ok||ctl.signal.aborted||current!==ctl||!bridge.launch.current(proof.generation))return false;
   const body=await r.json();if(ctl.signal.aborted||current!==ctl||!bridge.launch.current(proof.generation)||!body||Object.keys(body).length!==2||body.provider!==(platform==='tg'?'telegram':'vk')||body.verified!==true)return false;
   try{onResult(Object.freeze({provider:body.provider,verified:true}))}catch{};return true
  }catch{return false}finally{if(current===ctl)current=null}
 }
 return Object.freeze({check,cancel});
}
// Owner-only local setup helper. No fetch, no storage, no logging. Publish neither gate nor native ID.
const TE=new TextEncoder(),hex=x=>Array.from(new Uint8Array(x),b=>b.toString(16).padStart(2,'0')).join(''),gateRE=/^[A-Za-z0-9_-]{43,128}$/,id=/^[1-9]\d{0,19}$/;
function randomGate({crypto,event}){
 if(event?.isTrusted!==true||typeof crypto?.getRandomValues!=='function')return null;
 const b=crypto.getRandomValues(new Uint8Array(32));let raw='';for(const v of b)raw+=String.fromCharCode(v);
 return btoa(raw).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')
}
async function deriveOwnerTag({platform,bridge,win,gateInput,event}){
 if(event?.isTrusted!==true||!['tg','vk'].includes(platform)||bridge?.platform!==platform||win.document?.visibilityState!=='visible'||!gateInput)return null;
 const gate=gateInput.value;gateInput.value='';if(!gateRE.test(gate||''))return null;
 try{
  const proof=await bridge.launch.acquire();if(!proof||!bridge.launch.current(proof.generation)||typeof proof.signedLaunch!=='string'||proof.signedLaunch.length>16384)return null;
  const p=new URLSearchParams(proof.signedLaunch),keys=[...p.keys()];if(keys.length!==new Set(keys).size)return null;
  let userId;const provider=platform==='tg'?'telegram':'vk';
  if(platform==='tg'){const u=JSON.parse(p.get('user')||'null');if(!Number.isSafeInteger(u?.id)||u.id<=0||!p.has('hash'))return null;userId=String(u.id)}
  else{userId=p.get('vk_user_id');if(!p.has('sign')||!p.has('vk_app_id'))return null}
  if(!id.test(userId||''))return null;
  const key=await win.crypto.subtle.importKey('raw',TE.encode(gate),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const tag=hex(await win.crypto.subtle.sign('HMAC',key,TE.encode('uni-native-probe-owner-v1\0'+provider+'\n'+userId)));
  const gateHash=hex(await win.crypto.subtle.digest('SHA-256',TE.encode('uni-native-probe-gate-v1\0'+gate)));
  if(win.document.visibilityState!=='visible'||!bridge.launch.current(proof.generation))return null;
  return Object.freeze({provider,gateHash,ownerTag:tag,...(platform==='vk'?{publicAppId:p.get('vk_app_id')}:{})})
 }catch{return null}
}
return {create,randomGate,deriveOwnerTag};
});

// Diagnostic owner opt-in only. Ordinary production UI and SDK initialization untouched.
(function(){'use strict';
 const H=window.UNINativeProbeClient,origin='https://mitrofanovdaniil53-max.github.io',base='/kgeu-telegram-miniapp/',path=location.pathname;
 const platform=location.origin===origin&&[base,base+'index.html'].includes(path)?'tg':location.origin===origin&&[base+'apps/vk/',base+'apps/vk/index.html'].includes(path)?'vk':null;
 if(!platform||!H||!window.isSecureContext)return;
 const max=16384,id=/^[1-9]\d{0,19}$/,bad=/[\x00-\x1f\x7f]/,part=x=>{const s=String(x||'').replace(/^[?#]/,'');return s.includes('?')?s.slice(s.indexOf('?')+1):s};
 function uniq(raw){if(!raw||raw.length>max||bad.test(raw)||/%(?![0-9a-f]{2})/i.test(raw))return null;try{decodeURIComponent(raw);const p=new URLSearchParams(raw),seen=new Set();for(const [k,v] of p){if(!k||seen.has(k)||bad.test(k)||bad.test(v))return null;seen.add(k)}return p}catch{return null}}
 function expiry(p,k,ttl){const n=p.get(k),now=Date.now();if(!n||!/^[1-9]\d{0,11}$/.test(n))return 0;const t=Number(n)*1000;return Number.isSafeInteger(t)&&t<=now+60000&&t+ttl>now?t+ttl:0}
 function vkPart(raw){const p=new URLSearchParams(raw),present=p.has('sign')||[...p.keys()].some(k=>k.startsWith('vk_'));if(!present)return null;const q=uniq(raw);if(!q||!id.test(q.get('vk_app_id')||'')||!id.test(q.get('vk_user_id')||'')||!/^[A-Za-z0-9_-]{43}=?$/.test(q.get('sign')||''))return{invalid:true};const expiresAt=expiry(q,'vk_ts',3600000);if(!expiresAt)return{invalid:true};const signedLaunch=new URLSearchParams([...q].filter(([k])=>k==='sign'||k.startsWith('vk_')).sort(([a],[b])=>a<b?-1:a>b?1:0)).toString();return {signedLaunch,expiresAt}}
 function read(){if(document.visibilityState!=='visible'||location.origin!==origin||location.pathname!==path||location.search.length>max||location.hash.length>max)return null;try{
  const t=window.Telegram?.WebApp?.initData||'',v=[vkPart(part(location.search)),vkPart(part(location.hash))].filter(Boolean);
  if(platform==='tg'){if(v.length||typeof t!=='string'||!t||t.length>max||new URLSearchParams(part(location.search)).has('tgWebAppData'))return null;const fragment=uniq(part(location.hash)),p=uniq(t);if(!location.hash.startsWith('#')||fragment?.get('tgWebAppData')!==t||!p||!p.has('user')||!/^[0-9a-f]{64}$/i.test(p.get('hash')||''))return null;const expiresAt=expiry(p,'auth_date',86400000);return expiresAt?{signedLaunch:t,expiresAt}:null}
  if(t||!v.length||v.some(x=>x.invalid||x.signedLaunch!==v[0].signedLaunch))return null;return v[0]
 }catch{return null}}
 // No SDK init calls. Current proof is sampled only after explicit owner action.
 let active=null;function current(){const x=read();if(!x){active=null;return null}if(!active||active.signedLaunch!==x.signedLaunch||active.expiresAt!==x.expiresAt)active={...x,generation:Object.freeze({})};return active}
 const bridge={platform,launch:{acquire({signal}={}){return signal?.aborted?null:current()},current(g){return !!g&&current()?.generation===g}}};
 const endpoint='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/uni-native-probe';let panel=null,gate=null,expiryTimer=null,virtual={value:''},client=null,tagged=false,generation=0;
 function purge(){generation++;active=null;gate=null;virtual.value='';tagged=false;clearTimeout(expiryTimer);client?.cancel()}
 window.addEventListener('pagehide',()=>{purge();panel?.close()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){active=null;virtual.value='';client?.cancel()}});
 function el(tag,text,parent){const n=document.createElement(tag);if(text)n.textContent=text;if(parent)parent.append(n);return n}
 function btn(text,parent,fn){const b=el('button',text,parent);b.type='button';b.style.cssText='display:block;width:100%;margin:8px 0;padding:10px;min-height:44px;border-radius:10px;font:inherit;white-space:normal';b.addEventListener('click',fn);return b}
 function open(){if(panel?.open)return;purge();panel=el('dialog',null,document.body);panel.style.cssText='box-sizing:border-box;max-width:min(360px,calc(100vw - 24px));width:100%;max-height:88vh;overflow:auto;padding:16px;border:1px solid #aaa;border-radius:16px;background:Canvas;color:CanvasText;z-index:2147483647;font:14px/1.4 system-ui';panel.setAttribute('aria-label','Диагностика входа владельца');
  el('h2','Диагностика '+(platform==='tg'?'Telegram':'VK'),panel);el('p','Только для согласованной проверки владельца. Создайте код локально, скопируйте только производные метки оператору, вернитесь сюда и дождитесь разрешения на проверку. Код не отправляйте и не скриньте.',panel);
  const status=el('p','До вашей команды запросов нет.',panel);status.setAttribute('role','status');const input=el('input',null,panel);input.type='password';input.autocomplete='off';input.spellcheck=false;input.placeholder='Или введите свой код (43+ символа)';input.style.cssText='box-sizing:border-box;width:100%;min-height:44px;padding:8px';
  const out=el('textarea',null,panel);out.readOnly=true;out.rows=5;out.style.cssText='box-sizing:border-box;width:100%;font-size:11px;overflow-wrap:anywhere';out.setAttribute('aria-label','Только производные метки');out.hidden=true;
  const copy=btn('Скопировать только метки',panel,async e=>{if(!e.isTrusted||!tagged||!out.value)return;try{await navigator.clipboard.writeText(out.value);status.textContent='Метки скопированы. Дождитесь сообщения оператора.'}catch{out.focus();out.select();status.textContent='Выделены только метки, скопируйте вручную.'}});copy.disabled=true;
  const test=btn('Проверить вход после разрешения',panel,async e=>{if(!e.isTrusted||!tagged||!gate)return;test.disabled=true;const e0=generation;virtual.value=gate;status.textContent='Проверяю…';const ok=await client.check(e);if(e0!==generation)return;purge();copy.disabled=true;status.textContent=ok?'Вход подтверждён: '+(platform==='tg'?'Telegram':'VK')+'. Сообщите оператору результат.':'Вход не подтверждён. Не повторяйте без согласования.'});test.disabled=true;
  client=H.create({platform,bridge,win:window,gateInput:virtual,request:async(u,o)=>{if(u!==endpoint||o.method!=='POST'||o.credentials!=='omit'||o.cache!=='no-store'||o.redirect!=='error'||o.referrerPolicy!=='no-referrer'||!tagged||!gate)throw Error('denied');const ctl=new AbortController(),abort=()=>ctl.abort();o.signal?.addEventListener('abort',abort,{once:true});const timer=setTimeout(abort,10000);try{if(o.signal?.aborted)throw Error('aborted');return await window.fetch(u,{...o,signal:ctl.signal})}finally{clearTimeout(timer);o.signal?.removeEventListener('abort',abort)}}});
  async function derive(e,useInput){if(!e.isTrusted)return;purge();out.value='';out.hidden=true;copy.disabled=true;test.disabled=true;gate=useInput?input.value:H.randomGate({crypto:window.crypto,event:e});input.value='';if(!/^[A-Za-z0-9_-]{43,128}$/.test(gate||'')){purge();status.textContent='Код не принят.';return}const e0=generation;virtual.value=gate;const result=await H.deriveOwnerTag({platform,bridge,win:window,gateInput:virtual,event:e});if(e0!==generation)return;if(!result){purge();status.textContent='Нет текущего подписанного запуска. Откройте UNI заново в приложении.';return}tagged=true;out.value=JSON.stringify(result);out.hidden=false;copy.disabled=false;test.disabled=false;expiryTimer=setTimeout(()=>{purge();copy.disabled=true;test.disabled=true;out.value='';out.hidden=true;status.textContent='Код истёк. Создайте новый только по согласованию.'},600000);status.textContent='Метки готовы. Код хранится только в памяти этой страницы 10 минут. Можно переключиться к оператору и вернуться в эту же открытую страницу.'}
  btn('Создать локальный код и метки',panel,e=>void derive(e,false));btn('Использовать введённый код',panel,e=>void derive(e,true));btn('Закрыть диагностику',panel,()=>panel.close());panel.addEventListener('close',()=>{purge();out.value='';input.value='';panel.remove();panel=null});panel.showModal();
 }
 // Logo is hidden by the current live CSS; title is stable on TG and VK.
 let taps=[];document.addEventListener('click',e=>{if(e.isTrusted!==true||document.visibilityState!=='visible'||!e.target?.closest?.('.topbar .brand h1'))return;const now=performance.now();taps=taps.filter(t=>now-t<=4000);taps.push(now);if(taps.length>=7){taps=[];open()}},true);
})();
