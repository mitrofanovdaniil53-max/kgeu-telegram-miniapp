'use strict';
function createHealthProbe(win,platform){
 const FRONT='https://mitrofanovdaniil53-max.github.io',PATH='/kgeu-telegram-miniapp/uni-health-check-0101/',URL='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/health',SENTINEL='UNI_SYNTHETIC_PROBE_ONLY';
 const allowed=()=>['tg','vk'].includes(platform)&&win.isSecureContext===true&&win.location.origin===FRONT&&[PATH,PATH+'index.html'].includes(win.location.pathname)&&win.document.visibilityState==='visible';
 let used=false,cancelled=false,stopCurrent=null;
 const discard=r=>{try{Promise.resolve(r?.body?.cancel?.()).catch(()=>{})}catch{}};
 const cancel=()=>{cancelled=true;stopCurrent?.()};
 const ask=(label,custom)=>new Promise(resolve=>{
  if(cancelled||!allowed()){resolve('H-C');return}
  let ctrl,done=false,timer;const stop=(code,abort=false)=>{if(done)return;done=true;win.clearTimeout(timer);if(stopCurrent===close)stopCurrent=null;if(abort){try{ctrl?.abort()}catch{}}resolve(code)};
  const close=()=>stop('H-C',true);stopCurrent=close;
  try{
   ctrl=new win.AbortController();timer=win.setTimeout(()=>stop('H-'+label+'-T',true),4000);
   const headers={Accept:'application/json'};if(custom)headers[platform==='tg'?'X-Telegram-Init-Data':'X-VK-Launch-Params']=SENTINEL;
   Promise.resolve(win.fetch(URL,{method:'GET',headers,credentials:'omit',mode:'cors',cache:'default',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal})).then(r=>{
    discard(r);if(done)return;if(cancelled||!allowed()){close();return}
    let ok=false;try{ok=r.type==='cors'&&r.status===200&&r.url===URL&&!r.redirected&&/^application\/json(?:;|$)/i.test(r.headers.get('Content-Type')||'')&&/(?:^|,)\s*no-store\s*(?:,|$)/i.test(r.headers.get('Cache-Control')||'')}catch{}
    stop('H-'+label+(ok?'-OK':'-R'));
   },()=>{if(!done)stop('H-'+label+'-F')});
  }catch{stop('H-'+label+'-F')}
 });
 return Object.freeze({cancel,async run(event){if(event?.isTrusted!==true||used||!allowed()||cancelled)return Object.freeze(['H-C']);used=true;const a=await ask('S',false);if(cancelled||!allowed()||a==='H-C')return Object.freeze([a]);const b=await ask('P',true);return Object.freeze([a,b])}})
}
if(typeof module==='object'&&module.exports){module.exports={createHealthProbe}}else{
 (()=>{const btn=document.getElementById('run'),choice=document.getElementById('platform'),out=document.getElementById('result');let probe=null,used=false;const cancel=()=>{probe?.cancel();if(used)out.textContent='H-C';};document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible')cancel()});window.addEventListener('pagehide',cancel);btn.addEventListener('click',async e=>{if(used||!e.isTrusted)return;used=true;btn.disabled=true;choice.disabled=true;probe=createHealthProbe(window,choice.value);out.textContent='Проверяю…';const result=await probe.run(e);if(document.visibilityState==='visible'&&out.textContent!=='H-C')out.textContent=result.join(' / ')})})();
}
