/* Executed only in a local isolated document. Actual pure candidate renderer exports,
 * hard-coded synthetic records, NO old main runtime, SDK, proof or request. */
'use strict';
const q = new URLSearchParams(location.search), platform = q.get('p'), theme = q.get('t'), expected = Number(q.get('w')), shot=q.get('shot');
const R = window.UniRc2Renderer, Q = window.UNIPersonalRoutes, Shell = window.UniR4Shell, F=window.UniQAVisualFragments, Editor=window.UniR4EditorMarkup;
const results = [], day = '2027-01-02';
let current = '';
function check(ok, label, details = null) { results.push({screen: current,check: label,ok:!!ok,...(ok||details===null?{}:{details})}); }
function viewNodes(sel){return document.querySelectorAll('#app '+sel+', #uni-header-slot '+sel)}
function must(sel,n=1){ const e=viewNodes(sel);check(e.length===n,'count '+sel,{expected:n,actual:e.length});return e[0]; }
const data = {version:4,schemaVersion:4,updatedAt:1,tasks:[{id:'SYNTHETIC_T',title:'Тестовая задача с длинным названием для проверки переноса строки',subject:'Тестовая дисциплина',dueDate:day,note:'Тестовый комментарий',done:false,createdAt:1,updatedAt:1}],deadlines:[{id:'SYNTHETIC_D',title:'Тестовый дедлайн',subject:'Тестовая дисциплина',date:day,note:'',done:false,createdAt:1,updatedAt:1}],events:[],reminders:{enabled:false,taskDays:1,deadlineDays:1,eventDays:1},hostel:{totalGoal:250,adminGoal:100,socialGoal:150,work:[{id:'SYNTHETIC_W',date:day,title:'Тестовая работа',minutes:20,points:2}],social:[]}};
const lessons=[{date:day,start:'08:00',end:'09:30',subject:'Тестовая дисциплина с очень длинным названием',teacher:'Тестовый преподаватель с длинным именем',teacherId:'900000010',room:'Аудитория 123',type:'lek',lessonNumber:1},{date:day,start:'09:40',end:'11:10',subject:'Практическое занятие',teacher:'Тестовый преподаватель',teacherId:'900000011',room:'Аудитория 124',type:'pr',lessonNumber:2}];
const getRaw=d=>d===day?lessons:[], project=s=>({lessons:s.lessons,events:[],orphans:[]});
const ctx={date:day,today:day,getRaw,logicalKey:l=>l.start,project,overlay:{status:'none'},officialOnly:true,settings:{showTypes:true},fresh:true,now:490,allowEdit:false};
const render = async (name, html, checks)=>{
 current=name;const app=document.getElementById('app');
 app.innerHTML=html; // exact candidate pure renderer output, synthetic data only
 const mode=name==='day'||name==='first-entry'?'today':name==='month'?'month':name==='teachers'?'teachers':'service';
 // Invoke the exact production-reused, digest-approved shell adapter, not test code.
 // This is the only route mutation; no fixture-side active classes or docking.
 Shell.mount(document,mode);
 await document.fonts.ready; await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 Shell.visualSync(document,window,Date.parse('2027-01-02T08:10:00Z'));
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 if(['day','month','teachers','service'].includes(name)){
   await new Promise(resolve=>setTimeout(resolve,200));
   shellChecks(name,mode);
 }
 if(name.startsWith('hostel-'))hostelChipChecks();
 check(window.innerWidth===expected,'expected viewport',{expected,actual:window.innerWidth});
 check(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'document horizontal overflow',{scroll:document.documentElement.scrollWidth,width:document.documentElement.clientWidth});
 check(app.scrollWidth<=app.clientWidth+1,'app horizontal overflow',{scroll:app.scrollWidth,width:app.clientWidth});
 const visible=[...document.querySelectorAll('#app button,#app input,#app textarea,#app select,#uni-header-slot button,#uni-header-slot input,#uni-header-slot textarea,#uni-header-slot select')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none'&&!e.closest('[hidden]'));
 const out=visible.filter(e=>{const b=e.getBoundingClientRect();return b.left < -1 || b.right > document.documentElement.clientWidth+1 || b.width<1 || b.height<1;});
 check(out.length===0,'control geometry',{count:out.length,first:out.slice(0,4).map(e=>({tag:e.tagName,id:e.id,width:e.getBoundingClientRect().width,right:e.getBoundingClientRect().right}))});
 checks();
};
function grid(sel, columns){const e=must(sel);if(e){const c=getComputedStyle(e);check(c.display==='grid','grid display '+sel,{display:c.display});check(c.gridTemplateColumns.trim().split(/\s+/).length===columns,'grid columns '+sel,{columns:c.gridTemplateColumns});}}
function target(sel,n,minW,minH){const es=[...viewNodes(sel)];check(es.length===n,'target count '+sel,{expected:n,actual:es.length});for(const e of es){const b=e.getBoundingClientRect();check(b.width>=minW-.5&&b.height>=minH-.5,'minimum target '+sel,{w:b.width,h:b.height,minW,minH})}}
function box(sel){const e=must(sel);if(e){const b=e.getBoundingClientRect();check(b.width>0&&b.height>0,'computed box '+sel,{w:b.width,h:b.height});check(getComputedStyle(e).display!=='none','computed display '+sel);}}
function shown(e){return !!e&&e.getClientRects().length>0&&!e.closest('[hidden]')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility==='visible'}
function rect(e){return e.getBoundingClientRect()}
function rgbaTransparent(v){return v==='rgba(0, 0, 0, 0)'||v==='transparent'}
function colorValue(token){const e=document.createElement('span');e.style.cssText='position:absolute;visibility:hidden;pointer-events:none;color:'+token;document.body.append(e);const v=getComputedStyle(e).color;e.remove();return v}
function tokenPaint(property,token){
 const e=document.createElement('span');e.style.position='absolute';e.style.visibility='hidden';e.style.pointerEvents='none';e.style.setProperty(property,token);document.body.append(e);const c=getComputedStyle(e),v={backgroundColor:c.backgroundColor,backgroundImage:c.backgroundImage,boxShadow:c.boxShadow};e.remove();return v;
}
function serviceAllLinkChecks(){
 const root=getComputedStyle(document.documentElement),links=[...document.querySelectorAll('#app .uni-service-home .service-section-title > .service-btn[data-study-target]')];
 check(links.length===2&&links.every(e=>shown(e)&&e.textContent.trim()==='Все'),'cascade exact two visible service All links');
 const color=colorValue(root.getPropertyValue('--uni-acct').trim());
 for(const e of links){const c=getComputedStyle(e),target=e.getAttribute('data-study-target');
  check(c.backgroundImage==='none'&&rgbaTransparent(c.backgroundColor)&&c.boxShadow==='none','cascade '+target+' All transparent and no chip shadow',{image:c.backgroundImage,color:c.backgroundColor,shadow:c.boxShadow});
  check(c.color===color&&[c.borderTopWidth,c.borderRightWidth,c.borderBottomWidth,c.borderLeftWidth].every(x=>parseFloat(x)===0),'cascade '+target+' All approved accent and no border',{color:c.color,expected:color,border:c.borderTopWidth});
  check(rect(e).height>=43.5,'cascade '+target+' All minimum 44px target',{height:rect(e).height});
 }
}
function hostelChipChecks(){
 const root=getComputedStyle(document.documentElement),nav=document.querySelector('#app .service-hostel-module .hostel-module-nav'),buttons=[...nav?.querySelectorAll(':scope > .service-btn')||[]],active=buttons.filter(e=>e.getAttribute('aria-pressed')==='true');
 check(buttons.length===4&&active.length===1&&shown(active[0]),'cascade hostel four tabs and single visible selected');
 if(active.length!==1)return;
 const e=active[0],c=getComputedStyle(e),fill=tokenPaint('background',root.getPropertyValue('--uni-sel').trim()),shadow=tokenPaint('box-shadow',root.getPropertyValue('--uni-selsh').trim()),edge=colorValue(root.getPropertyValue('--uni-selbd').trim());
 check(c.backgroundColor===fill.backgroundColor&&c.backgroundImage===fill.backgroundImage&&(c.backgroundImage!=='none'||!rgbaTransparent(c.backgroundColor)),'cascade selected hostel tab exact approved fill',{actual:[c.backgroundColor,c.backgroundImage],expected:[fill.backgroundColor,fill.backgroundImage]});
 check(c.color==='rgb(255, 255, 255)'&&c.borderTopColor===edge&&c.boxShadow===shadow.boxShadow,'cascade selected hostel tab white text/approved border and shadow',{color:c.color,border:c.borderTopColor,expectedBorder:edge,shadow:c.boxShadow,expectedShadow:shadow.boxShadow});
}
function pillCheck(container,active,tag){
 if(!container||!active){check(false,'shell '+tag+' pill missing');return}
 const p=getComputedStyle(container,'::before'),c=getComputedStyle(container);
 check(container.classList.contains('uni-pill-ready'),'shell '+tag+' real production pill class');
 check(p.content!=='none'&&p.content!=='normal'&&p.display!=='none'&&(!rgbaTransparent(p.backgroundColor)||p.backgroundImage!=='none'),'shell '+tag+' visible pseudo pill',{content:p.content,bg:p.backgroundColor,image:p.backgroundImage});
 for(const [k,v] of [['x',active.offsetLeft],['y',active.offsetTop],['w',active.offsetWidth],['h',active.offsetHeight]])check(Math.abs(parseFloat(c.getPropertyValue('--uni-pill-'+k))-v)<=1,'shell '+tag+' pill offset '+k,{actual:c.getPropertyValue('--uni-pill-'+k),expected:v});
 check(Math.abs(parseFloat(p.width)-active.offsetWidth)<=1.5&&Math.abs(parseFloat(p.height)-active.offsetHeight)<=1.5,'shell '+tag+' computed pill size',{width:p.width,height:p.height,expected:[active.offsetWidth,active.offsetHeight]});
}
function shellChecks(name,mode){
 if(name==='service')serviceAllLinkChecks();
 const root=document.documentElement,body=document.body,wrap=document.querySelector('.wrap'),top=document.querySelector('.top-shell'),bar=document.querySelector('.topbar'),slot=document.getElementById('uni-header-slot'),schedule=document.querySelector('.schedule-shell'),app=document.getElementById('app'),status=document.getElementById('status-line'),tabs=document.getElementById('tabs'),footer=document.querySelector('.kgeu-footer');
 if(![wrap,top,bar,slot,schedule,app,status,tabs,footer].every(Boolean)){check(false,'shell actual outer structure missing');return}
 const rs=getComputedStyle(root),bs=getComputedStyle(body),ts=getComputedStyle(top),ss=getComputedStyle(schedule),fs=getComputedStyle(footer);
 const token=rs.getPropertyValue('--uni-bg').trim(),rootColor=rs.backgroundColor;
 check(root.classList.contains('uni-rc2')&&root.classList.contains(platform+'-'+theme),'shell actual approved root theme');
 check(rs.backgroundImage.includes('radial-gradient')&&(rs.backgroundImage.match(/radial-gradient/g)||[]).length===2,'shell root continuous two-corner gradient',{image:rs.backgroundImage.slice(0,240)});
 check(rs.backgroundSize.split(',').every(x=>x.trim()==='100% 100%')&&rs.backgroundRepeat.split(',').every(x=>x.trim()==='no-repeat'),'shell root canvas geometry',{size:rs.backgroundSize,repeat:rs.backgroundRepeat});
 check(!!token&&rootColor===colorValue(token)&&!rgbaTransparent(rootColor)&&rootColor!=='rgb(255, 255, 255)','shell correct nonwhite root canvas color',{token,actual:rootColor});
 const channels=(rootColor.match(/[0-9]+/g)||[]).slice(0,3).map(Number);
 check(channels.length===3&&(theme==='dark'?channels.every(x=>x<100):channels.every(x=>x>200)&&channels.some(x=>x<250)),'shell theme color range',{actual:rootColor});
 check(rs.minHeight==='100%'||parseFloat(rs.minHeight)>=window.innerHeight-1,'shell root full viewport height',{actual:rs.minHeight});
 check(bs.backgroundImage==='none'&&rgbaTransparent(bs.backgroundColor)&&bs.isolation==='isolate','shell body transparent and isolated',{image:bs.backgroundImage,color:bs.backgroundColor,isolation:bs.isolation});
 const bp=getComputedStyle(body,'::before');check(bp.display==='none'||bp.content==='none','shell no composited gradient overlay',{display:bp.display,content:bp.content});
 check(ss.backgroundImage==='none'&&rgbaTransparent(ss.backgroundColor),'shell schedule no detached gradient rectangle',{image:ss.backgroundImage,color:ss.backgroundColor});
 check(ts.backgroundImage!==rs.backgroundImage&&!ts.backgroundImage.includes('radial-gradient'),'shell header glass not duplicate root gradient',{image:ts.backgroundImage});
 check(parseFloat(ts.borderBottomLeftRadius)>=26&&parseFloat(ts.borderBottomRightRadius)>=26,'shell header approved lower radius',{left:ts.borderBottomLeftRadius,right:ts.borderBottomRightRadius});
 check(top.contains(bar)&&top.contains(slot)&&wrap.contains(top)&&wrap.contains(schedule),'shell actual unified header/dock ancestry');
 const br=rect(bar),tr=rect(top),sr=rect(schedule);
 check(br.top>=tr.top-1&&br.bottom<=tr.bottom+1&&sr.top>=tr.bottom-1,'shell header and schedule ordered without overlap',{barBottom:br.bottom,headerBottom:tr.bottom,scheduleTop:sr.top});
 const controls=[...bar.querySelectorAll('.top-actions button')].filter(shown);
 const stray=[...body.querySelectorAll('button,input,textarea,select')].filter(e=>{if(!shown(e)||top.contains(e)||schedule.contains(e)||tabs.contains(e))return false;const r=rect(e);if(r.bottom<=0||r.top>=window.innerHeight||r.right<=0||r.left>=root.clientWidth)return false;for(let x=e;x&&x!==body;x=x.parentElement)if(Number(getComputedStyle(x).opacity)===0)return false;return true});
 check(stray.length===0,'shell no visible legacy controls outside header/content/nav',{count:stray.length});
 check(controls.length===3&&['btn-share','btn-refresh','btn-group'].every(x=>controls.some(e=>e.id===x)),'shell only approved public header actions',{count:controls.length});
 check(controls.every(e=>rect(e).width>=43.5&&rect(e).height>=43.5),'shell header controls 44px');
 const heading=bar.querySelector('.brand h1');
 const routeTitle=name==='service'?'Сервис':name==='teachers'?'Преподаватели':'UNI';
 check(shown(heading)&&heading.textContent.trim()===routeTitle,'shell dynamic route title',{expected:routeTitle,actual:heading?.textContent.trim()});
 const teacherSub=bar.querySelector('.uni-r7-teacher-sub'),groupSub=bar.querySelector('#group-sub');
 check(name==='teachers'?shown(teacherSub)&&!shown(groupSub):!shown(teacherSub)&&shown(groupSub),'shell single route-specific subtitle');
 const duplicate=name==='service'?app.querySelector('.uni-service-start>.uni-service-heading'):name==='teachers'?app.querySelector('#uni-teacher-directory>.uni-teacher-heading'):null;
 if(duplicate)check(app.classList.contains('uni-compact-top-level')&&!shown(duplicate),'shell no duplicate service/teacher heading');
 else if(name==='service'||name==='teachers')check(false,'shell expected inner heading available for compact title');
 if(name==='day'||name==='month'){
  const block=name==='day'?slot.querySelector('.uni-week-head'):slot.querySelector('.uni-month-heading');
  check(!slot.hidden&&shown(block)&&!app.querySelector(name==='day'?'.uni-week-head':'.uni-month-heading'),'shell actual docked route heading');
  if(block){const r=rect(block);check(r.top>=tr.top-1&&r.bottom<=tr.bottom+2,'shell dock within same glass header',{top:r.top,bottom:r.bottom,headerBottom:tr.bottom})}
  if(name==='month'){const context=block?.querySelector('p');check(!!context&&context.classList.contains('uni-redundant-context')&&!shown(context),'shell month redundant context hidden');}
  if(name==='day'){const week=slot.querySelector('#uni-week-strip'),active=week?.querySelector('.uni-week-day.uni-selected');pillCheck(week,active,'week');}
 }else check(slot.hidden&&!shown(slot),'shell no stale week/month dock');
 const below=name!=='teachers';
 check((below?schedule:bar).nextElementSibling===status&&status.classList.contains('uni-preview-bottom-status')===below,'shell status dock approved location',{below});
 if(below)check(rect(status).top>=sr.bottom-1,'shell status below content geometry');
 const nav=getComputedStyle(tabs),navRect=rect(tabs),buttons=[...tabs.querySelectorAll('button[data-mode]')].filter(shown);
 check(tabs.parentElement===body&&nav.position==='fixed'&&nav.display==='grid','shell bottom navigation actual fixed body-level grid',{position:nav.position,display:nav.display});
 check(navRect.width<=561&&navRect.left>=-1&&navRect.right<=root.clientWidth+1&&Math.abs(window.innerHeight-navRect.bottom-12)<=2,'shell bottom navigation approved geometry',{width:navRect.width,bottom:window.innerHeight-navRect.bottom});
 check(parseFloat(nav.borderTopLeftRadius)>=31&&parseFloat(nav.borderTopRightRadius)>=31,'shell rounded navigation glass',{radius:nav.borderTopLeftRadius});
 check(buttons.length===4&&buttons.map(e=>e.dataset.mode).join(',')==='today,month,service,teachers','shell exactly four visible navigation items',{actual:buttons.map(e=>e.dataset.mode)});
 check(buttons.every(e=>{const icon=e.querySelector('svg');return shown(icon)&&Math.abs(rect(icon).width-22)<=1&&Math.abs(rect(icon).height-22)<=1&&rect(e).height>=51.5}),'shell all active and inactive icons visible 22px, nav controls >=52px');
 const active=buttons.filter(b=>b.classList.contains('active')&&b.getAttribute('aria-pressed')==='true');
 check(active.length===1&&active[0]?.dataset.mode===mode&&buttons.filter(b=>b.classList.contains('active')||b.getAttribute('aria-pressed')==='true').length===1,'shell one active route tab',{expected:mode,actual:active.map(b=>b.dataset.mode)});
 pillCheck(tabs,active[0],'nav');
 check(fs.display==='flex'&&fs.flexDirection==='row'&&parseFloat(fs.borderTopWidth)===0&&parseFloat(fs.borderLeftWidth)===0,'shell footer approved row and no panel border',{display:fs.display,direction:fs.flexDirection,border:fs.borderTopWidth});
 check(fs.backgroundImage==='none'&&rgbaTransparent(fs.backgroundColor),'shell footer no detached gradient rectangle',{image:fs.backgroundImage,color:fs.backgroundColor});
 const author=footer.querySelector('.author-brand'),uni=footer.querySelector('.kgeu-footer-main');
 check(shown(author)&&shown(uni)&&author.textContent.replace(/\s+/g,' ').trim()==='Разработчик themitrofanov','shell approved compact partner/author footer');
 check([author?.querySelector('strong'),uni?.querySelector('strong')].every(e=>e&&Math.abs(parseFloat(getComputedStyle(e).fontSize)-11)<=.5),'shell footer title size 11px');
 const logos=[...footer.querySelectorAll('img')];check(logos.length===2&&logos.every(e=>shown(e)&&e.naturalWidth>0&&Math.abs(rect(e).width-26)<=1&&Math.abs(rect(e).height-26)<=1),'shell footer two visible 26px logos');
 const snowH=top.querySelectorAll('.uni-season-snow'),snowN=tabs.querySelectorAll('.uni-season-snow');
 check(root.classList.contains('uni-season-winter')&&snowH.length===1&&snowN.length===1&&snowH[0].querySelectorAll('.uni-season-flake').length===18&&snowN[0].querySelectorAll('.uni-season-flake').length===8,'shell exact winter layers once (18 header, 8 nav)');
 check([...snowH,...snowN].every(e=>getComputedStyle(e).pointerEvents==='none'),'shell winter decorative layers do not intercept controls');
 if(name==='teachers'){
  const list=app.querySelector('#uni-teacher-directory .uni-teacher-list.teacher-search-list'),rows=[...app.querySelectorAll('.uni-teacher-row')],cs=list&&getComputedStyle(list);
  check(!!cs&&Math.abs(parseFloat(cs.rowGap)-8)<=.5&&parseFloat(cs.borderTopWidth)===0&&rgbaTransparent(cs.backgroundColor)&&cs.backgroundImage==='none','shell teacher list transparent separated gap8',{gap:cs?.rowGap,bg:cs?.backgroundColor});
  check(rows.length===2&&rows.every(r=>{const c=getComputedStyle(r);return Math.abs(parseFloat(c.borderTopLeftRadius)-16)<=.5&&Math.abs(parseFloat(c.borderTopWidth)-1)<=.5&&(c.backgroundImage!=='none'||!rgbaTransparent(c.backgroundColor))}),'shell each teacher row distinct 16px card with border');
  if(rows.length===2)check(Math.abs(rect(rows[1]).top-rect(rows[0]).bottom-8)<=1,'shell teacher cards actual 8px gap');
 }
}
const teacherMarkup=()=>R.renderTeachers({scope:'all',status:'ready',items:[{id:'900000010',name:'Тестовый преподаватель',subjects:['Тестовая дисциплина']},{id:'900000011',name:'Преподаватель с очень длинным именем для проверки переноса',subjects:['Тестовая дисциплина']}],hasIndex:true,query:''});
const reminderMarkup=(pending=false)=>F.reminders(data,day,{state:'ready',rows:[{id:'SYNTHETIC_REMINDER',title:'Тестовое напоминание',date:'2027-01-03',time:'13:00',note:'Синтетический текст'}],pending,unknown:pending,draft:{title:'',note:'',date:'2027-01-03',time:'13:00'}},platform==='vk');
function reminderChecks(pending){
 const vk=platform==='vk',prefix=vk?'p-reminder-':'telegram-reminder-';
 for(const key of ['title','date','time','note']){const field=must('#'+prefix+key);box('#'+prefix+key);if(field)check(field.disabled===pending,'reminder field pending gate '+key);}
 const create=vk?must('[data-vk-personal-reminder-form] button[type="submit"]'):must('[data-reminder-add]'),remove=must(vk?'[data-vk-reminder-delete]':'[data-reminder-delete]');
 if(create)check(create.disabled===pending,'reminder create pending gate');
 if(remove)check(remove.disabled===pending,'reminder delete pending gate');
 must('[data-r4-reminder-refresh]');must('.personal-reminder-section');
 if(vk){must('[data-reminders-toggle]');must('[data-service-action="request-notifications"]')}
 const form=vk?must('[data-vk-personal-reminder-form]'):null;
 if(form)check(['title','date','time','note'].every(k=>form.elements.namedItem(k)),'reminder actual VK form named fields');
 if(pending)check(document.getElementById('app').textContent.includes('Результат не подтверждён'),'reminder visible unknown-effect fence');
}
async function editorDialog(kind,keep=false){
 current='editor-'+kind;
 const d=document.createElement('dialog');d.id='uni-r4-personal-editor';d.className='personal-form personal-edit-form';d.setAttribute('aria-labelledby','p-form-title');
 // Exact production-reused pure markup; no live editor/commit/click handler.
 d.innerHTML=Editor.render(kind,'Тестовая дисциплина',day,platform==='vk','Синтетическая заметка',R.esc);
 document.body.appendChild(d);d.showModal();
 await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 const bounds=rect(d);
 check(d.open&&shown(d)&&d.getAttribute('aria-labelledby')==='p-form-title'&&!!d.querySelector('#p-form-title'),'editor actual native dialog structure');
 check(bounds.width<=document.documentElement.clientWidth+1&&bounds.left>=-1&&bounds.right<=document.documentElement.clientWidth+1&&d.scrollWidth<=d.clientWidth+1,'editor horizontal overflow',{width:bounds.width,scroll:d.scrollWidth,client:d.clientWidth});
 check(bounds.height<=window.innerHeight+1&&bounds.top>=-1&&bounds.bottom<=window.innerHeight+1,'editor viewport height bounds',{height:bounds.height,top:bounds.top,bottom:bounds.bottom});
 const form=d.querySelector('form.personal-editor'),cancel=d.querySelector('[data-p-action="cancel"]'),save=d.querySelector('button[type="submit"]');
 check(!!form&&shown(cancel)&&shown(save)&&rect(cancel).height>=43.5&&rect(save).height>=43.5,'editor exact two actions and minimum targets');
 const controls=[...d.querySelectorAll('input,textarea,button')].filter(shown);
 check(controls.every(e=>{const r=rect(e);return r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.height>=43.5}),'editor visible fields fit dialog width/44px');
 const date=d.querySelector('#p-date');
 if(['task','deadline','event'].includes(kind))check(!!d.querySelector('#p-title')&&!!date&&date.required===(kind!=='task'),'editor date semantics');
 if(kind==='event')check(!!d.querySelector('#p-points'),'editor event points field');
 if(kind==='note'||kind==='custom-note')check(!!d.querySelector('#p-note')&&(kind!=='custom-note'||!!d.querySelector('#p-note-subject')),'editor note fields');
 if(!keep){d.close();d.remove();}
}
(async()=>{try{
 if(!R||!Q||!F||!Editor||!window.UNIAppearance||!window.UniWinterSeason||!Shell||typeof Shell.mount!=='function'||typeof Shell.visualSync!=='function')throw Error('missing candidate renderer/shell adapter');
 // Only synthetic display labels, no class/style or layout mutation.
 document.getElementById('group-sub').textContent='SYNTHETIC_GROUP · Тестовый институт';
 document.getElementById('status-text').textContent='Синтетическое расписание проверено';
 if(shot){
  if(theme!=='light'||expected!==390||!['day','month','service','settings','teachers','hostel','reminders','task'].includes(shot))throw Error('invalid screenshot fixture');
  if(shot==='month')await render('month',R.renderMonthGrid({year:2027,month:0,selectedDate:day,today:day,groupName:'SYNTHETIC_GROUP',instituteName:'Тестовый институт',getRaw,selectedBlock:R.renderDay({...ctx,compact:true})}),()=>{});
  else if(shot==='teachers')await render('teachers',teacherMarkup(),()=>{});
  else if(shot==='hostel')await render('hostel-overview',Q.hostel(data,'overview',day,true),()=>{});
  else if(shot==='reminders')await render('reminders-ready',reminderMarkup(),()=>reminderChecks(false));
  else if(shot==='service'||shot==='task')await render('service','<div class="service-page uni-service-home uni-legacy-r4-surface">'+R.renderServiceStart({group:'SYNTHETIC_GROUP',subjectCount:1,totalPoints:2,goal:250})+Q.homeLists(data,day)+'</div>',()=>{});
  else await render('day',R.renderDay(ctx),()=>{});
  if(shot==='settings'){
   // Synthetic-only visual evidence: open the actual candidate native dialog.
   // No application click handler, account, storage or directory request runs.
   const dlg=document.getElementById('group-modal'),label=document.getElementById('settings-current-group');
   if(!(dlg instanceof HTMLDialogElement)||dlg.open)throw Error('settings visual dialog unavailable');
   if(label)label.textContent='Тестовый институт · SYNTHETIC_GROUP';
   F.settingsPaint(theme);dlg.setAttribute('aria-hidden','false');dlg.showModal();document.getElementById('group-close')?.focus({preventScroll:true});
   await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   if(!dlg.open||!shown(dlg))throw Error('settings visual dialog failed to open');
   check(dlg.querySelector('[data-uni-theme="light"]')?.getAttribute('aria-pressed')==='true'&&dlg.querySelector('[data-density="standard"]')?.getAttribute('aria-pressed')==='true','settings exact synthetic preference paint');
  }
  if(shot==='task')await editorDialog('task',true);
  window.__qaShot={ready:true,mode:shot,layoutOk:results.every(r=>r.ok)};
  return;
 }
 // No SDK, no real or fake auth proof. Only this public-layer view context exists.
 check(!window.Telegram&&!window.vkBridge,'no native SDK');
 await render('day',R.renderDay(ctx),()=>{must('.uni-week-day',7);must('.uni-native-card',2);must('.uni-live-progress');box('.uni-week');grid('.uni-week',7);target('.uni-day-action',2,44,44);target('.uni-week-day',7,1,44);});
 await render('month',R.renderMonthGrid({year:2027,month:0,selectedDate:day,today:day,groupName:'SYNTHETIC_GROUP',instituteName:'Тестовый институт',getRaw,selectedBlock:R.renderDay({...ctx,compact:true})}),()=>{must('.cal-day[data-date]',31);grid('.uni-month-grid',7);must('.uni-month-legend');});
 await render('teachers',R.renderTeachers({scope:'all',status:'ready',items:[{id:'900000010',name:'Тестовый преподаватель',subjects:['Тестовая дисциплина']},{id:'900000011',name:'Преподаватель с очень длинным именем для проверки переноса',subjects:['Тестовая дисциплина']}],hasIndex:true,query:''}),()=>{must('.uni-teacher-row',2);box('#teacher-search-input');box('#uni-teacher-refresh');target('.uni-teacher-row',2,44,44);});
 await render('service','<div class="service-page uni-service-home uni-legacy-r4-surface">'+R.renderServiceStart({group:'SYNTHETIC_GROUP',subjectCount:1,totalPoints:2,goal:250})+Q.homeLists(data,day)+'</div>',()=>{must('[data-service-action="study"]',3);must('[data-service-action="reminders"]');must('[data-service-action="hostel"]');must('.service-deadlines-section');must('.service-tasks-section');});
 const studyCtx={today:day,subjects:['Тестовая дисциплина'],filter:'all',query:'',subject:'',noSubject:false,hasNote:()=>false,customNote:platform==='vk'};
 await render('study',Q.study(data,studyCtx),()=>{must('[data-p-action="task"]');must('[data-p-action="deadline"]');must('[data-p-toggle="task"]');must('[data-p-toggle="deadline"]');});
 for (const panel of ['overview','admin','social','history']){
 await render('hostel-'+panel,Q.hostel(data,panel,day,true),()=>{must('.hostel-module-nav');must('[data-p-action="hostel-overview"]');must('[data-p-action="hostel-admin"]');must('[data-p-action="hostel-social"]');must('[data-p-action="hostel-history"]');if(panel==='admin'){box('#p-work-minutes');box('#p-work-date')}if(panel==='social'){box('#p-social-date');must('#p-social-file');must('[data-p-action="attachment-clear"]');must('#p-social-file-status')}});
 }
 await render('reminders-ready',reminderMarkup(),()=>reminderChecks(false));
 await render('reminders-pending',reminderMarkup(true),()=>reminderChecks(true));
 await render('calendar',Q.calendar(data,'2027-01',day,getRaw),()=>{grid('.service-calendar-grid',7);must('[data-p-action="calendar-prev"]');must('[data-p-action="calendar-next"]');});
 await render('first-entry',R.renderFirstEntry('role'),()=>{must('.uni-first-choice',2);target('.uni-first-choice',2,44,72);});
 for(const kind of (platform==='vk'?['task','deadline','event','note','custom-note']:['task','deadline','event','note']))await editorDialog(kind);
 // Assert theme variables actually apply rather than relying on selector presence.
 current='style'; const style=getComputedStyle(document.documentElement);
 check(style.getPropertyValue('--bg').trim().length>0,'candidate theme variable');
 check(style.getPropertyValue('--uni-acct').trim().length>0,'candidate visual token');
}catch(e){check(false,'exception',{message:String(e).slice(0,240)});if(shot)window.__qaShot={ready:false,mode:shot};}
window.__qa={platform,theme,expected,results};})();
