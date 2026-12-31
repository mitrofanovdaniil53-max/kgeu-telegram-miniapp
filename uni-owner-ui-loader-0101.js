'use strict';
// OFFLINE SPECIMEN. Never included by normal or candidate HTML. Future enable
// requires separately reviewed temporary Pages/Worker changes and owner gate.
(function(){
 const OWNER_UI_CANARY_ENABLED=true;
 if(!OWNER_UI_CANARY_ENABLED)return;
 const origin='https://mitrofanovdaniil53-max.github.io',root='/kgeu-telegram-miniapp/',path=location.pathname,platform=location.origin===origin&&[root,root+'index.html'].includes(path)?'tg':location.origin===origin&&[root+'apps/vk/',root+'apps/vk/index.html'].includes(path)?'vk':null;
 if(!platform||!window.isSecureContext)return;
 const endpoint='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev/api/uni-native-ui-canary/v1',integrity='sha256-epFV2CjdJ9YqCTx9UjHmsSAwfPie/0PNRDjbKKgJotM=';let ticks=[],prep=null,gate=null,deadline=0,tagged=false,timer=null,loading=null,mounted=null,sessionWipe=null;
 function purge(){gate=null;deadline=0;tagged=false;if(timer!==null){clearTimeout(timer);timer=null}}
 function closePrep(){const dialog=prep,instance=mounted,wipe=sessionWipe;prep=null;mounted=null;sessionWipe=null;purge();wipe?.();try{instance?.dispose()}catch{}dialog?.remove()}
 window.addEventListener('pagehide',closePrep);
 document.addEventListener('visibilitychange',()=>{if(mounted&&document.visibilityState==='hidden')closePrep()});
 function bundle(){if(loading)return loading;loading=new Promise(resolve=>{const s=document.createElement('script');let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(t);s.onload=s.onerror=null;if(!ok)s.remove();resolve(ok)};s.src='/kgeu-telegram-miniapp/uni-owner-ui-bundle-0101.js';s.integrity=integrity;s.crossOrigin='anonymous';s.referrerPolicy='no-referrer';s.onload=()=>finish(typeof window.UNINativeOwnerUI?.mount==='function');s.onerror=()=>finish(false);const t=setTimeout(()=>finish(false),3000);document.head.append(s)});return loading}
 function el(tag,text,parent){const x=document.createElement(tag);if(text)x.textContent=text;if(parent)parent.append(x);return x}function button(text,parent,fn){const b=el('button',text,parent);b.type='button';b.style.cssText='display:block;width:100%;margin:8px 0;min-height:44px;font:inherit';b.addEventListener('click',fn);return b}
 async function open(){if(prep||document.visibilityState!=='visible')return;if(!await bundle()||document.visibilityState!=='visible')return;purge();prep=el('dialog',null,document.body);prep.style.cssText='max-width:min(360px,calc(100vw - 24px));max-height:85vh;overflow:auto;padding:16px;background:Canvas;color:CanvasText;border:1px solid #aaa;border-radius:12px';el('h2','Диагностика новой версии · '+platform.toUpperCase(),prep);el('p','Создайте локальный код и отправьте оператору только производные метки. Код не отправляйте. После согласования начните проверку синтетической копии.',prep);const status=el('p','До вашей команды подписанных запросов нет.',prep),out=el('textarea',null,prep);out.readOnly=true;out.hidden=true;out.rows=5;out.style.width='100%';
 const copy=button('Скопировать только метки',prep,async e=>{if(!e.isTrusted||!tagged)return;try{await navigator.clipboard.writeText(out.value);status.textContent='Метки скопированы. Дождитесь оператора.'}catch{out.focus();out.select()}});copy.disabled=true;
 const start=button('Открыть тест после разрешения',prep,e=>{
  if(!e.isTrusted||!tagged||!gate||Date.now()>=deadline||!prep||mounted)return;
  if(document.visibilityState!=='visible'){status.textContent='Диагностика: страница не видна (M0). Запросов не было.';purge();start.disabled=true;return}
  // Keep the SAME modal top layer. The original disappears before mount
  // returns/throws, making all client-side failures silent.
  let secret=gate;const until=deadline,dialog=prep,previous=[...dialog.children];purge();start.disabled=true;copy.disabled=true;out.value='';out.hidden=true;
  const host=el('div',null,dialog);host.dataset.uniOwnerCanary='1';host.close=()=>{if(prep===dialog&&mounted)closePrep()};host.style.cssText='display:block;width:100%;min-width:0;max-width:100%;min-height:180px;overflow:auto;box-sizing:border-box;background:Canvas;color:CanvasText';
  let secretTimer=null;const wipe=()=>{secret=null;if(secretTimer!==null){clearTimeout(secretTimer);secretTimer=null}},take=()=>{const v=Date.now()<until?secret:null;wipe();return v};secretTimer=setTimeout(wipe,Math.max(0,until-Date.now()));sessionWipe=wipe;
  const dispatch=(url,o)=>{if(![endpoint+'/me',endpoint+'/sync'].includes(url)||o?.method!=='GET'||o.credentials!=='omit'||o.mode!=='cors'||o.cache!=='no-store'||o.redirect!=='error'||o.referrerPolicy!=='no-referrer'||o.body!==undefined||document.visibilityState!=='visible')throw Error('owner canary route denied');return fetch(url,o)};
  // Diagnostic phase codes only; never show exception message, proof or gate.
  let phase='M1';try{
   if(typeof host.attachShadow!=='function'){phase='M2';throw Error('unsupported')}
   phase='M3';const x=window.UNINativeOwnerUI.mount({mode:'sealed-owner-readonly-test',platform,win:window,host,dispatch,takeGate:take,clearGate:wipe});
   if(!x||typeof x.dispose!=='function'){phase='M4';throw Error('mount unavailable')}
   mounted=x;phase='M5';if(document.visibilityState!=='visible'||prep!==dialog||!dialog.isConnected){throw Error('stale')}
   // No network until the separate explicit signed-enter button in bundle.
   dialog.style.cssText='box-sizing:border-box;width:min(460px,calc(100vw - 20px));max-width:calc(100vw - 20px);max-height:85vh;overflow:auto;padding:12px;background:Canvas;color:CanvasText;border:1px solid #aaa;border-radius:12px';
   for(const node of previous)node.remove();
   const close=button('Закрыть диагностику',dialog,closePrep);close.style.cssText='display:block;width:100%;margin:12px 0 0;min-height:44px;font:inherit';
  }catch{const instance=mounted;mounted=null;try{instance?.dispose()}catch{}wipe();sessionWipe=null;host.remove();if(prep===dialog&&dialog.isConnected){status.textContent='Диагностика: окно не открыто ('+phase+'). Подписанных запросов не было. Создайте новые метки после согласования.'}}
 });start.disabled=true;
 button('Создать локальный код и метки',prep,async e=>{if(!e.isTrusted)return;purge();out.value='';out.hidden=true;copy.disabled=true;start.disabled=true;const candidate=window.UNINativeOwnerUI.generateGate(window,e);if(!candidate){status.textContent='Код не создан.';return}const result=await window.UNINativeOwnerUI.deriveTags({platform,win:window,gate:candidate,event:e});if(!result||!prep||document.visibilityState!=='visible'){status.textContent='Текущий подписанный запуск не подтверждён.';return}gate=candidate;deadline=Date.now()+600000;tagged=true;out.value=JSON.stringify(result);out.hidden=false;copy.disabled=false;start.disabled=false;timer=setTimeout(()=>{purge();copy.disabled=true;start.disabled=true;out.value='';out.hidden=true;status.textContent='Код истёк.'},600000);status.textContent='Метки готовы. Код хранится только в памяти этой страницы 10 минут.'});
 button('Отмена',prep,closePrep);const dialog=prep;dialog.addEventListener('close',()=>{if(prep===dialog)closePrep()});dialog.showModal();
 }
 document.addEventListener('click',e=>{if(e.isTrusted!==true||document.visibilityState!=='visible'||!e.target?.closest?.('.topbar .brand h1'))return;const now=performance.now();ticks=ticks.filter(t=>now-t<=4000);ticks.push(now);if(ticks.length>=7){ticks=[];void open()}},true);
})();
