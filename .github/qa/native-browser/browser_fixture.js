/* Executed only in a local isolated document. Actual pure candidate renderer exports,
 * hard-coded synthetic records, NO old main runtime, SDK, proof or request. */
'use strict';
const q = new URLSearchParams(location.search), platform = q.get('p'), theme = q.get('t'), expected = Number(q.get('w'));
const R = window.UniRc2Renderer, Q = window.UNIPersonalRoutes;
const results = [], day = '2027-01-02';
let current = '';
function check(ok, label, details = null) { results.push({screen: current,check: label,ok:!!ok,...(ok||details===null?{}:{details})}); }
function must(sel,n=1){ const e=document.querySelectorAll('#app '+sel);check(e.length===n,'count '+sel,{expected:n,actual:e.length});return e[0]; }
const data = {version:4,schemaVersion:4,updatedAt:1,tasks:[{id:'SYNTHETIC_T',title:'Тестовая задача с длинным названием для проверки переноса строки',subject:'Тестовая дисциплина',dueDate:day,note:'Тестовый комментарий',done:false,createdAt:1,updatedAt:1}],deadlines:[{id:'SYNTHETIC_D',title:'Тестовый дедлайн',subject:'Тестовая дисциплина',date:day,note:'',done:false,createdAt:1,updatedAt:1}],events:[],reminders:{enabled:false,taskDays:1,deadlineDays:1,eventDays:1},hostel:{totalGoal:250,adminGoal:100,socialGoal:150,work:[{id:'SYNTHETIC_W',date:day,title:'Тестовая работа',minutes:20,points:2}],social:[]}};
const lessons=[{date:day,start:'08:00',end:'09:30',subject:'Тестовая дисциплина с очень длинным названием',teacher:'Тестовый преподаватель с длинным именем',teacherId:'900000010',room:'Аудитория 123',type:'lek',lessonNumber:1},{date:day,start:'09:40',end:'11:10',subject:'Практическое занятие',teacher:'Тестовый преподаватель',teacherId:'900000011',room:'Аудитория 124',type:'pr',lessonNumber:2}];
const getRaw=d=>d===day?lessons:[], project=s=>({lessons:s.lessons,events:[],orphans:[]});
const ctx={date:day,today:day,getRaw,logicalKey:l=>l.start,project,overlay:{status:'none'},officialOnly:true,settings:{showTypes:true},fresh:true,now:490,allowEdit:false};
const render = async (name, html, checks)=>{
 current=name;const app=document.getElementById('app');
 app.innerHTML=html; // exact candidate pure renderer output, synthetic data only
 await document.fonts.ready; await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 check(window.innerWidth===expected,'expected viewport',{expected,actual:window.innerWidth});
 check(document.documentElement.scrollWidth<=document.documentElement.clientWidth+1,'document horizontal overflow',{scroll:document.documentElement.scrollWidth,width:document.documentElement.clientWidth});
 check(app.scrollWidth<=app.clientWidth+1,'app horizontal overflow',{scroll:app.scrollWidth,width:app.clientWidth});
 const visible=[...app.querySelectorAll('button,input,textarea,select')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none'&&!e.closest('[hidden]'));
 const out=visible.filter(e=>{const b=e.getBoundingClientRect();return b.left < -1 || b.right > document.documentElement.clientWidth+1 || b.width<1 || b.height<1;});
 check(out.length===0,'control geometry',{count:out.length,first:out.slice(0,4).map(e=>({tag:e.tagName,id:e.id,width:e.getBoundingClientRect().width,right:e.getBoundingClientRect().right}))});
 checks();
};
function grid(sel, columns){const e=must(sel);if(e){const c=getComputedStyle(e);check(c.display==='grid','grid display '+sel,{display:c.display});check(c.gridTemplateColumns.trim().split(/\s+/).length===columns,'grid columns '+sel,{columns:c.gridTemplateColumns});}}
function target(sel,n,minW,minH){const es=[...document.querySelectorAll('#app '+sel)];check(es.length===n,'target count '+sel,{expected:n,actual:es.length});for(const e of es){const b=e.getBoundingClientRect();check(b.width>=minW-.5&&b.height>=minH-.5,'minimum target '+sel,{w:b.width,h:b.height,minW,minH})}}
function box(sel){const e=must(sel);if(e){const b=e.getBoundingClientRect();check(b.width>0&&b.height>0,'computed box '+sel,{w:b.width,h:b.height});check(getComputedStyle(e).display!=='none','computed display '+sel);}}
(async()=>{try{
 if(!R||!Q)throw Error('missing candidate renderer');
 // No SDK, no real or fake auth proof. Only this public-layer view context exists.
 check(!window.Telegram&&!window.vkBridge,'no native SDK');
 await render('day',R.renderDay(ctx),()=>{must('.uni-week-day',7);must('.uni-native-card',2);must('.uni-live-progress');box('.uni-week');grid('.uni-week',7);target('.uni-day-action',2,44,44);target('.uni-week-day',7,1,44);});
 await render('month',R.renderMonthGrid({year:2027,month:0,selectedDate:day,today:day,groupName:'SYNTHETIC_GROUP',instituteName:'Тестовый институт',getRaw,selectedBlock:R.renderDay({...ctx,compact:true})}),()=>{must('.cal-day[data-date]',31);grid('.uni-month-grid',7);must('.uni-month-legend');});
 await render('teachers',R.renderTeachers({scope:'all',status:'ready',items:[{id:'900000010',name:'Тестовый преподаватель',subjects:['Тестовая дисциплина']},{id:'900000011',name:'Преподаватель с очень длинным именем для проверки переноса',subjects:['Тестовая дисциплина']}],hasIndex:true,query:''}),()=>{must('.uni-teacher-row',2);box('#teacher-search-input');box('#uni-teacher-refresh');target('.uni-teacher-row',2,44,44);});
 await render('service','<div class="service-page uni-service-home uni-legacy-r4-surface">'+R.renderServiceStart({group:'SYNTHETIC_GROUP',subjectCount:1,totalPoints:2,goal:250})+Q.homeLists(data,day)+'</div>',()=>{must('[data-service-action="study"]',3);must('[data-service-action="reminders"]');must('[data-service-action="hostel"]');must('.service-deadlines-section');must('.service-tasks-section');});
 const studyCtx={today:day,subjects:['Тестовая дисциплина'],filter:'all',query:'',subject:'',noSubject:false,hasNote:()=>false,customNote:platform==='vk'};
 await render('study',Q.study(data,studyCtx),()=>{must('[data-p-action="task"]');must('[data-p-action="deadline"]');must('[data-p-toggle="task"]');must('[data-p-toggle="deadline"]');});
 for (const panel of ['overview','admin','social','history']){
 await render('hostel-'+panel,Q.hostel(data,panel,day,true),()=>{must('.hostel-module-nav');must('[data-p-action="hostel-overview"]');must('[data-p-action="hostel-admin"]');must('[data-p-action="hostel-social"]');must('[data-p-action="hostel-history"]');if(panel==='admin'){box('#p-work-minutes');box('#p-work-date')}if(panel==='social'){box('#p-social-date')}});
 }
 await render('calendar',Q.calendar(data,'2027-01',day,getRaw),()=>{grid('.service-calendar-grid',7);must('[data-p-action="calendar-prev"]');must('[data-p-action="calendar-next"]');});
 await render('first-entry',R.renderFirstEntry('role'),()=>{must('.uni-first-choice',2);target('.uni-first-choice',2,44,72);});
 // Assert theme variables actually apply rather than relying on selector presence.
 current='style'; const surface=document.querySelector('.uni-legacy-r4-surface'), style=getComputedStyle(surface);
 check(style.getPropertyValue('--bg').trim().length>0,'candidate theme variable');
 check(style.getPropertyValue('--uni-acct').trim().length>0,'candidate visual token');
}catch(e){check(false,'exception',{message:String(e).slice(0,240)});}
window.__qa={platform,theme,expected,results};})();
