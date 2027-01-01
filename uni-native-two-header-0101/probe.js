'use strict';
(function(){
function createDifferentialProbe(win){
 const FRONT='https://mitrofanovdaniil53-max.github.io',PATH='/kgeu-telegram-miniapp/',HEALTH='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/health',TRANSPORT='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/uni-native-ui-canary/v2/transport',SENTINEL='UNI_SYNTHETIC_TRANSPORT_ONLY';
 const allowed=()=>win.isSecureContext===true&&win.location.origin===FRONT&&[PATH,PATH+'index.html'].includes(win.location.pathname)&&win.document.visibilityState==='visible';
 let used=false,cancelled=false,stopCurrent=null;
 const discard=r=>{try{Promise.resolve(r?.body?.cancel?.()).catch(()=>{})}catch{}};
 const cancel=()=>{cancelled=true;stopCurrent?.()};
 const ask=(label,custom)=>new Promise(resolve=>{
  if(cancelled||!allowed()){resolve('H-C');return}
  let ctrl,done=false,timer;const stop=(code,abort=false)=>{if(done)return;done=true;win.clearTimeout(timer);if(stopCurrent===close)stopCurrent=null;if(abort){try{ctrl?.abort()}catch{}}resolve(code)};
  const close=()=>stop('H-C',true);stopCurrent=close;
  try{
   ctrl=new win.AbortController();timer=win.setTimeout(()=>stop('H-'+label+'-T',true),4000);
   const url=custom?TRANSPORT:HEALTH,headers={Accept:'application/json','X-Telegram-Init-Data':SENTINEL};if(custom)headers['X-UNI-Native-UI-Gate']=SENTINEL;
   Promise.resolve(win.fetch(url,{method:'GET',headers,credentials:'omit',mode:'cors',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal})).then(r=>{
    discard(r);if(done)return;if(cancelled||!allowed()){close();return}
    let ok=false;try{ok=r.type==='cors'&&r.status===(custom?204:200)&&r.url===url&&!r.redirected&&(custom?!r.headers.get('X-UNI-Phase1-Canary-Contract')&&!r.headers.get('X-UNI-Phase1-Contract'):/^application\/json(?:;|$)/i.test(r.headers.get('Content-Type')||''))&&/(?:^|,)\s*no-store\s*(?:,|$)/i.test(r.headers.get('Cache-Control')||'')}catch{}
    stop('H-'+label+(ok?'-OK':'-R'));
   },()=>{if(!done)stop('H-'+label+'-F')});
  }catch{stop('H-'+label+'-F')}
 });
 return Object.freeze({cancel,async run(event){if(event?.isTrusted!==true||used||!allowed()||cancelled)return Object.freeze(['H-C']);used=true;const a=await ask('1',false);if(cancelled||!allowed()||a==='H-C')return Object.freeze([a]);const b=await ask('2',true);return Object.freeze([a,b])}})
}

const valid=()=>window.isSecureContext===true&&location.origin==='https://mitrofanovdaniil53-max.github.io'&&['/kgeu-telegram-miniapp/','/kgeu-telegram-miniapp/index.html'].includes(location.pathname)&&document.visibilityState==='visible';
if(!valid())return;
let ticks=[],active=null,used=false;
function close(){const c=active;active=null;if(!c)return;c.probe?.cancel();c.dialog.remove()}
function open(){
 if(active||used||!valid()||!document.body)return;
 const dialog=document.createElement('dialog'),c={dialog,probe:null};active=c;
 dialog.style.cssText='box-sizing:border-box;width:min(470px,calc(100vw - 20px));max-width:calc(100vw - 20px);padding:16px;background:Canvas;color:CanvasText;border:1px solid #aaa;border-radius:12px';
 const el=(name,value)=>{const a=document.createElement(name);a.textContent=value;dialog.append(a);return a};
 el('h2','Проверка маршрута UNI · TG');el('p','Два запроса без авторизации, аккаунта и личных данных.');
 const out=el('pre','Готово к проверке.');out.setAttribute('role','status');out.style.whiteSpace='pre-wrap';
 const run=el('button','Проверить связь');run.type='button';run.style.cssText='display:block;width:100%;margin:12px 0;min-height:44px;font:inherit';
 const end=el('button','Закрыть');end.type='button';end.style.cssText=run.style.cssText;
 end.addEventListener('click',e=>{if(e.isTrusted)close()});dialog.addEventListener('close',()=>{if(active===c)close()});dialog.addEventListener('cancel',()=>{if(active===c)close()});
 run.addEventListener('click',async e=>{if(e.isTrusted!==true||active!==c||used||!valid())return;used=true;run.disabled=true;c.probe=createDifferentialProbe(window);out.textContent='Проверяю…';let result;try{result=await c.probe.run(e)}catch{result=['H-C']}if(active===c&&valid())out.textContent=Array.isArray(result)&&result.length<=2&&result.every(x=>/^H-(?:C|[12]-(?:OK|F|R|T))$/.test(x))?result.join(' / '):'H-C'});
 document.body.append(dialog);try{dialog.showModal()}catch{close()}
}
window.addEventListener('pagehide',close);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'){ticks=[];close()}});
document.addEventListener('click',e=>{if(e.isTrusted!==true||!valid()||used||!e.target?.closest?.('.topbar .brand h1'))return;const now=performance.now();ticks=ticks.filter(t=>now-t<=4000);ticks.push(now);if(ticks.length>=7){ticks=[];open()}},true);
})();
