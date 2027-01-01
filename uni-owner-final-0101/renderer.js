'use strict';
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.UniRc2Renderer=api})(typeof window!=='undefined'?window:null,function(){
 // Presentation states only. Current wrappers provide no verified coverage envelope.
 function emptyMessage(evidence){return evidence?.verified===true&&evidence?.status==='confirmed_empty'?'Пар нет':evidence?.verified===true&&evidence?.status==='unpublished'?'Расписание ещё не опубликовано':evidence?.status==='source_error'?'Не удалось загрузить расписание':'Расписание пока не подтверждено';}
 function countPairs(n){return n+' '+(n%100>=11&&n%100<=14?'пар':n%10===1?'пара':n%10>=2&&n%10<=4?'пары':'пар');}
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function dateShift(d,n){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
 function weekDates(d){const w=new Date(d+'T12:00:00Z').getUTCDay();const start=dateShift(d,-((w+6)%7));return Array.from({length:7},(_,i)=>dateShift(start,i))}
 function timeMins(v){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v)))return null;const p=v.split(':');return Number(p[0])*60+Number(p[1]);}
 function card(l,opts){
  const key=opts.logicalKey(l),base=l._base||l;
  // Personal note hook uses ORIGINAL official identity, even after the displayed
  // time or room changes. Never derives a new note key from the overlay.
  const lessonId=(base.date||'')+'_'+(base.start||'')+'_'+(base.teacherId||base.teacher||'');
  const current=!opts.month&&opts.today&&timeMins(l.start)!==null&&timeMins(l.end)!==null&&opts.now>=timeMins(l.start)&&opts.now<timeMins(l.end)&&!l.cancelled;
  const actor=l.actor?'<span class="uni-edit-badge">'+esc(l.actor)+'</span>':'';
  const label=l.cancelled?'ОТМЕНЕНА':l.moved?'ПЕРЕНЕСЕНА':l.changed?'ИЗМЕНЕНА':opts.settings.showTypes?({lek:'Лекция',pr:'Практика',lab:'Лабораторная'}[l.type]||''):'';
  const teacher=l.teacherId?'<button type="button" class="t-link" data-tid="'+esc(l.teacherId)+'" data-tname="'+esc(l.teacher)+'">'+esc(l.teacher)+'</button>':esc(l.teacher);
  const old=l.previous?.room?'<s class="uni-old">'+esc(l.previous.room)+'</s>':'';
  const oldTime=l.moved?'<div class="uni-old">было '+esc(l.previous?.start||l.start)+'–'+esc(l.previous?.end||l.end)+'</div>':'';
  const comments=(l.groupNotes||[]).map(n=>'<div class="uni-group-note"><b>'+esc(n.label)+'</b> · '+esc(n.text)+'</div>').join('');
  const live=current?'<div class="uni-live-label"><span class="uni-now-state"><i aria-hidden="true"></i>Идёт сейчас</span><span class="uni-live-countdown"><small>осталось</small><strong>'+Math.max(0,Math.floor(timeMins(l.end)-opts.now))+' мин</strong></span></div>':'';
  const progress=current?'<progress class="uni-live-progress" aria-label="Прогресс занятия" value="'+Math.max(0,opts.now-timeMins(l.start))+'" max="'+Math.max(1,timeMins(l.end)-timeMins(l.start))+'"></progress>':'';
  const controls=opts.canEdit?'<button class="uni-edit-button" type="button" data-uni-edit-key="'+esc(key)+'">'+(l.editId?'Редактировать правку':'Изменить для группы')+'</button>':'';
  return '<article class="uni-native-card '+esc(l.type||'other')+(current?' uni-live':'')+(opts.month?' uni-month-lesson':'')+(l.cancelled?' uni-cancelled':'')+'" data-lesson-card="1" data-subject="'+esc(l.subject)+'" data-lesson-id="'+esc(lessonId)+'"><div class="uni-lesson-row"><div class="uni-time"><b>'+esc(l.start)+'</b><span>'+esc(l.end)+'</span><em>'+esc(!opts.month&&l.lessonNumber?l.lessonNumber+'-я пара':'')+'</em></div><i class="uni-accent"></i><div class="uni-lesson-info">'+live+(opts.month?'<div class="uni-month-title-line"><div class="card-subject uni-name">'+esc(l.subject)+'</div><div class="uni-type">'+esc(label)+actor+(l.replacement?'<span>↻ Замена</span>':'')+'</div></div>':'<div class="uni-type">'+esc(label)+actor+(l.replacement?'<span>↻ Замена</span>':'')+'</div><div class="card-subject uni-name">'+esc(l.subject)+'</div>')+'<div class="uni-location">'+(l.room?'<b>'+esc(l.room)+'</b>'+old:'')+(l.teacher?teacher:'')+'</div>'+oldTime+'</div></div>'+comments+controls+progress+'</article>';
 }
 function renderDay(ctx){
  const {date,today,getRaw,logicalKey,project,overlay,officialOnly,settings}=ctx;
  let days=weekDates(date), labels=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  const strip=days.map((d,i)=>'<button type="button" data-uni-date="'+d+'" class="uni-week-day'+(d===date?' uni-selected':'')+(i>=5?' uni-weekend':'')+'" aria-pressed="'+(d===date)+'"'+(d===today?' aria-current="date"':'')+'>'+labels[i]+'<b>'+Number(d.slice(8))+'</b><span class="uni-dots">'+getRaw(d).slice(0,4).map(l=>'<i class="'+esc(l.type||'other')+'"></i>').join('')+'</span></button>').join('');
  const source=getRaw(date).map(l=>({...l,lessonKey:logicalKey(l),_base:l}));
  // Production source has no reliable full/verified snapshot signal yet.
  const projected=project({status:'unknown',lessons:source},overlay?.status==='ready'?overlay.edits:[],officialOnly);
  const rawActive=projected.lessons.filter(l=>!l.cancelled);
  const opts={logicalKey:l=>l.lessonKey||logicalKey(l),today:date===today&&ctx.fresh===true,month:!!ctx.compact,settings,now:ctx.now,canEdit:overlay?.canEdit===true&&!officialOnly&&overlay.status==='ready'&&ctx.allowEdit===true};
  const dayName=new Date(date+'T12:00:00Z').toLocaleDateString('ru-RU',{weekday:'long',timeZone:'UTC'});
  const weekday=new Date(date+'T12:00:00Z').getUTCDay();
  const noObservations=!source.length&&!projected.lessons.length&&!projected.events.length&&!projected.orphans.length;
  const confirmedEmpty=noObservations&&ctx.coverageEvidence?.verified===true&&ctx.coverageEvidence.status==='confirmed_empty';
  const verifiedSunday=confirmedEmpty&&weekday===0;
  const count=rawActive.length?countPairs(rawActive.length):projected.events.length?'Есть событие группы':source.length&&projected.lessons.length&&projected.lessons.every(l=>l.cancelled)?'Занятия в данных отменены':projected.orphans.length?'Расписание требует уточнения':verifiedSunday?'Выходной · пар нет':(!confirmedEmpty&&ctx.coverageEvidence?.status==='confirmed_empty')?'Расписание требует уточнения':emptyMessage(ctx.coverageEvidence);
  // R11's friendly «Можно выдохнуть :)» is reserved for genuinely verified
  // empty days. Saturday by itself is not evidence that classes are absent.
  const dayNotice=noObservations?(confirmedEmpty?'<div class="uni-day-availability" role="status"><strong>Пар нет</strong><span>Можно выдохнуть :)</span></div>':weekday===6?'<div class="uni-day-availability" role="status"><strong>Планы на субботу уточняются</strong><span>'+esc(count)+'. Проверь официальный источник перед тем, как планировать выходной.</span></div>':''):'';

  const range=rawActive.length?' · '+esc(rawActive[0].start)+'–'+esc(rawActive[rawActive.length-1].end):'';
  const warning=ctx.overlayEnabled&&!officialOnly&&overlay?.status!=='ready'?'<p class="uni-source" role="status">Правки группы не подтверждены. Показан официальный источник; это не означает отсутствие изменений.</p>':'';
  const cards=projected.lessons.map(l=>card(l,opts)).join('');
  const nextDate=dateShift(today,1),tomorrow=date===today&&!ctx.compact?getRaw(nextDate).filter(l=>timeMins(l.start)!==null).slice().sort((a,b)=>a.start.localeCompare(b.start)):[];
  const tomorrowLine=tomorrow.length?'<button type="button" class="uni-tomorrow" data-uni-date="'+nextDate+'"><b>Завтра</b><span class="uni-tomorrow-detail" title="По загруженному расписанию">'+countPairs(tomorrow.length)+' · начало в '+esc(tomorrow[0].start)+'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg></span></button>':'';
  const events=projected.events.map(e=>'<article class="uni-native-card"><b>Событие группы</b><div>'+esc(e.title)+'</div><small>'+esc(e.label)+'</small></article>').join('');
  const orphans=projected.orphans.map(e=>'<p class="uni-source" role="status">'+esc(e.message)+'</p>').join('');
  return '<section class="uni-day" aria-label="Расписание">'+(ctx.compact?'':'<div class="uni-week-head"><div class="uni-week-summary"><button type="button" class="uni-day-action" data-uni-shift="-7" aria-label="Предыдущая неделя">‹</button><b>'+esc(new Date(date+'T12:00:00Z').toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'}).replace(/\s*г\.?\s*$/u,'').replace(/^./u,c=>c.toUpperCase()))+'</b><button type="button" class="uni-day-action" data-uni-shift="7" aria-label="Следующая неделя">›</button></div><div class="uni-week" id="uni-week-strip">'+strip+'</div>'+'</div>')+(ctx.compact?'<div class="uni-day-row uni-month-date-row"><h2>'+esc(dayName)+', '+esc(new Date(date+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'}))+'</h2><span class="uni-month-count">'+count+'</span></div>':'<div class="uni-day-row"><h2>'+esc(dayName)+'</h2>'+(date===today?'<span class="uni-flag">СЕГОДНЯ</span>':'')+'</div><p class="uni-date-summary">'+esc(new Date(date+'T12:00:00Z').toLocaleDateString('ru-RU',{day:'numeric',month:'long',timeZone:'UTC'}))+' · '+count+range+'</p>')+(!ctx.compact&&ctx.breakHint&&Number.isInteger(ctx.breakHint.remaining)?'<p class="uni-source" role="status">Перерыв по загруженным парам · до следующей '+esc(ctx.breakHint.remaining)+' мин</p>':'')+'<div class="uni-lesson-list">'+cards+events+orphans+dayNotice+(!cards?'<details class="uni-day-provenance"><summary>О данных расписания</summary><p class="uni-source">'+(ctx.coverageEvidence?.verified===true?esc(count):'Отсутствие занятий не подтверждено. Проверьте официальный источник.')+'</p></details>':'')+'</div>'+tomorrowLine+warning+(opts.canEdit?'<button class="uni-edit-button" data-uni-new-event="1">Добавить событие</button>':'')+'<p class="uni-source">Источник · '+(officialOnly?'только официальное':ctx.overlayEnabled?'официальное и доступные правки группы':'официальное · правки группы не подключены')+'</p></section>';
 }

 // Month visual block. Preserve official-only markers until complete effective
 // month provenance exists. No extra data loads, settings mutation or new handlers.
 function renderMonthGrid(ctx){
  const year=ctx.year,month=ctx.month;
  const first=new Date(Date.UTC(year,month,1)),last=new Date(Date.UTC(year,month+1,0));
  const offset=(first.getUTCDay()+6)%7,days=last.getUTCDate();
  const prior=new Date(Date.UTC(year,month,0)).getUTCDate();
  const count=Math.ceil((offset+days)/7)*7;
  const iso=(y,m,d)=>String(y).padStart(4,'0')+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  const label=String(ctx.monthTitle||first.toLocaleDateString('ru-RU',{year:'numeric',month:'long',timeZone:'UTC'}).replace(/\s*г\.?\s*$/u,'').replace(/^./u,c=>c.toUpperCase()));
  const types={lek:'Лекция',pr:'Практика',lab:'Лабораторная',other:'Другое'};
  const typeClass=t=>['lek','pr','lab'].includes(t)?t:'other';
  const dateLabel=d=>new Date(d+'T12:00:00Z').toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const heads=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(h=>'<span class="cal-head">'+h+'</span>').join('');
  let cells='';
  for(let i=0;i<count;i++){
   const day=i-offset+1,weekend=i%7>=5;
   if(day<1||day>days){ const number=day<1?prior+day:day-days;
    cells+='<span class="cal-day other'+(weekend?' uni-month-weekend':'')+'" aria-hidden="true">'+'<span class="uni-month-num">'+number+'</span><span class="uni-month-dots"></span></span>';continue;
   }
   const date=iso(year,month,day),isSelected=ctx.selectedDate===date,isToday=ctx.today===date;
   const lessons=ctx.getRaw(date)||[];
   const classes='cal-day'+(weekend?' uni-month-weekend':'')+(isToday?' today':'')+(lessons.length?' has':'')+(isSelected?' selected':'');
   const known=lessons.map(l=>typeClass(l.type)),marker=known.slice(0,4).map(t=>'<i class="'+t+'"></i>').join('');
   const evidence=ctx.getCoverage?.(date);const label=dateLabel(date)+(known.length?' · в официальных данных '+known.length+' '+known.map(t=>types[t]).join(', '):' · '+emptyMessage(evidence));
   cells+='<button type="button" class="'+classes+'" data-date="'+date+'" aria-pressed="'+isSelected+'"'+(isToday?' aria-current="date"':'')+' aria-label="'+esc(label)+'"><span class="uni-month-num">'+day+'</span><span class="uni-month-dots" aria-hidden="true">'+marker+'</span></button>';
  }
  const chev=(left)=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(left?'m15 6-6 6 6 6':'m9 6 6 6-6 6')+'"></path></svg>';
  const context=[ctx.groupName,ctx.instituteName].filter(Boolean).map(esc).join(' · ');
  return '<section class="uni-month" aria-label="Расписание на месяц"><header class="uni-month-heading"><div><h2>'+esc(label)+'</h2><p>'+context+'</p></div><div class="uni-month-arrows"><button type="button" id="prev-month" aria-label="Предыдущий месяц">'+chev(true)+'</button><button type="button" id="next-month" aria-label="Следующий месяц">'+chev(false)+'</button></div></header>'+
   '<div class="uni-month-calendar"><div class="uni-month-weeklabels" aria-hidden="true">'+heads+'</div><div class="cal uni-month-grid">'+cells+'</div></div>'+
   '<div class="uni-month-legend" aria-label="Типы занятий"><span><i class="lek"></i>Лекция</span><span><i class="pr"></i>Практика</span><span><i class="lab"></i>Лабораторная</span></div>'+
   '<div class="uni-month-day">'+(ctx.selectedBlock||'<div class="empty">Нажмите на день</div>')+'</div><details class="uni-month-provenance"><summary>О данных календаря</summary><p class="uni-month-source">Метки месяца: наблюдаемые официальные занятия. Без меток отсутствие занятий не подтверждено; правки проверяйте в выбранном дне.</p></details></section>';
 }
 // Teacher visual block. Scope is presentation state, not authorization.
 const normalizeTeacherQuery=v=>String(v||'').trim().toLowerCase().replace(/ё/g,'е');
 function teacherMatches(name,display,q){
  return !normalizeTeacherQuery(q)||normalizeTeacherQuery(String(name||'')+' '+String(display||'')).includes(normalizeTeacherQuery(q));
 }
 function renderTeachers(ctx){
  const all=ctx.scope==='all',pending=all&&ctx.status==='loading',failure=all&&ctx.status==='error',query=String(ctx.query||'');
  const list=ctx.items||[],matches=list.filter(x=>teacherMatches(x.name,x.display,query));
  const icon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  const items=list.map(x=>{
   const name=String(x.display||x.name||''),initial=Array.from(name.trim())[0]||'?',available=!!x.id;
   const subjects=(x.subjects||[]).filter(Boolean).join(' · ');
   return '<button type="button" class="teacher-item uni-teacher-row" data-teacher-id="'+esc(x.id||'')+'" data-teacher-name="'+esc(x.name)+'" data-teacher-display="'+esc(name)+'"'+(!available?' disabled':'')+(!teacherMatches(x.name,name,query)?' hidden':'')+'><span class="uni-teacher-avatar" aria-hidden="true">'+esc(initial)+'</span><span class="uni-teacher-info"><span class="uni-teacher-name">'+esc(name)+'</span>'+(subjects?'<span class="uni-teacher-subject">'+esc(subjects)+'</span>':'')+(!available?'<span class="uni-teacher-subject">Расписание недоступно</span>':'')+'</span>'+icon+'</button>';
  }).join('');
  const refresh=all&&ctx.hasIndex&&!pending?'<button type="button" id="uni-teacher-refresh" class="uni-teacher-refresh">Обновить список</button>':'';
  const state=pending?'Загружаем список преподавателей КГЭУ…':failure?'Не удалось загрузить список. Ниже только уже известные данные.':all&&!ctx.hasIndex?'Полный справочник ещё не загружен.':'';
  return '<section id="uni-teacher-directory" class="uni-teachers" aria-label="Преподаватели"><header class="uni-teacher-heading"><h2>Преподаватели</h2><p>Поиск по группе или по всему КГЭУ</p></header>'+
   '<label class="uni-teacher-search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><input id="teacher-search-input" type="search" aria-label="Найти преподавателя" placeholder="Найти преподавателя" autocomplete="off" value="'+esc(query)+'"><button type="button" id="uni-teacher-clear" aria-label="Очистить поиск"'+(!query?' hidden':'')+'>×</button></label>'+
   '<div class="uni-teacher-segments" role="group" aria-label="Область поиска"><button type="button" id="uni-teacher-group" aria-pressed="'+!all+'">Моя группа</button><button type="button" id="teacher-university-btn" aria-pressed="'+all+'"'+(pending?' disabled':'')+'>Весь КГЭУ</button></div>'+
   '<div id="teacher-index-progress" class="uni-teacher-status" role="status" aria-live="polite">'+esc(state)+'</div>'+refresh+
   '<div class="teacher-search-list uni-teacher-list" id="teacher-search-list" aria-busy="'+pending+'">'+items+'<p class="uni-teacher-empty" id="uni-teacher-empty" role="status"'+(matches.length||pending?' hidden':'')+'>'+(!list.length?'Нет наблюдаемых записей; полнота источника не подтверждена.':'По запросу ничего не найдено в загруженных данных.')+'</p></div></section>';
 }
 function bindTeachers(root,action){
  const search=root.querySelector('#teacher-search-input'),clear=root.querySelector('#uni-teacher-clear'),empty=root.querySelector('#uni-teacher-empty'),rows=Array.from(root.querySelectorAll('.teacher-item[data-teacher-name]'));
  function update(){
   let found=0;rows.forEach(el=>{el.hidden=!teacherMatches(el.getAttribute('data-teacher-name'),el.getAttribute('data-teacher-display'),search.value);if(!el.hidden)found++;});
   clear.hidden=!search.value;
   empty.hidden=found>0||root.querySelector('#teacher-search-list').getAttribute('aria-busy')==='true';
   if(rows.length)empty.textContent='По запросу ничего не найдено в загруженных данных.';
   action.queryChanged(search.value);
  }
  search.addEventListener('input',update);clear.addEventListener('click',()=>{search.value='';update();search.focus();});
  root.querySelector('#uni-teacher-group').addEventListener('click',action.group);
  root.querySelector('#teacher-university-btn').addEventListener('click',()=>action.all(false));
  root.querySelector('#uni-teacher-refresh')?.addEventListener('click',()=>action.all(true));
  rows.forEach(el=>el.addEventListener('click',()=>{if(!el.disabled&&el.getAttribute('data-teacher-id'))action.open(el.getAttribute('data-teacher-id'),el.getAttribute('data-teacher-name'));}));
 }
 function renderTeacherDetail(ctx){
  const body=ctx.status==='loading'?'<p class="uni-teacher-status" role="status">Загружаем расписание преподавателя…</p>':ctx.status==='error'?'<p class="uni-teacher-status" role="status">Не удалось загрузить расписание преподавателя. Вернитесь к списку и повторите.</p>':ctx.hasLessons?ctx.body:'<p class="uni-teacher-status" role="status">Нет наблюдаемых занятий в загруженном периоде; полнота не подтверждена.</p>';
  return '<section class="uni-teachers uni-teacher-detail"><header class="uni-teacher-heading"><button type="button" class="back-btn" id="back-btn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>Назад</button><h2>'+esc(ctx.name)+'</h2><p>Официальное расписание преподавателя · загруженный период</p></header>'+body+'</section>';
 }
 // Service top-level entry, only existing data/action keys. Inner routes stay intact.
 function renderServiceStart(ctx){
  const paths={
    study:'M3 9l9-5 9 5-9 5-9-5z M7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5',
    reminders:'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z M10 21h4',
    hostel:'M4 20V9l8-5 8 5v11z M9 20v-6h6v6',
    data:'M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z',
    calendar:'M4 5h16v15H4z M4 10h16 M8 3v4 M16 3v4',
    sync:'M4 8h15l-4-4 M20 16H5l4 4',
    analytics:'M4 20h16 M7 16v-5 M12 16V4 M17 16V8',
    notes:'M5 4h14v16H5z M8 8h8 M8 12h8'
  };
  const n=Number(ctx.subjectCount),total=Number(ctx.totalPoints),goal=Number(ctx.goal);
  const study=Number.isFinite(n)&&n>0?'Предметов в данных: '+n:'Данные о предметах пока не загружены';
  const hostel=Number.isFinite(total)&&Number.isFinite(goal)?total+' из '+goal+' баллов':'Учёт баллов';
  const tiles=[['study','Учёба',study],['reminders','Напоминания','Личные · календарь'],['hostel','Общежитие',hostel],['data','Данные','Telegram и VK']];
  // Notes remain reachable in VK Study; data/sync in Settings; calendar in existing agenda/reminders.
  const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
  return '<section class="uni-service-start"><header class="uni-service-heading"><h2>Сервис</h2><p>'+esc(ctx.group)+' · Всё важное в одном месте</p></header>'+
   '<div class="uni-service-quick"><button type="button" class="service-btn" data-service-action="task">+ Задача</button><button type="button" class="service-btn" data-service-action="deadline">+ Дедлайн</button><button type="button" class="service-btn" data-service-action="event">+ Событие</button></div>'+
   '<div class="uni-service-tiles">'+tiles.map(([key,title,subtitle])=>'<button type="button" class="service-btn uni-service-tile" data-service-action="'+key+'">'+icon(key)+'<span><b>'+esc(title)+'</b><small>'+esc(subtitle)+'</small></span></button>').join('')+'</div></section>';
 }
 // First visit is a public presentation choice, never an identity or authorization grant.
 function renderFirstEntry(mode){
  const back='<button type="button" class="service-btn" data-first-action="back">‹ Назад</button>';
  const svg=(path)=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
  const paths={student:'M3 9l9-5 9 5-9 5-9-5z M7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5',teacher:'M3 4h18v13H3z M8 21h8M12 17v4 M8 9h8M8 12h5',kgeu:'M4 20V7l8-4 8 4v13z M8 11h0M12 11h0M16 11h0M8 15h0M12 15h0M16 15h0',kfu:'M4 20V7l8-4 8 4v13z M8 11h0M12 11h0M16 11h0M8 15h0M12 15h0M16 15h0'};
  const tile=(key,title,desc,disabled=false)=>'<button type="button" class="service-btn uni-first-choice" data-first-action="'+key+'" '+(disabled?'disabled':'')+'><span class="uni-first-icon">'+svg(paths[key])+'</span><span class="uni-first-copy"><b>'+title+'</b><small>'+desc+'</small></span><span aria-hidden="true">›</span></button>';
  const heading=(h,body,step)=>'<section class="service-hero uni-first-entry"><div class="uni-first-progress" aria-label="Шаг '+step+' из 3">'+[1,2,3].map(n=>'<i class="'+(n<=step?'done':'')+'"></i>').join('')+'</div><div class="service-kicker">Шаг '+step+' из 3</div><h1 class="service-title">'+h+'</h1><p class="service-sub">'+body+'</p>';
  if(mode==='student'||mode==='teacher')return '<div class="service-page">'+heading('Ваш университет','Выберите вуз, расписание которого нужно',2)+'<div class="uni-first-list">'+tile('kgeu','КГЭУ','Казанский государственный энергетический университет')+tile('kfu','КФУ','Казанский федеральный университет · Скоро',true)+'</div><div class="service-actions">'+back+'</div></section></div>';
  return '<div class="service-page">'+heading('Кто вы?','Так мы настроим расписание под вас',1)+'<div class="uni-first-list">'+tile('student','Студент','Расписание группы, задачи и дедлайны')+tile('teacher','Преподаватель','Ваши занятия и аудитории')+'</div><p class="service-data-note">Для просмотра расписания имя и фамилия не нужны.</p></section></div>';
 }

 return {renderFirstEntry,emptyMessage,countPairs,renderDay,renderMonthGrid,renderTeachers,bindTeachers,renderTeacherDetail,teacherMatches,renderServiceStart,dateShift,weekDates,esc,card};
});
