(function(){'use strict';
const esc=window.UniRc2Renderer.esc;
function presentationMotionKey(route,hostelPanel,calendarMonth,calendarDate,detailSubject,detailGroup){return JSON.stringify([route,...(route==='hostel'?[hostelPanel]:route==='calendar'?[calendarMonth,calendarDate]:route==='subject'?[detailSubject,detailGroup]:[])])}
window.UNIPersonalUI=function({app,adapter,getGroup,getSubjects,getLessons,getObservedLessons=null,today,refresh,onPresentationChange=()=>{},capabilities,getProfileSelection=()=>null,reminderFixture=false,restoreFixture=false,attachmentFixture=false,linkFixture=false,enrollmentFixture=false,platform,localCommitMode='sync'}){
 const Routes=window.UNIPersonalRoutes,cap=Routes.capabilityContext(capabilities,{sync:restoreFixture,restore:restoreFixture,attachments:attachmentFixture,reminders:reminderFixture,link:linkFixture,enrollment:enrollmentFixture});
 const legacyFeatures=cap.legacyFeatures===true,legacyReview=cap.legacyLinkReview===true,legacyProfile=cap.legacyProfile===true,linkCodeValid=x=>new RegExp('^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{'+(legacyFeatures?8:10)+'}$').test(x);
 const real=cap.mode==='verified-native',label=(test,actual)=>real?actual:test;
 if(!cap.service)adapter=null;
 const signedAdapter=adapter,deviceAllowed=real&&platform==='vk'&&cap.deviceOnly===true&&!!signedAdapter?.deviceUi;let deviceMode=false,deviceBusy=false,deviceReview=null,deviceState='idle',deviceMessage='';const isDevice=()=>deviceMode&&adapter===signedAdapter?.deviceUi&&adapter?.status?.().localOk===true;
 const syncEnabled=cap.sync&&typeof adapter?.sync==='function',profileEnabled=cap.profile&&typeof adapter?.prepareProfilePatch==='function'&&typeof adapter?.commitProfilePatch==='function';
 let profileEpoch=0,profileMessage='',profileBusy=false;let hostelPanel='overview',calendarDate=today(),calendarMonth=calendarDate.slice(0,7);
 let reminderEpoch=0,reminderView=null,restoreEpoch=0,restoreView=null,restoreTicket=null;
 const restoreEnabled=cap.restore&&typeof adapter?.prepareRestore==='function'&&typeof adapter?.exportRestoreFile==='function'&&typeof adapter?.commitRestore==='function';
 let admissionEpoch=null;let reportEpoch=0,reportDialog=null,linkEpoch=0,linkView=null,reconcileTicket=null,conflictEpoch=0,conflictView=null,conflictTicket=null,enrollmentEpoch=0,enrollmentView=null,enrollmentTicket=null;const linkEnabled=cap.link&&typeof adapter?.linkOperation==='function',enrollmentEnabled=cap.enrollment&&typeof adapter?.prepareEnrollment==='function';
 function clearConflict(){conflictEpoch++;if(conflictTicket)adapter?.cancelSyncConflict?.(conflictTicket);conflictTicket=null;conflictView=null}
 function clearReconcile(){if(reconcileTicket){if(legacyReview)adapter?.cancelLegacyLinkReview?.(reconcileTicket);else adapter?.cancelLinkReconcile?.(reconcileTicket)}reconcileTicket=null}
 function clearEnrollment(){enrollmentEpoch++;if(enrollmentTicket)adapter?.cancelEnrollment?.(enrollmentTicket);enrollmentTicket=null;enrollmentView=null}
 let route='home',filter='all',query='',subject='',detailSubject='',detailGroup='',noSubject=false,message='',form=null,syncMessage='',syncEpoch=0,attachmentEpoch=0,attachmentDraft=null,attachmentState='empty';
 // Explicit test-only durable local commit port. Exact old synchronous fixture
 // path remains synchronous, no new browser storage or effect APIs here.
 const asyncRequested=localCommitMode==='verified-native-async-durable'||typeof adapter?.localMutationScope==='function',asyncLocal=localCommitMode==='verified-native-async-durable'&&real&&typeof adapter?.localMutationScope==='function'&&typeof adapter?.localMutationStatus==='function'&&typeof adapter?.reconcileLocalMutation==='function';
 let localPending=null,localHold=null,localViewEpoch=0;const localDisabled=new WeakSet();
 const localScope=()=>{try{return asyncLocal?adapter.localMutationScope():null}catch{return null}};
 const localStatus=()=>{try{return asyncLocal?adapter.localMutationStatus():null}catch{return null}};
 const localBlocked=()=>{if(asyncRequested&&!asyncLocal)return true;if(!asyncLocal)return false;const scope=localScope(),s=localStatus();return !scope||!!localPending||localHold===scope||s?.state!=='ready'};
 const safeNav=new Set(['study','home','hostel','reminders','calendar','data','sync','profile','hostel-overview','hostel-admin','hostel-social','hostel-history','calendar-prev','calendar-next']);
 // Read-only navigation is harmless; recovery controls are not generic bypasses.
 const recoveryActions=new Set(['native-login','native-logout','enroll-prepare','enroll-confirm','enroll-cancel','enroll-login','sync-preview','conflict-prepare','conflict-commit','conflict-cancel','conflict-export-local','conflict-export-cloud','link-reauth','link-reconcile','link-reconcile-confirm','link-reconcile-cancel','legacy-review-prepare','legacy-review-accept','legacy-review-export','legacy-review-export-old-local','legacy-review-export-new-local','legacy-review-cancel','local-reconcile','device-enter','device-start-empty','device-review','device-primary','device-cache','device-accept','device-cancel','device-exit','device-export']);
 const readOnlyNav=(a,b)=>safeNav.has(a)||(!a&&!!(b?.dataset?.pSubject||b?.dataset?.pDate||b?.dataset?.pFilter));
 const statusNow=()=>{try{return adapter?.status?.()||{}}catch{return {}}};
 const check=id=>app.querySelector(id)?.checked===true;
 const currentChoice=()=>app.querySelector('input[name=p-conflict-choice]:checked')?.value;
 const noLocalWait=()=>{const s=localStatus();return !localPending&&!(localScope()&&localHold===localScope())&&s?.state!=='hold'&&s?.state!=='pending'};
 function recoveryAllowed(a){
  if(typeof a!=='string')return false;
  const s=statusNow(),syncRoute=route==='sync',readyAuth=s.authenticated===true&&s.localOk===true,quiet=!s.busy&&!s.uncertain&&!s.linkHold&&!s.importReview&&noLocalWait();
  if(a.startsWith('device-')){if(!deviceAllowed||deviceBusy||localPending)return false;if(a==='device-enter')return syncRoute&&!deviceMode&&!s.authenticated&&!s.busy&&!s.linkHold;if(a==='device-exit')return deviceMode;if(!isDevice()||!['sync','data'].includes(route))return false;if(a==='device-export')return s.hasLocal===true&&noLocalWait();if(s.hasLocal===true)return false;if(a==='device-review'||a==='device-start-empty')return deviceState==='idle'||deviceState==='error';if(a==='device-primary'||a==='device-cache')return deviceState==='conflict';if(a==='device-cancel')return deviceState==='review'||deviceState==='conflict';if(a==='device-accept')return deviceState==='review'&&!!deviceReview&&check('#p-device-confirm');return false}
  if(a==='native-login')return real&&typeof adapter?.authenticate==='function'&&!s.busy&&!s.linkHold&&!s.importReview&&!readyAuth;
  if(a==='native-logout')return real&&typeof adapter?.logout==='function'&&s.authenticated===true;
  if(a==='local-reconcile'){const sc=localScope();return asyncLocal&&!!sc&&!localPending&&(localHold===sc||localStatus()?.state==='hold')&&typeof adapter?.reconcileLocalMutation==='function'}
  if(a.startsWith('enroll-')){
   if(!enrollmentEnabled||!syncRoute||s.authenticated===true||s.linkHold||s.busy||localPending)return false;
   if(a==='enroll-prepare')return !s.uncertain&&(!enrollmentView||enrollmentView.state==='error')&&typeof adapter?.prepareEnrollment==='function';
   if(a==='enroll-confirm')return !s.uncertain&&enrollmentView?.state==='available'&&!!enrollmentTicket&&check('#p-enroll-confirm')&&typeof adapter?.commitEnrollment==='function';
   if(a==='enroll-cancel')return enrollmentView?.state==='available'&&!!enrollmentTicket;
   if(a==='enroll-login')return ['existing','receipt','pending_review'].includes(enrollmentView?.state)&&typeof adapter?.authenticate==='function';
   return false
  }
  if(a==='sync-preview'){
   // An authenticated account lacking a baseline must be able to read it.
   // Ordinary dirty/manual push remains governed by the durable local gate.
   return syncRoute&&syncEnabled&&readyAuth&&quiet&&!s.initialReview&&typeof adapter?.sync==='function'&&(s.hasLocal===false?s.dirty!==true&&s.manualPush!==true:!localBlocked())
  }
  if(a.startsWith('conflict-')){
   if(!syncRoute||!syncEnabled||!readyAuth||s.hasLocal!==true||s.busy||s.uncertain||s.linkHold||!noLocalWait())return false;
   const compare=s.initialReview===true||typeof syncMessage==='string'&&syncMessage.startsWith('Копии разошлись.')||!!conflictView;
   if(a==='conflict-prepare')return compare&&(!conflictView||conflictView.state==='error')&&typeof adapter?.prepareSyncConflict==='function';
   if(a==='conflict-commit'){const c=currentChoice();return compare&&conflictView?.state==='preview'&&!!conflictTicket&&check('#p-conflict-confirm')&&['local','cloud','merge'].includes(c)&&(c!=='merge'||conflictView.canMerge===true)&&typeof adapter?.commitSyncConflict==='function'}
   if(a==='conflict-cancel')return conflictView?.state==='preview'&&!!conflictTicket;
   if(a==='conflict-export-local'||a==='conflict-export-cloud')return Number.isSafeInteger(s.conflictArchiveCount)&&s.conflictArchiveCount>0&&typeof adapter?.exportLatestSyncConflict==='function';
   return false
  }
  if(a.startsWith('legacy-review-')){
   if(!legacyReview||!syncRoute||s.legacyReviewAvailable!==true||s.busy||localPending)return false;
   if(a==='legacy-review-prepare')return (!linkView||!['running','legacy_review','reconcile_preview'].includes(linkView.state))&&typeof adapter?.prepareLegacyLinkReview==='function';
   if(a==='legacy-review-accept')return linkView?.state==='legacy_review'&&linkView.preview?.canAccept===true&&!!reconcileTicket&&check('#p-legacy-review-confirm')&&typeof adapter?.commitLegacyLinkReview==='function';
   if(a==='legacy-review-cancel')return linkView?.state==='legacy_review'&&!!reconcileTicket;
   if(a==='legacy-review-export')return linkView?.state==='legacy_review'&&!!reconcileTicket&&typeof adapter?.exportLegacyLinkReview==='function';
   if(a==='legacy-review-export-old-local'||a==='legacy-review-export-new-local')return linkView?.state==='legacy_review'&&!!reconcileTicket&&linkView.preview?.localReason===(a.endsWith('old-local')?'old_local_review':'new_local_review')&&typeof adapter?.exportLegacyLinkReview==='function';
   return false
  }
  if(['link-reauth','link-reconcile','link-reconcile-confirm','link-reconcile-cancel'].includes(a)){
   if(legacyFeatures||!linkEnabled||!syncRoute||s.busy||localPending)return false;
   if(a==='link-reauth')return (linkView?.state==='receipt'||s.linkHold===true&&s.reconcileAvailable===true)&&typeof adapter?.authenticate==='function';
   if(a==='link-reconcile')return s.linkHold===true&&s.reconcileAvailable===true&&(!linkView||!['running','legacy_review','reconcile_preview'].includes(linkView.state))&&typeof adapter?.prepareLinkReconcile==='function';
   if(a==='link-reconcile-confirm')return s.linkHold===true&&s.reconcileAvailable===true&&linkView?.state==='reconcile_preview'&&!!reconcileTicket&&check('#p-reconcile-confirm')&&typeof adapter?.commitLinkReconcile==='function';
   if(a==='link-reconcile-cancel')return linkView?.state==='reconcile_preview'&&!!reconcileTicket
  }
  return false
 }
 const reviewAllowed=a=>typeof a==='string'&&a.startsWith('legacy-review-')&&recoveryAllowed(a);
 function paintLocalGate(){if(!asyncRequested)return;const scope=localScope(),status=localStatus();
  const hold=!!scope&&(localHold===scope||status?.state==='hold'),waiting=!!localPending||status?.state==='pending',blocked=!asyncLocal||!scope||waiting||hold;
  app.querySelector('[data-local-commit-gate]')?.remove?.();
  for(const b of app.querySelectorAll('button')){const a=b.dataset?.pAction||b.dataset?.serviceAction;if(recoveryActions.has(a)?!recoveryAllowed(a):blocked&&!readOnlyNav(a,b)){if(!b.disabled){localDisabled.add(b);b.disabled=true}}else if(localDisabled.has(b)){localDisabled.delete(b);b.disabled=false}}
  if(!scope||!waiting&&!hold)return;
  const text=waiting?'Сохраняю локальную запись…':'Результат сохранения не подтверждён. Повтор и отправка заблокированы до проверки.';
  if(typeof app.insertAdjacentHTML==='function')app.insertAdjacentHTML('beforeend','<section class="service-card" data-local-commit-gate><p role="status">'+text+'</p>'+(hold&&!waiting?button('local-reconcile','Проверить сохранение (без повторной записи)'):'')+'</section>');
 }
 function commitLocal(invoke,completed,{opened=null,control=null}={}){
  if(!asyncLocal){const r=invoke();if(r&&typeof r.then==='function'){r.catch?.(()=>{});return true}return completed(r)}
  const scope=localScope();if(localBlocked()||!scope)return true;
  const ticket={scope,view:localViewEpoch,group:String(getGroup().id),presentation:presentationKey(),opened};localPending=ticket;if(control)control.disabled=true;
  const valid=()=>localScope()===scope&&ticket.view===localViewEpoch&&ticket.group===String(getGroup().id)&&ticket.presentation===presentationKey()&&(!opened||form===opened);
  if(opened){const msg=opened.querySelector('#p-form-msg');if(msg)msg.textContent='Сохраняю локальную запись…'}paintLocalGate();
  let pending;try{pending=invoke()}catch{pending=Promise.reject(Error('local commit unknown'))}
  void Promise.resolve(pending).then(r=>settle(r),()=>settle({ok:false,reason:'local_unknown_hold'}));
  function settle(r){if(localPending!==ticket)return;localPending=null;const current=localScope()===scope,known=r?.ok===true&&r.disposition==='committed',rejected=r?.ok===false&&r.disposition==='rejected';
   if(current&&!known&&!rejected)localHold=scope;
   if(!valid()){paintLocalGate();return}const out=known?r:rejected?r:{ok:false,reason:'local_unknown_hold'};
   if(opened&&rejected&&control)control.disabled=false;completed(out);if(opened&&!known)paintLocalGate();
  }
  return true
 }
 async function reconcileLocal(){const scope=localScope();if(!asyncLocal||!scope||localPending||!(localHold===scope||localStatus()?.state==='hold'))return;const ticket={scope,view:localViewEpoch,group:String(getGroup().id),presentation:presentationKey()};localPending=ticket;refresh();let r;try{r=await adapter.reconcileLocalMutation()}catch{r={ok:false}}if(localPending!==ticket)return;localPending=null;if(localScope()!==scope)return;if(r?.ok===true&&['committed','rejected'].includes(r.disposition)&&localStatus()?.state==='ready')localHold=null;else localHold=scope;
  if(ticket.view!==localViewEpoch||ticket.group!==String(getGroup().id)||ticket.presentation!==presentationKey()){paintLocalGate();return;}
  message=localHold===scope?'Результат всё ещё не подтверждён. Повтор заблокирован.':r.disposition==='committed'?'Сохранение подтверждено проверкой.':'Проверка подтвердила, что запись не изменена.';refresh()
 }
 const attachmentEnabled=cap.attachments&&!!window.UNIAttachment;const presentationKey=()=>presentationMotionKey(route,hostelPanel,calendarMonth,calendarDate,detailSubject,detailGroup);
 const button=(action,label)=>'<button type="button" class="service-btn" data-p-action="'+action+'">'+label+'</button>';
 const state=(r,k)=>r.done?'Готово':!(k==='task'?r.dueDate:r.date)?'Без срока':(k==='task'?r.dueDate:r.date)<today()?'Просрочено':(k==='task'?r.dueDate:r.date)===today()?'Сегодня':(k==='task'?r.dueDate:r.date);
 function canRecords(){const status=adapter?.status?.();return !!cap.service&&!!adapter&&(cap.requireBaseline!==true||status?.authenticated===true&&status?.localOk===true&&status?.hasLocal===true||isDevice()&&status?.hasLocal===true)}
 function draw(){drawContent();paintLocalGate()}
 function drawContent(){
  if(deviceMode&&!isDevice()&&!deviceBusy){deviceMode=false;adapter=signedAdapter;deviceReview=null;deviceState='idle';deviceMessage='Режим устройства закрыт. Подтвердите вход заново.'}
  if(deviceMode&&(route==='sync'||route==='profile'||!adapter?.status?.().hasLocal)){const st=adapter.status?.(),btn=(a,t)=>button(a,t);let body='<h2>Данные только на этом устройстве</h2><p>Облачная копия и отправка уведомлений недоступны. Записи не будут автоматически перенесены в аккаунт.</p>';if(st?.hasLocal){body+=btn('home','Мой сервис')+btn('device-export','Скачать локальную копию')}else if(deviceState==='review'&&deviceReview){const r=deviceReview;body+='<p>Найдены прежние записи. Задачи: '+(r.serviceData?.tasks?.length||0)+' · дедлайны: '+(r.serviceData?.deadlines?.length||0)+' · заметки: '+Object.keys(r.personalData?.notes||{}).length+'</p><label><input id="p-device-confirm" type="checkbox"> Подтверждаю, что это мои записи.</label>'+btn('device-accept','Восстановить на этом устройстве')+btn('device-cancel','Отмена')}else if(deviceState==='conflict'){body+='<p>Найдены разные прежние копии. Выберите источник.</p>'+btn('device-primary','Локальная копия')+btn('device-cache','Прежняя общая копия VK')+btn('device-cancel','Отмена')}else{body+=btn('device-review','Найти прежние записи')+btn('device-start-empty','Начать с пустой локальной копии')}app.innerHTML='<section class="service-card">'+body+'<p role="status">'+esc(deviceMessage)+'</p>'+btn('device-exit','Выйти из режима устройства')+'</section>';return}
  if(enrollmentEnabled){const current=adapter.status?.().admissionEpoch;if(Number.isSafeInteger(current)){if(admissionEpoch!==null&&current!==admissionEpoch)clearEnrollment();admissionEpoch=current}}
  const s=canRecords()?adapter?.service():null,p=canRecords()?adapter?.personal():null;
  if(route==='profile'){app.innerHTML=Routes.profileInfo({platform,group:getGroup(),status:adapter?.status?.(),capabilities:cap,profile:profileEnabled?adapter?.profileProjection?.():null,message:profileMessage,profileBusy,canSaveGroup:(real||legacyProfile&&adapter?.status?.().profileGroupAvailable===true)&&!!getProfileSelection()});return}
  if(route==='sync'){app.innerHTML=Routes.syncStatus(s?.ok?s.data:null,adapter?.status?.(),cap,syncMessage,linkEnabled,linkView,enrollmentEnabled,enrollmentView,conflictView);if(deviceAllowed&&!adapter.status?.().authenticated)app.insertAdjacentHTML('beforeend','<section class="service-card"><p>Можно продолжить без облачного аккаунта.</p>'+button('device-enter','Продолжить на этом устройстве')+'</section>');return}
  if(cap.requireBaseline&&adapter?.status?.().authenticated===true&&adapter?.status?.().localOk===true&&!adapter.status().hasLocal){app.innerHTML='<section class="service-card"><h2>'+label('Синтетическая копия ещё не получена','Личная копия ещё не получена')+'</h2><p>Сначала проверьте синхронизацию. Пустые списки не показаны вместо неизвестных данных.</p>'+button('sync','Синхронизация')+(real?button('native-logout','Выйти'):'')+'</section>';return}
  if(real&&(!s?.ok||!p?.ok)&&route!=='home'){app.innerHTML='<section class="service-card"><h2>Личные данные пока недоступны</h2><p>Подтвердите вход и получите личную копию.</p>'+button('native-login','Войти')+button('sync','Синхронизация')+'</section>';return}
  if((!s?.ok||!p?.ok)&&route!=='home'){invalidateAttachment();app.innerHTML=Routes.locked(route);return}
  if(!s?.ok||!p?.ok){app.innerHTML=window.UniRc2Renderer.renderServiceStart({group:getGroup().name||'Группа не выбрана'})+'<p class="uni-source" role="status">Личные данные недоступны: '+(real?'подтвердите вход.':cap.mode==='isolated-test'?'тестовый вход не подтверждён.':'привязка аккаунта и безопасная синхронизация пока не подключены.')+'</p>';app.querySelectorAll('button').forEach(b=>b.disabled=true);if(real)app.insertAdjacentHTML('beforeend',button('native-login','Войти в аккаунт')+button('sync','Синхронизация'));else if(legacyReview&&adapter?.status?.().legacyReviewAvailable)app.insertAdjacentHTML('beforeend',button('sync','Проверить привязку'));return}
  const d=s.data,group=getGroup(),bySubject=new Map();for(const t of [...getSubjects(),...d.tasks.map(x=>x.subject),...d.deadlines.map(x=>x.subject),...(platform==='vk'?(window.UNIPersonal?.noteSubjects?.(p.data,group.id)||[]):[])])if(typeof t==='string'&&t.trim()){const key=t.trim().toLowerCase().replace(/\s+/g,' ');if(!bySubject.has(key))bySubject.set(key,t.trim())}const subjects=[...bySubject.values()].sort();
  const notice='<p class="uni-source" role="status">'+esc(message||(isDevice()?'Данные только на этом устройстве. Облачная синхронизация отключена.':real?'Личные записи сначала сохраняются на устройстве. После подтверждённой синхронизации они доступны в аккаунте.':syncEnabled?'Изолированный тест: изменения сохраняются только в синтетической копии; настоящие данные не отправляются.':'Изолированный тест личного сервиса. Синхронизация отключена.'))+'</p>';
  if(route==='home'){
   const top=window.UniRc2Renderer.renderServiceStart({group:group.name||'Группа не выбрана',subjectCount:subjects.length,totalPoints:d.hostel.social.reduce((a,x)=>a+(Number.isFinite(x.points)?x.points:0),0)+d.hostel.work.reduce((a,x)=>a+(Number.isFinite(x.points)?x.points:0),0),goal:d.hostel.totalGoal});
   app.innerHTML='<div class="service-page uni-service-home">'+top+Routes.homeLists(d,today())+'</div>'+notice;
   return;
  }
  if(route==='subject'){
   if(detailGroup!==String(group.id)||!detailSubject||!subjects.some(x=>x.trim().toLowerCase().replace(/\s+/g,' ')===detailSubject.trim().toLowerCase().replace(/\s+/g,' '))){route='study';detailSubject='';detailGroup='';return draw()}
   app.innerHTML=Routes.subjectDetail(d,{subject:detailSubject,today:today(),note:adapter.getNote(p,group.id,detailSubject),getLessons,observedLessons:typeof getObservedLessons==='function'?getObservedLessons():null,groupId:group.id})+notice;return
  }
  if(route==='hostel'){const hadAttachment=attachmentState!=='empty';if(hadAttachment)invalidateAttachment();app.innerHTML=Routes.hostel(d,hostelPanel,today(),attachmentEnabled)+notice;if(hadAttachment&&hostelPanel==='social'){attachmentState='hold';attachmentStatus('Форма обновилась. Выберите файл заново или уберите вложение.',true)}return}
  if(route==='reminders'){app.innerHTML=Routes.reminders(d,today(),reminderView,platform==='vk')+notice;return}
  if(route==='calendar'){app.innerHTML=Routes.calendar(d,calendarMonth,calendarDate,getLessons)+notice;return}
  if(route==='data'){
   const status=adapter.status?.();if(isDevice()){app.innerHTML='<section class="service-card"><h2>Данные только на этом устройстве</h2><p>Экспортируйте свою копию перед привязкой аккаунта. Данные не отправляются автоматически.</p>'+button('device-export','Скачать локальную копию')+button('home','Мой сервис')+button('sync','Режим устройства')+'</section>';return}const restore=restoreEnabled?{enabled:true,real,sourceRecovery:typeof adapter.prepareLegacyLocal==='function',archiveCount:adapter.restoreArchiveCount(),...(restoreView||{})}:null;
   // Only the contract's current, exact authenticated snapshot may expose archival notes.
   // Never derive legacy notes from the view's mutable p.data or from the public group.
   const legacy=status?.authenticated===true&&status.localOk===true&&status.hasLocal===true&&Number.isSafeInteger(status.revision)&&status.revision>0&&typeof adapter.legacyNotes==='function'?adapter.legacyNotes(p):null;
   app.innerHTML=Routes.data(d,p.data,restore,legacy)+notice;return
  }
  app.innerHTML=Routes.study(d,{today:today(),subjects,filter,query,subject,noSubject,customNote:platform==='vk'&&!!group.id,hasNote:t=>!!adapter.getNote(p,group.id,t)})+notice;
 }
 function invalidateReminder(){reminderEpoch++;reminderView=null}
 function invalidateRestore(){restoreEpoch++;if(restoreTicket)adapter?.cancelRestore?.(restoreTicket);restoreTicket=null;restoreView=null}
 function invalidateAttachment(){attachmentEpoch++;if(attachmentDraft?.proof)window.UNIAttachment?.revoke(attachmentDraft.proof);attachmentDraft=null;attachmentState='empty'}
 function attachmentStatus(text,disabled=false){const el=app.querySelector('#p-social-file-status'),btn=app.querySelector('[data-p-action="hostel-add-social"]');if(el)el.textContent=text;if(btn)btn.disabled=disabled}
 async function captureAttachment(file){invalidateAttachment();if(!file){attachmentStatus('Файл пока не выбран.');return}if(!attachmentEnabled||route!=='hostel'||hostelPanel!=='social'||!adapter?.service().ok)return;const epoch=attachmentEpoch,snapshot=adapter.service(),group=getGroup().id;attachmentState='reading';attachmentStatus('Проверяю файл локально…',true);let r;try{r=await window.UNIAttachment.prepare(file)}catch{r={ok:false,reason:'image'}}if(epoch!==attachmentEpoch||route!=='hostel'||hostelPanel!=='social'||getGroup().id!==group){if(r?.proof)window.UNIAttachment.revoke(r.proof);return}if(!r?.ok){attachmentState='error';attachmentStatus('Файл не принят. Выберите JPG или PNG до 5 МБ либо PDF/Word для сохранения названия; можно убрать вложение.',true);return}attachmentDraft={proof:r.proof,snapshot,group};attachmentState='ready';attachmentStatus(r.name+(r.kind==='raster'?' · фото подготовлено локально':' · сохранится только название'));}
 function closeReport(){reportEpoch++;reportDialog?.remove();reportDialog=null}
 function close(){localViewEpoch++;closeReport();form?.remove();form=null;invalidateReminder();invalidateRestore();invalidateAttachment()}
 function reminderDraft(){return{title:app.querySelector('#p-reminder-title')?.value||'',date:app.querySelector('#p-reminder-date')?.value||today(),time:app.querySelector('#p-reminder-time')?.value||'',note:app.querySelector('#p-reminder-note')?.value||''}}
 async function runReminder(operation,fields){
  if(!cap.reminders||!reminderView||!adapter?.reminderOperation||!adapter.service().ok)return;
  if(['loading','writing'].includes(reminderView.state))return;
  const epoch=++reminderEpoch;
  reminderView={...reminderView,draft:reminderDraft(),state:operation==='list'?'loading':'writing',message:operation==='list'?'Загрузка…':'Выполняется запрос…'};refresh();
  const valid=()=>epoch===reminderEpoch&&route==='reminders'&&!!adapter.service().ok;
  let r;try{r=await adapter.reminderOperation(operation,fields)}catch{r={ok:false,reason:'uncertain_reminder_hold'}}
  if(!valid())return;
  const pending=r.pending===true||r.reason==='uncertain_reminder_hold'||r.reason==='reminder_hold',acknowledged=r.pendingKind==='acknowledged',testMode=reminderView.mode==='isolated-test';
  const waiting='Изменение принято. Список ещё обновляется; проверьте его позже.',unknown='Результат предыдущей операции неизвестен. Повтор заблокирован.';
  if(operation==='list'){
   reminderView={...reminderView,state:r.ok&&!acknowledged?'ready':'error',rows:r.ok&&!acknowledged?r.reminders:[],pending,message:acknowledged?waiting:pending?unknown:r.ok?(testMode?'Список подтверждён в тесте.':'Список подтверждён.'):'Не удалось подтвердить список.'};
  }else if(r.ok){
   reminderView={...reminderView,state:'error',rows:[],pending:true,draft:operation==='create'?{}:reminderView.draft,message:waiting};
  }else reminderView={...reminderView,state:pending?'error':'ready',pending,message:acknowledged?waiting:pending?unknown:'Операция не подтверждена. Проверьте поля и список.'};
  refresh();
 }

 const restoreMessage={
  file_too_large:'Файл больше 4 МБ. Данные не изменены.',invalid_backup:'Не удалось проверить структуру файла или вложения. Данные не изменены.',unsupported_backup:'Этот формат или версия копии не поддерживаются. Данные не изменены.',
  foreign_backup:'Копия относится к другой привязке аккаунта. Данные не изменены.',unowned_backup:'Происхождение файла не подтверждено. Данные не изменены.',changed:'Данные изменились во время проверки. Выберите файл заново.',stale:'Сеанс изменился. Откройте раздел заново.',busy:'Дождитесь завершения синхронизации.',
  uncertain_write_hold:'Результат предыдущей синхронизации неизвестен. Восстановление заблокировано.',restore_pending_hold:'Результат восстановления не подтверждён. Повтор и синхронизация заблокированы до проверки.',restore_saved_backup_hold:'Копия сохранена, но замена не подтверждена. Не повторяйте операцию до проверки.',
  archive_limit:'Достигнут предел сохранённых копий. Нужна проверка архива.',archive_hold:'Не удалось подтвердить отдельную копию. Данные не изменены.',restore_size_hold:'Данные и резервная копия не помещаются безопасно. Изменения не внесены.',
  receipt_limit:'Достигнут предел подтверждённых экспортов. Нужна проверка копий.',receipt_hold:'Не удалось подтвердить происхождение копии.',backup_export_hold:'Не удалось подготовить подтверждённую копию.'
 };
 const setRestoreError=(reason,preview=null)=>{restoreView={state:preview?'preview':'error',preview,message:restoreMessage[reason]||'Операция не подтверждена. Данные не изменены.'};refresh()};
 function downloadText(text,name,mime){
  const u=URL.createObjectURL(new Blob([text],{type:mime})),link=document.createElement('a');link.href=u;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)
 }
 async function runRestoreExport(previous=false){
  if(!restoreEnabled||route!=='data')return;
  invalidateRestore();const epoch=restoreEpoch;restoreView={state:'exporting',message:'Подготавливаем подтверждённую копию…'};refresh();
  const valid=()=>epoch===restoreEpoch&&route==='data'&&!!adapter.service().ok;
  try{
   const r=previous?await adapter.exportPreviousRestore():await adapter.exportRestoreFile();
   if(!valid())return;if(!r.ok){setRestoreError(r.reason);return}
   downloadText(r.text,(previous?'kgeu-student-service-before-restore-':'kgeu-student-service-backup-')+today()+'.json','application/json;charset=utf-8');
   restoreView={state:'idle',message:'Копия подготовлена. Храните файл в безопасном месте.'};refresh()
  }catch{if(valid())setRestoreError('backup_export_hold')}
 }
 async function runLegacyLocal(serviceSource){if(!restoreEnabled||route!=='data'||!adapter.prepareLegacyLocal||localBlocked())return;invalidateRestore();const epoch=restoreEpoch;restoreView={state:'reading',message:'Проверяем записи прежней версии на этом устройстве…'};refresh();const valid=()=>epoch===restoreEpoch&&route==='data'&&!!adapter.service().ok;try{const r=await adapter.prepareLegacyLocal({authorizedReview:true,serviceSource});if(!valid())return;if(r?.reason==='source_conflict'){restoreView={state:'source-conflict',message:'Найдены разные прежние копии. Выберите источник; до восстановления ни одна копия не изменится.'};refresh();return}if(!r?.ok){setRestoreError(r?.reason);return}restoreTicket=r.ticket;restoreView={state:'preview',preview:r.preview,message:'Проверьте принадлежность и состав найденных записей.'};refresh()}catch{if(valid())setRestoreError('invalid_backup')}}
 async function runLegacySourceExport(){if(!restoreEnabled||route!=='data'||!adapter.exportLegacySourceArchive||localBlocked())return;invalidateRestore();const epoch=restoreEpoch;restoreView={state:'exporting',message:'Подготавливаем архив исходных записей…'};refresh();try{const r=await adapter.exportLegacySourceArchive();if(epoch!==restoreEpoch||route!=='data'||!adapter.service().ok)return;if(!r?.ok){setRestoreError(r?.reason);return}downloadText(r.text,'uni-legacy-local-source-'+today()+'.json','application/json;charset=utf-8');restoreView={state:'idle',message:'Архив исходных записей подготовлен. Храните файл в безопасном месте.'};refresh()}catch{if(epoch===restoreEpoch)setRestoreError('backup_export_hold')}}
 async function runRestoreFile(file){
  if(!restoreEnabled||route!=='data'||!file)return;
  invalidateRestore();const epoch=restoreEpoch;restoreView={state:'reading',message:'Проверяем формат и происхождение файла…'};refresh();
  const valid=()=>epoch===restoreEpoch&&route==='data'&&!!adapter.service().ok;
  try{
   const max=window.UNIRestoreCodec.MAX_FILE;
   if(!Number.isSafeInteger(file.size)||file.size<=0||file.size>max){if(valid())setRestoreError(file.size>max?'file_too_large':'invalid_backup');return}
   const bytes=await file.arrayBuffer();if(!valid())return;
   if(bytes.byteLength!==file.size||bytes.byteLength>max){setRestoreError('invalid_backup');return}
   const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
   const r=await adapter.prepareRestore(text);if(!valid()){if(r.ticket)adapter.cancelRestore(r.ticket);return}
   if(!r.ok){setRestoreError(r.reason);return}
   restoreTicket=r.ticket;restoreView={state:'preview',preview:r.preview,message:'Проверьте, какие данные будут заменены.'};refresh()
  }catch{if(valid())setRestoreError('invalid_backup')}
 }
 async function openReport(){
  closeReport();const epoch=reportEpoch,s=adapter.service(),g=getGroup(),A=window.UNIAttachment,proofs=new Map();
  if(!s.ok||!g.id||typeof adapter.isServiceSnapshot!=='function')return;
  const valid=()=>epoch===reportEpoch&&route==='hostel'&&hostelPanel==='history'&&String(getGroup().id)===String(g.id)&&adapter.isServiceSnapshot(s);
  message='Подготавливаю локальный отчёт…';refresh();
  try{
   if(attachmentEnabled&&A)for(const x of s.data.hostel.social.filter(x=>typeof x.fileData==='string'&&x.fileData).slice(0,16)){if(!valid())return;const r=await A.prepareStoredRaster(x.fileData);if(r?.proof)proofs.set(x.id,r.proof)}
   if(!valid())return;
   const content=Routes.report(s.data,g.name||'',proofs),body=Routes.reportBody(s.data,g.name||'',proofs);
   const dialog=document.createElement('dialog');dialog.className='personal-form uni-report-modal';dialog.setAttribute('aria-label','Предпросмотр Word-отчёта');dialog.innerHTML='<section class="service-page"><h2>Предпросмотр Word-отчёта</h2><div class="service-actions"><button type="button" class="service-btn primary" data-report-download>Скачать .doc</button>'+(platform==='tg'?(legacyFeatures&&typeof adapter?.sendWordReport==='function'?'<button type="button" class="service-btn" data-report-send>'+label('Отправить в Telegram (тест)','Отправить в Telegram')+'</button>':'<button type="button" class="service-btn" disabled>Отправить в Telegram (пока недоступно)</button>'):'')+'<button type="button" class="service-btn" data-report-close>Закрыть</button></div><div class="uni-report-preview">'+body+'</div><p role="status" data-report-status></p></section>';
   reportDialog=dialog;document.body.append(dialog);const focus=document.activeElement;dialog.addEventListener('close',()=>{if(reportDialog===dialog){closeReport();refresh();focus?.focus?.()}},{once:true});dialog.querySelector('[data-report-close]').onclick=()=>{closeReport();refresh();focus?.focus?.()};
   dialog.querySelector('[data-report-download]').onclick=()=>{const out=dialog.querySelector('[data-report-status]');if(!valid()){out.textContent='Данные изменились. Откройте отчёт заново.';return}try{const u=URL.createObjectURL(new Blob([content],{type:'application/msword;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='kgeu-otechet-'+today()+'.doc';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);out.textContent='Локальный файл подготовлен.'}catch{out.textContent='Не удалось сформировать файл.'}};
   const sendReport=dialog.querySelector('[data-report-send]');if(sendReport)sendReport.onclick=async()=>{const out=dialog.querySelector('[data-report-status]');if(!valid()||localBlocked()||sendReport.disabled||!window.confirm(label('Отправить отчёт в чат Telegram? Изолированный тест, реальная отправка не выполняется.','Отправить отчёт в ваш личный чат Telegram?')))return;sendReport.disabled=true;out.textContent='Проверяю отправку…';let r;try{r=await adapter.sendWordReport({filename:'kgeu-otechet-'+today()+'.doc',content},{confirmed:true})}catch{r={ok:false,reason:'report_hold'}}if(!valid())return;out.textContent=r?.ok?label('Отправка подтверждена в тесте.','Отправка подтверждена.'):r?.reason==='telegram_start_bot_first'?'Сначала откройте бота и нажмите «Старт».':r?.reason==='telegram_report_too_large'?'Отчёт слишком большой. Скачайте .doc.':'Результат не подтверждён. Повтор заблокирован; можно скачать .doc.';if(!r?.ok&&['telegram_start_bot_first','telegram_report_too_large','invalid_report'].includes(r.reason))sendReport.disabled=false};
   message='Предпросмотр подготовлен';const notice=app.querySelector('.uni-source[role=status]');if(notice)notice.textContent=message;dialog.showModal();
  }catch{if(valid()){message='Не удалось подготовить отчёт';refresh()}}
  finally{for(const r of proofs.values())A?.revoke(r)}
 }
 function open(kind,t=''){
  const custom=kind==='custom-note',isNote=custom||kind==='note';if(custom&&platform!=='vk')return;
  if(localBlocked()||!canRecords()||!adapter?.service?.().ok||!adapter?.personal?.().ok)return;close();const s=adapter.service(),p=adapter.personal(),g=getGroup(),fromDetail=route==='subject'&&detailGroup===String(g.id),origin=route;if(!s.ok||!p.ok)return;
  form=document.createElement('dialog');form.className='personal-form personal-edit-form';form.setAttribute('aria-labelledby','p-form-title');
  form.innerHTML='<section class="personal-editor"><h2 id="p-form-title">'+esc(custom?'Новая заметка':kind==='note'?'Заметка · '+t:({task:'Новая задача',deadline:'Новый дедлайн',event:'Новое событие'}[kind]))+'</h2>'+(isNote?((custom?'<label>Предмет<input id="p-note-subject" maxlength="180" required placeholder="Название предмета"></label>':'')+'<label>Заметка<textarea id="p-note" maxlength="5000"></textarea></label>'):'<label>Название<input id="p-title" maxlength="500" required></label><label>Дата<input id="p-date" type="date" '+(kind==='task'?'':'required')+'></label>'+(kind==='event'?'<label>Баллы<input id="p-points" type="number" min="0" max="1000000" step="1" value="10"></label>':'<label>Предмет<input id="p-field" maxlength="500"></label><label>Комментарий<textarea id="p-note" maxlength="4000"></textarea></label>'))+'<p role="status" id="p-form-msg"></p><div class="service-actions">'+button('cancel','Отмена')+button('save','Сохранить').replace('class="service-btn"','class="service-btn primary"')+'</div></section>';
  document.body.append(form);const q=id=>form.querySelector(id);if(isNote)q('#p-note').value=custom?'':adapter.getNote(p,g.id,t);else{q('#p-date').value=kind==='task'?'':today();if(q('#p-field')){q('#p-field').value=t;if(fromDetail)q('#p-field').readOnly=true}}
  const opened=form;form.addEventListener('close',()=>{if(form===opened)close()},{once:true});form.addEventListener('click',e=>{const b=e.target.closest('[data-p-action]');if(!b)return;if(b.dataset.pAction==='cancel'){close();return}if(b.dataset.pAction!=='save')return;if(getGroup().id!==g.id){q('#p-form-msg').textContent='Группа изменилась. Откройте форму заново.';return}
   if(localBlocked())return;
   const noteValue=isNote?q('#p-note').value:null,noteSubject=custom?String(q('#p-note-subject').value||'').trim():t;
   if(custom){if(!noteSubject||noteSubject.length>180){q('#p-form-msg').textContent='Введи название предмета.';return}const old=adapter.getNote(p,g.id,noteSubject);if(!old&&!noteValue.trim()){q('#p-form-msg').textContent='Введи текст заметки.';return}if(old&&old!==noteValue.trim()&&!window.confirm(noteValue.trim()?'У этого предмета есть заметка. Заменить её?':'Удалить существующую заметку?'))return;}
   const input=isNote?null:{op:'create',title:q('#p-title').value,date:q('#p-date').value,subject:fromDetail?detailSubject:q('#p-field')?.value,note:q('#p-note')?.value,points:Number(q('#p-points')?.value)};
   commitLocal(()=>isNote?adapter.setNote(p,g.id,noteSubject,noteValue):adapter.mutate(s,kind,input),r=>{
    if(!r?.ok){q('#p-form-msg').textContent=r?.reason==='local_unknown_hold'?'Результат сохранения неизвестен. Закройте форму и проверьте состояние; повтор заблокирован.':'Сохранение не подтверждено. Проверьте поля и откройте форму заново.';return true}close();message=label('Сохранено в тестовых данных','Сохранено локально');route=fromDetail&&detailGroup===String(getGroup().id)?'subject':kind==='event'?'home':'study';refresh();if(origin!==route)onPresentationChange();return true
   },{opened,control:b});
  });form.showModal();
 }
 function navigate(a,studyTarget=''){if(!['study','home','hostel','reminders','calendar','data','sync','profile'].includes(a))return false;if(asyncLocal)localViewEpoch++;if(route!==a){profileEpoch++;profileMessage='';profileBusy=false;closeReport();clearConflict();clearReconcile();clearEnrollment();invalidateReminder();invalidateRestore();invalidateAttachment();syncEpoch++;syncMessage='';linkEpoch++;if(linkView?.state!=='receipt')linkView=null}route=a;if(a==='hostel')hostelPanel='overview';if(a==='reminders'&&cap.reminders&&typeof adapter?.reminderOperation==='function'&&adapter.service().ok){reminderView={platform,mode:cap.mode,legacyFeatures:legacyFeatures&&typeof adapter?.requestNotificationPermission==='function',state:'idle',rows:[],pending:false,draft:Routes.reminderDefault()};refresh();void runReminder('list');return true}if(a==='study'&&['task','deadline'].includes(studyTarget)){filter='all';query='';subject='';noSubject=false;refresh();const target=app.querySelector('#p-study-'+studyTarget);target?.focus({preventScroll:true});target?.scrollIntoView({block:'start'});return true}refresh();return true}
 function handle(e){const b=e.target.closest('button');if(!b||b.disabled)return false;
  const a=b.dataset.pAction||b.dataset.serviceAction||'';
  if(navigate(a,b.dataset.studyTarget))return true;
  if(recoveryActions.has(a)&&!recoveryAllowed(a))return true;
  if(a.startsWith('device-')){if(a==='device-exit'){signedAdapter.logout?.();adapter=signedAdapter;deviceMode=false;deviceReview=null;deviceState='idle';route='sync';refresh();return true}if(a==='device-cancel'){deviceReview=null;deviceState='idle';deviceMessage='';refresh();return true}if(a==='device-export'){const r=adapter.exportDevice();if(r?.ok)downloadText(JSON.stringify(r.data,null,2),'uni-vk-device-'+today()+'.json','application/json;charset=utf-8');return true}if(a==='device-enter'){if(!window.confirm('Открыть личные данные только на этом устройстве, без облачной синхронизации?'))return true;deviceBusy=true;deviceMessage='Проверяю вход VK…';void(async()=>{try{const r=await signedAdapter.prepareDevice({confirmed:true});if(r?.ok){adapter=signedAdapter.deviceUi;deviceMode=true;route='sync';deviceState='idle';deviceMessage=''}else deviceMessage='Локальный режим не подтверждён. Для первого входа подтвердите личность в VK через сеть.'}catch{deviceMessage='Локальный режим не подтверждён. Для первого входа подтвердите личность в VK через сеть.'}finally{deviceBusy=false;refresh()}})();return true}if(['device-review','device-primary','device-cache'].includes(a)){const r=signedAdapter.reviewLegacyLocal({authorizedReview:true,serviceSource:a==='device-primary'?'kgeu_student_service_v1':a==='device-cache'?'kgeu_vk_shared_service_cache_v1':undefined});deviceReview=r?.ok?r:null;deviceState=r?.ok?'review':r?.reason==='source_conflict'?'conflict':'error';deviceMessage=r?.ok||deviceState==='conflict'?'':'Прежние данные не найдены или не подтверждены.';refresh();return true}if(a==='device-start-empty'||a==='device-accept'){if(a==='device-start-empty'&&!window.confirm('Создать пустую копию только на этом устройстве? Прежние данные не будут удалены.'))return true;const review=a==='device-accept'?deviceReview:null;deviceBusy=true;void(async()=>{try{const r=await adapter.start({confirmed:true,review});deviceReview=null;deviceState=r?.ok?'idle':'error';deviceMessage=r?.ok?'Локальная копия подготовлена.':'Сохранение не подтверждено.';if(r?.ok)route='home'}catch{deviceMessage='Сохранение не подтверждено.'}finally{deviceBusy=false;refresh()}})();return true}return true}
  if(asyncLocal&&a==='local-reconcile'){void reconcileLocal();return true}
  if(asyncRequested&&localBlocked()&&!readOnlyNav(a,b)&&!recoveryAllowed(a))return true;
  if(real&&a==='native-login'){void (async()=>{const r=await adapter?.authenticate?.();if(r?.ok)navigate('sync');else{navigate('sync');syncMessage=r?.reason==='empty_needs_explicit_review'?'Аккаунт найден. Подтвердите создание пустой личной копии в разделе ниже.':'Вход не подтверждён.';refresh()}})();return true}
  if(real&&a==='native-logout'){adapter?.logout?.();route='home';close();refresh();return true}
  if(enrollmentEnabled&&route==='sync'&&['enroll-prepare','enroll-confirm','enroll-cancel','enroll-login'].includes(a)){
   if(a==='enroll-cancel'){clearEnrollment();refresh();return true}
   if(a==='enroll-prepare'){clearEnrollment();const epoch=enrollmentEpoch;enrollmentView={state:'busy',message:label('Проверяю подписанный тестовый вход…','Проверяю вход…')};refresh();
    void (async()=>{let r;try{r=await adapter.prepareEnrollment()}catch{r={ok:false}}if(epoch!==enrollmentEpoch||route!=='sync'){adapter.cancelEnrollment?.(r?.ticket);return}if(r?.ok){enrollmentTicket=r.ticket||null;enrollmentView={state:r.status}}else enrollmentView={state:'error',message:'Не удалось подтвердить вход; аккаунт не создан.'};refresh()})();return true}
   if(a==='enroll-confirm'){if(!enrollmentTicket||!app.querySelector('#p-enroll-confirm')?.checked)return true;const ticket=enrollmentTicket,epoch=enrollmentEpoch;enrollmentTicket=null;enrollmentView={state:'busy',message:label('Создаю тестовую запись…','Создаю аккаунт…')};refresh();
    void (async()=>{let r;try{r=await adapter.commitEnrollment(ticket,{confirmed:true})}catch{r={ok:false,reason:'unknown_outcome'}}if(epoch!==enrollmentEpoch||route!=='sync')return;enrollmentView=r?.ok?{state:'receipt'}:r?.reason==='unknown_outcome'?{state:'pending_review'}:{state:'error',message:r?.reason==='unknown_outcome'?'Результат не подтверждён. Сначала проверьте состояние входа; повтор не выполняется автоматически.':'Создание отклонено. Повторно проверьте вход.'};refresh()})();return true}
   if(a==='enroll-login'){clearEnrollment();void (async()=>{const r=await adapter.authenticate();if(r?.ok)navigate('sync');else if(route==='sync'){enrollmentView={state:'error',message:'Вход не подтверждён.'};refresh()}})();return true}
  }
  if(reviewAllowed(a)){
   if(a==='legacy-review-cancel'){clearReconcile();linkEpoch++;linkView=null;refresh();return true}
   if(a==='legacy-review-prepare'){clearReconcile();const epoch=++linkEpoch;linkView={state:'running',message:'Проверяю привязку и обе копии без записи…'};refresh();
    void (async()=>{let r;try{r=await adapter.prepareLegacyLinkReview()}catch{r={ok:false}}if(epoch!==linkEpoch||route!=='sync'){adapter.cancelLegacyLinkReview?.(r?.ticket);return}if(r?.ok){reconcileTicket=r.ticket;linkView={state:'legacy_review',preview:r.preview}}else linkView={state:'error',message:r?.reason==='unchanged_binding_hold'?'Результат не подтверждён: привязка не изменилась. Повтор заблокирован.':'Не удалось подтвердить новую копию. Запись не выполнялась.'};refresh()})();return true}
   if(a.startsWith('legacy-review-export')){if(!reconcileTicket)return true;const ticket=reconcileTicket,epoch=linkEpoch,which=a.endsWith('old-local')?'old-local':a.endsWith('new-local')?'new-local':'archive';void (async()=>{let r;try{r=await adapter.exportLegacyLinkReview(ticket,which)}catch{r={ok:false}}if(epoch!==linkEpoch||route!=='sync'||!r?.ok)return;try{const u=URL.createObjectURL(new Blob([JSON.stringify(r.data,null,2)],{type:'application/json;charset=utf-8'}));const l=document.createElement('a');l.href=u;l.download='uni-link-'+which+'-'+today()+'.json';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}catch{}})();return true}
   if(a==='legacy-review-accept'){if(!reconcileTicket||!app.querySelector('#p-legacy-review-confirm')?.checked)return true;const ticket=reconcileTicket,epoch=++linkEpoch;reconcileTicket=null;linkView={state:'running',message:'Повторно сверяю подписанную копию…'};refresh();void (async()=>{let r;try{r=await adapter.commitLegacyLinkReview(ticket,{confirmed:true})}catch{r={ok:false}}if(epoch!==linkEpoch||route!=='sync')return;linkView=r?.ok?null:{state:'error',message:'Копии изменились или проверка не подтверждена. Запись не выполнялась.'};if(r?.ok)syncMessage='Новая копия принята локально. Прежняя сохранена в архиве.';refresh()})();return true}
  }
  if(!legacyFeatures&&linkEnabled&&route==='sync'&&['link-reauth','link-reconcile','link-reconcile-confirm','link-reconcile-cancel'].includes(a)){
   if(a==='link-reconcile-cancel'){clearReconcile();linkView=null;linkEpoch++;refresh();return true}
   if(a==='link-reauth'){clearReconcile();linkEpoch++;linkView=null;void (async()=>{const r=await adapter.authenticate();if(r?.ok)navigate('sync');else if(route==='sync'){linkView={state:'error',message:'Вход не подтверждён; старая копия остаётся сохранённой.'};refresh()}})();return true}
   if(a==='link-reconcile'){clearReconcile();const epoch=++linkEpoch;linkView={state:'running',message:'Проверяю квитанцию и объединённую ревизию…'};refresh();
    void (async()=>{let r;try{r=await adapter.prepareLinkReconcile()}catch{r={ok:false}}if(epoch!==linkEpoch||route!=='sync'){adapter.cancelLinkReconcile?.(r?.ticket);return}if(r?.ok){reconcileTicket=r.ticket;linkView={state:'reconcile_preview',before:r.before,after:r.after,revision:r.revision}}else linkView={state:'error',message:'Сверка не подтверждена. Исходная копия и блокировка сохранены.'};refresh()})();return true}
   if(a==='link-reconcile-confirm'){if(!reconcileTicket||!app.querySelector('#p-reconcile-confirm')?.checked)return true;const ticket=reconcileTicket,epoch=++linkEpoch;reconcileTicket=null;linkView={state:'running',message:'Перепроверяю подтверждённую копию…'};refresh();void (async()=>{let r;try{r=await adapter.commitLinkReconcile(ticket,{confirmed:true})}catch{r={ok:false}}if(epoch!==linkEpoch||route!=='sync')return;linkView={state:r?.ok?'done':'error',message:r?.ok?label('Объединённая тестовая копия принята, исходная копия сохранена отдельно.','Объединённая копия принята, исходная копия сохранена отдельно.'):'Копия изменилась или сверка не подтверждена. Повторно проверьте данные.'};refresh()})();return true}
  }
 if(a==='import-review-approve'){if(route!=='sync'||adapter?.status?.().importReview!==true||typeof adapter?.approveImportReview!=='function'||!app.querySelector('#p-import-review-confirm')?.checked)return true;return commitLocal(()=>adapter.approveImportReview({confirmed:true}),r=>{syncMessage=r?.ok?'Локальная копия проверена. Запустите отдельную синхронизацию, чтобы отправить изменения.':'Результат не подтверждён. Повтор и отправка заблокированы до проверки.';refresh();return true},{control:b})}
 if(a==='sync-preview'){if(!syncEnabled||route!=='sync'||typeof adapter?.sync!=='function'||adapter.status?.().authenticated!==true||adapter.status?.().localOk!==true||adapter.status?.().busy||adapter.status?.().uncertain||adapter.status?.().linkHold||adapter.status?.().importReview)return true;const epoch=++syncEpoch;syncMessage=label('Проверяю тестовую синхронизацию…','Проверяю синхронизацию…');refresh();void (async()=>{let r;try{r=await adapter.sync({manual:true})}catch{r={ok:false}}if(epoch!==syncEpoch||route!=='sync')return;syncMessage=r?.ok?({downloaded:label('Подтверждённая синтетическая копия получена.','Подтверждённая копия получена.'),uploaded:label('Изменения сохранены в синтетической копии сервера.','Изменения сохранены в облаке.'),newer_local:'Предыдущие изменения синхронизированы; новые остались локально.',unchanged:label('Синтетические копии совпадают.','Копии совпадают.'),empty:'Сервер подтвердил отсутствие сохранённой копии.'}[r.state]||label('Тестовая синхронизация проверена.','Синхронизация проверена.')):r?.reason==='initial_local_review'?'Локальные изменения сохранены. Нужна отдельная сверка; запись не выполнялась.':r?.reason==='conflict'?'Копии разошлись. Сначала сравни их; запись не выполнялась.':'Синхронизация не подтверждена; данные не следует считать отправленными.';refresh()})();return true}
 if(syncEnabled&&route==='sync'&&adapter?.status?.().authenticated===true&&adapter.status().localOk===true&&typeof adapter.prepareSyncConflict==='function'&&typeof adapter.commitSyncConflict==='function'&&['conflict-prepare','conflict-commit','conflict-cancel'].includes(a)){
   if(a==='conflict-cancel'){clearConflict();refresh();return true}
   if(a==='conflict-prepare'){clearConflict();const epoch=conflictEpoch;conflictView={state:'busy',message:'Сравниваю подтверждённые копии…'};refresh();
    void (async()=>{let r;try{r=await adapter.prepareSyncConflict()}catch{r={ok:false}}if(epoch!==conflictEpoch||route!=='sync'){adapter.cancelSyncConflict?.(r?.ticket);return}if(r?.ok){conflictTicket=r.ticket;conflictView={state:'preview',local:r.local,cloud:r.cloud,localRevision:r.localRevision,cloudRevision:r.cloudRevision,canMerge:r.canMerge,conflicts:r.conflicts}}else conflictView={state:'error',message:'Конфликт не подтверждён или данные требуют отдельной проверки. Изменений нет.'};refresh()})();return true}
   if(a==='conflict-commit'){const choice=app.querySelector('input[name=p-conflict-choice]:checked')?.value;if(!conflictTicket||!app.querySelector('#p-conflict-confirm')?.checked||!choice)return true;const ticket=conflictTicket,epoch=++conflictEpoch;conflictTicket=null;conflictView={state:'busy',message:'Повторно сверяю копии…'};refresh();
    void (async()=>{let r;try{r=await adapter.commitSyncConflict(ticket,{confirmed:true,choice})}catch{r={ok:false}}if(epoch!==conflictEpoch||route!=='sync')return;conflictView=r?.ok?null:{state:'error',message:'Копии изменились или не сохранилась резервная копия. Решение не подтверждено.'};if(r?.ok)syncMessage=r.dirty?label('Обе версии сохранены, новая локальная копия подготовлена. Отдельно запусти синхронизацию, чтобы отправить её внутри стенда.','Обе версии сохранены. Отдельно запустите синхронизацию для отправки выбранной копии.'):'Облачная копия принята локально. Обе исходные версии сохранены.';refresh()})();return true}
  }
 if(syncEnabled&&route==='sync'&&['conflict-export-local','conflict-export-cloud'].includes(a)){
  const side=a.endsWith('local')?'local':'cloud',r=adapter.exportLatestSyncConflict(side);if(!r.ok){syncMessage='Копия недоступна.';refresh();return true}try{const u=URL.createObjectURL(new Blob([JSON.stringify(r.data,null,2)],{type:'application/json;charset=utf-8'}));const l=document.createElement('a');l.href=u;l.download='uni-conflict-'+side+'-'+today()+'.json';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);syncMessage='Локальный файл подготовлен.'}catch{syncMessage='Не удалось подготовить файл.'}refresh();return true
 }
  if(!adapter||!adapter.service().ok)return false;
  if((a==='link-issue'||a==='link-redeem')&&linkEnabled&&route==='sync'){const redeem=a==='link-redeem',code=app.querySelector('#p-link-code')?.value?.trim().toUpperCase()||'';if(redeem&&(!app.querySelector('#p-link-confirm')?.checked||!linkCodeValid(code)))return true;
  const epoch=++linkEpoch;linkView={state:'running',message:label('Проверяю тестовый запрос…','Проверяю запрос…')};refresh();
  void (async()=>{let r;try{r=await adapter.linkOperation(redeem?'redeem':'issue',code,{confirmed:true})}catch{r={ok:false,reason:'link_hold'}}if(r?.ok&&r.reauthRequired&&!adapter.status?.().authenticated){linkView={state:'receipt'};if(route==='sync')refresh();return}if(epoch!==linkEpoch||route!=='sync')return;linkView=r?.ok&&!redeem?{state:'issued',code:r.code,expiresAt:r.expiresAt,message:label('Код подготовлен для тестовой привязки.','Код подготовлен для привязки.')}:{state:'error',message:r?.reason==='link_hold'?'Результат не подтверждён. Повтор и запись заблокированы до проверки.':'Запрос отклонён. Проверьте код и подтверждённую синхронизацию.'};refresh()})();return true}



  if(a==='profile-theme-save'||(real||legacyProfile)&&a==='profile-group-save'||legacyProfile&&a==='profile-preferences-save'){
   if(!profileEnabled||route!=='profile'||profileBusy||adapter?.status?.().authenticated!==true)return true;
   const groupChoice=a==='profile-group-save'?getProfileSelection():null,theme=app.querySelector('#p-profile-theme')?.value,prefs=a==='profile-preferences-save',density=app.querySelector('#p-profile-density')?.value,types=app.querySelector('#p-profile-types'),breaks=app.querySelector('#p-profile-breaks');
   if(a==='profile-group-save'?!groupChoice:prefs?!['compact','standard','large'].includes(density)||typeof types?.checked!=='boolean'||typeof breaks?.checked!=='boolean':!['auto','light','dark'].includes(theme))return true;
   const change=groupChoice?{activeGroupId:groupChoice.activeGroupId}:prefs?{settings:{density,showTypes:types.checked,showBreaks:breaks.checked}}:{settings:{theme}};
   const ticket=adapter.prepareProfilePatch(change,{confirmed:true,selectionProof:groupChoice?.selectionProof||null});if(!ticket?.ok){profileMessage='Изменение не подтверждено. Сначала проверьте синхронизацию.';refresh();return true}
   const e=++profileEpoch;profileBusy=true;profileMessage=label('Проверяю изменение синтетического профиля…','Проверяю изменение профиля…');refresh();
   void (async()=>{let r;try{r=await adapter.commitProfilePatch(ticket.ticket,{confirmed:true})}catch{r={ok:false,reason:'profile_uncertain_hold'}}if(e!==profileEpoch||route!=='profile'||adapter.status?.().authenticated!==true)return;profileBusy=false;profileMessage=r?.ok?(groupChoice?'Группа сохранена в профиле.':prefs?label('Настройки синтетического профиля сохранены.','Настройки профиля сохранены.'):label('Тема синтетического профиля сохранена.','Тема профиля сохранена.')):r?.reason==='profile_uncertain_hold'?'Результат не подтверждён. Повтор заблокирован до проверки.':'Изменение профиля не подтверждено. Проверьте копию.';refresh()})();return true
  }
  if(!canRecords()||!adapter?.service?.().ok||!adapter?.personal?.().ok)return !!(a||b.dataset.pSubject||b.dataset.pToggle);
  if(['task','deadline','event'].includes(a)){open(a,route==='subject'?detailSubject:subject);return true}
  if(a==='legacy-notification-permission'){if(!legacyFeatures||platform!=='vk'||route!=='reminders'||typeof adapter?.requestNotificationPermission!=='function')return true;const epoch=reminderEpoch;b.disabled=true;void adapter.requestNotificationPermission({confirmed:true}).then(r=>{if(route==='reminders'&&epoch===reminderEpoch&&reminderView){reminderView={...reminderView,message:r?.ok?(r.permission==='granted'?'Системное разрешение выдано (тест); доставка ботом не проверена.':'Системное разрешение не выдано.'):'WebView не подтвердил разрешение.'};refresh()}},()=>{if(route==='reminders'&&epoch===reminderEpoch&&reminderView){reminderView={...reminderView,message:'Разрешение не подтверждено.'};refresh()}});return true}
  if(a==='reminder-refresh'){void runReminder('list');return true}
  if(a==='reminder-create'){if(reminderView?.state==='ready'&&!reminderView.pending)void runReminder('create',reminderDraft());return true}
  if(b.dataset.pReminderDelete){if(reminderView?.state==='ready'&&!reminderView.pending&&reminderView.rows.some(x=>x.id===b.dataset.pReminderDelete)&&window.confirm('Удалить напоминание?'))void runReminder('delete',b.dataset.pReminderDelete);return true}
  if(a&&['hostel-overview','hostel-admin','hostel-social','hostel-history'].includes(a)){invalidateAttachment();hostelPanel=a.slice(7);refresh();return true}
  if(a==='calendar-prev'||a==='calendar-next'){const d=new Date(calendarMonth+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+(a==='calendar-next'?1:-1));calendarMonth=d.toISOString().slice(0,7);calendarDate=calendarMonth+'-01';refresh();return true}
  if(b.dataset.pDate){calendarDate=b.dataset.pDate;calendarMonth=calendarDate.slice(0,7);refresh();return true}
  const get=id=>app.querySelector('#'+id)?.value??'',num=id=>{const x=get(id);return x.trim()!==''?Number(x):NaN};
  const result=r=>{message=r?.ok?label('Сохранено в тестовых данных','Сохранено локально'):r?.reason==='local_unknown_hold'?'Результат сохранения неизвестен. Нужна проверка; повтор заблокирован.':'Запись не изменена. Проверьте поля и сохранённую версию.';refresh();return true};
  if(a==='reminder-preference'){if(platform!=='vk'||route!=='reminders')return true;const s=adapter.service();if(!s?.ok)return true;return commitLocal(()=>adapter.mutate(s,'reminder-preference',{op:'set',enabled:s.data.reminders.enabled!==true}),result,{control:b})}
  if(a==='hostel-goals')return commitLocal(()=>adapter.hostel(adapter.service(),'goals',{admin:num('p-admin-goal'),social:num('p-social-goal')}),result,{control:b});
  if(a==='hostel-add-work')return commitLocal(()=>adapter.hostel(adapter.service(),'work',{date:get('p-work-date'),minutes:num('p-work-minutes'),title:get('p-work-title')}),result,{control:b});
  if(a==='attachment-clear'){invalidateAttachment();const field=app.querySelector('#p-social-file');if(field)field.value='';attachmentStatus('Файл пока не выбран.');return true}
  if(a==='hostel-add-social'){if(attachmentEnabled){if(route!=='hostel'||hostelPanel!=='social'||['reading','error','hold'].includes(attachmentState))return true;const d=attachmentDraft,snap=d?.snapshot||adapter.service();if(d&&d.group!==getGroup().id){invalidateAttachment();attachmentStatus('Группа изменилась. Выберите файл заново.',true);return true}const input={date:get('p-social-date'),points:num('p-social-points'),title:get('p-social-title'),note:get('p-social-note'),...(d?{attachment:d.proof}:{})};return commitLocal(()=>adapter.hostel(snap,'social',input),r=>{if(!r?.ok){attachmentState='hold';attachmentStatus('Запись не подтверждена. Проверьте поля и состояние аккаунта; повтор автоматически не выполняется.',true);if(asyncLocal)refresh();return true}invalidateAttachment();return result(r)},{control:b})}return commitLocal(()=>adapter.hostel(adapter.service(),'social',{date:get('p-social-date'),points:num('p-social-points'),title:get('p-social-title'),note:get('p-social-note'),fileName:get('p-social-filename')}),result,{control:b})}
  if(b.dataset.pHdelete){if(!window.confirm(b.dataset.pHdelete==='social'?'Удалить только запись социальных баллов? Событие останется без изменений.':'Удалить запись?'))return true;return commitLocal(()=>adapter.hostel(adapter.service(),'delete-'+b.dataset.pHdelete,{id:b.dataset.id}),result,{control:b})}
  if(a==='restore-local-review'||a==='restore-local-primary'||a==='restore-local-cache'){void runLegacyLocal(a==='restore-local-primary'?'kgeu_student_service_v1':a==='restore-local-cache'?'kgeu_vk_shared_service_cache_v1':undefined);return true}
  if(a==='restore-source-export'){void runLegacySourceExport();return true}
  if(a==='restore-select'){if(restoreEnabled&&route==='data')app.querySelector('#p-restore-file')?.click();return true}
  if(a==='restore-cancel'){invalidateRestore();refresh();return true}
  if(a==='restore-export-previous'){void runRestoreExport(true);return true}
  if(a==='restore-commit'){
   if(!restoreEnabled||route!=='data'||restoreView?.state!=='preview'||!restoreTicket||!app.querySelector('#p-restore-confirm')?.checked)return true;
   const ticket=restoreTicket,manualOwnerConfirmed=restoreView.preview?.manualReview===true&&app.querySelector('#p-restore-confirm')?.checked===true;restoreTicket=null;restoreEpoch++;
   return commitLocal(()=>adapter.commitRestore(ticket,{confirmed:true,manualOwnerConfirmed}),r=>{if(!asyncLocal||r?.reason!=='local_unknown_hold')adapter.cancelRestore(ticket);
   if(r?.ok){restoreView={state:'idle',message:'Данные восстановлены локально. Отдельная копия до восстановления сохранена.'};refresh()}
   else setRestoreError(r?.reason==='local_unknown_hold'?'restore_pending_hold':r?.reason);
   return true},{control:b})
  }
  if(a==='export-data'&&restoreEnabled){void runRestoreExport();return true}
  if(a==='hostel-report'){void openReport();return true}
  if(a==='export-data'){
   const r=adapter.backup();if(!r.ok)return result(r);
   const content=JSON.stringify(r.data,null,2);try{const u=URL.createObjectURL(new Blob([content],{type:'application/json;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='kgeu-student-service-backup-'+today()+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);message=label('Файл тестовых данных подготовлен','Файл данных подготовлен');refresh()}catch{message='Не удалось создать файл';refresh()}return true
  }
  if(b.dataset.pFilter){filter=b.dataset.pFilter;refresh();return true}
  if(a==='custom-note'){if(platform==='vk'&&route==='study'&&getGroup().id)open('custom-note');return true}
  if(b.dataset.pSubject){const group=getGroup(),p=adapter.service();if(!p.ok||!group.id)return true;const pp=adapter.personal(),known=[...getSubjects(),...p.data.tasks.map(x=>x.subject),...p.data.deadlines.map(x=>x.subject),...(platform==='vk'&&pp?.ok?(window.UNIPersonal?.noteSubjects?.(pp.data,group.id)||[]):[])];const norm=x=>String(x||'').trim().toLowerCase().replace(/\s+/g,' ');if(!known.some(x=>norm(x)===norm(b.dataset.pSubject)))return true;detailSubject=b.dataset.pSubject;detailGroup=String(group.id);route='subject';refresh();return true}
  if(b.dataset.pNote){open('note',b.dataset.pNote);return true}
  const kind=b.dataset.pToggle||b.dataset.pDelete;if(kind){if(b.dataset.pDelete&&!window.confirm('Удалить запись?'))return true;return commitLocal(()=>adapter.mutate(adapter.service(),kind,{op:b.dataset.pToggle?'toggle':'delete',id:b.dataset.id}),r=>{message=r?.ok?'Сохранено':r?.reason==='local_unknown_hold'?'Результат сохранения неизвестен. Повтор заблокирован.':'Запись не изменена';refresh();return true},{control:b})}return false;
 }
 function updateLinkButton(){const b=app.querySelector('[data-p-action="link-redeem"]'),f=app.querySelector('#p-link-code'),c=app.querySelector('#p-link-confirm');if(b)b.disabled=!f||f.disabled||!c?.checked||!linkCodeValid(f.value.trim().toUpperCase())}
 app.addEventListener('change',e=>{if(e.target.id==='p-device-confirm'){const b=app.querySelector('[data-p-action="device-accept"]');if(b)b.disabled=!e.target.checked||!recoveryAllowed('device-accept');return}if(e.target.id==='p-legacy-review-confirm'){const b=app.querySelector('[data-p-action="legacy-review-accept"]');if(b)b.disabled=!e.target.checked;return}if(e.target.id==='p-import-review-confirm'){const b=app.querySelector('[data-p-action="import-review-approve"]');if(b)b.disabled=!e.target.checked||localBlocked();return}if(e.target.id==='p-conflict-confirm'||e.target.name==='p-conflict-choice'){const b=app.querySelector('[data-p-action="conflict-commit"]');if(b)b.disabled=!app.querySelector('#p-conflict-confirm')?.checked||!app.querySelector('input[name=p-conflict-choice]:checked');return}if(e.target.id==='p-reconcile-confirm'){const b=app.querySelector('[data-p-action="link-reconcile-confirm"]');if(b)b.disabled=!e.target.checked;return}if(e.target.id==='p-enroll-confirm'){const b=app.querySelector('[data-p-action="enroll-confirm"]');if(b)b.disabled=!e.target.checked;return}if(e.target.id==='p-link-confirm'){updateLinkButton();return}if(e.target.id==='p-social-file'){void captureAttachment(e.target.files?.[0]);return}if(e.target.id==='p-subject'){const v=e.target.value;noSubject=v==='none';subject=v.startsWith('subject:')?v.slice(8):'';refresh()}else if(e.target.id==='p-restore-file'){const file=e.target.files?.[0];e.target.value='';void runRestoreFile(file)}else if(e.target.id==='p-restore-confirm'){const b=app.querySelector('[data-p-action="restore-commit"]');if(b)b.disabled=!e.target.checked}});
 app.addEventListener('input',e=>{if(e.target.id==='p-link-code'){updateLinkButton();return}if(e.target.id==='p-search'){const i=e.target.selectionStart;query=e.target.value;refresh();const n=app.querySelector('#p-search');n?.focus();try{n?.setSelectionRange(i,i)}catch{}}});
 function decorateCards(){
  if(!canRecords()||!adapter||!getGroup().id)return;const p=adapter.personal();if(!p.ok)return;
  for(const card of app.querySelectorAll('[data-lesson-card][data-subject]')){const sub=card.dataset.subject;if(!sub||!window.UNIPersonal.noteKey(getGroup().id,sub))continue;const line=card.querySelector('.uni-location');if(!line||line.querySelector('.kgeu-note-icon'))continue;
   const b=document.createElement('button');b.type='button';b.className='kgeu-note-icon personal-note-icon';b.setAttribute('aria-label','Заметка к предмету '+sub);b.title='Заметка к предмету';b.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h10l4 4v12H5z"></path><path d="M8.5 12h7M8.5 16h5"></path></svg>';b.classList.toggle('has-note',!!adapter.getNote(p,getGroup().id,sub));b.onclick=e=>{e.preventDefault();e.stopPropagation();open('note',sub)};line.append(b)
  }
 }
 return {draw,handle,navigate,close,decorateCards,presentationKey,reset(){profileEpoch++;profileMessage='';profileBusy=false;message='';clearConflict();clearReconcile();clearEnrollment();syncEpoch++;syncMessage='';linkEpoch++;linkView=null;route='home';query='';filter='all';subject='';detailSubject='';detailGroup='';noSubject=false;close();}};
}
})();
