'use strict';
(function(root,factory){const api=factory(typeof module!=='undefined'?require('./attachment-codec.js'):root.UNIAttachment);if(typeof module!=='undefined')module.exports=api;else root.UNIPersonal=api})(typeof window!=='undefined'?window:null,function(A){
const SERVICE='kgeu_student_service_v1', MAX=4*1024*1024;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const iso=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const txt=(x,max=4000)=>typeof x==='string'&&x.length<=max;
const norm=x=>String(x||'').trim().toLowerCase().replace(/\s+/g,' ');
const noteKey=(group,subject)=>/^[1-9]\d{0,14}$/.test(String(group))&&txt(subject,500)&&norm(subject)?'group:'+group+'::'+norm(subject):null;
const noteSubjects=(personal,group)=>{
 if(!/^[1-9]\d{0,14}$/.test(String(group))||!validPersonal(personal))return [];
 const prefix='group:'+group+'::';
 return Object.keys(personal.notes).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length)).filter(t=>noteKey(group,t)===prefix+t);
};
const empty=now=>({version:4,schemaVersion:4,updatedAt:now,tasks:[],deadlines:[],events:[],hostel:{totalGoal:250,adminGoal:100,socialGoal:150,work:[],social:[]},reminders:{enabled:false,taskDays:1,deadlineDays:1,eventDays:1}});
const personalEmpty=now=>({version:1,notes:{},updatedAt:now});
const validRows=a=>Array.isArray(a)&&a.length<=10000&&a.every(r=>obj(r)&&txt(r.id,150)&&r.id.length>0&&txt(r.title)&&r.title.trim())&&new Set(a.map(r=>r.id)).size===a.length;
const validService=d=>obj(d)&&d.version===4&&d.schemaVersion===4&&['tasks','deadlines','events'].every(k=>validRows(d[k]))&&obj(d.hostel)&&validRows(d.hostel.work)&&validRows(d.hostel.social)&&obj(d.reminders);
const validPersonal=d=>obj(d)&&d.version===1&&obj(d.notes)&&Object.keys(d.notes).length<=10000&&Object.values(d.notes).every(v=>txt(v,5000));
function create({storage,platform,scope,authorize,now=Date.now,id=()=>crypto.randomUUID()}){
 if(!['tg','vk'].includes(platform)||typeof scope!=='string'||!scope||typeof authorize!=='function')throw Error('configuration');
 const notes='kgeu_'+platform+'_personal_data_v1';
 const allowed=()=>authorize({platform,scope})===true;
 function load(key,validate,defaultValue){
  if(!allowed())return {ok:false,reason:'locked'};
  try{const raw=storage.getItem(key);if(!allowed())return{ok:false,reason:'locked'};if(raw===null)return{ok:true,raw,data:defaultValue(now())};
   if(typeof raw!=='string'||raw.length>MAX)return{ok:false,reason:'invalid'};
   const data=JSON.parse(raw);return validate(data)?{ok:true,raw,data}:{ok:false,reason:'invalid'};
  }catch{return{ok:false,reason:'storage'}}
 }
 const service=()=>load(SERVICE,validService,empty),personal=()=>load(notes,validPersonal,personalEmpty);
 function write(key,snapshot,validate,change){
  if(!allowed()||!snapshot?.ok)return {ok:false,reason:'locked'};
  try{
   if(storage.getItem(key)!==snapshot.raw)return{ok:false,reason:'changed'};
   // Never accept the mutable UI snapshot as authority. Reparse captured bytes.
   const d=snapshot.raw===null?(key===SERVICE?empty(now()):personalEmpty(now())):JSON.parse(snapshot.raw);
   if(!validate(d)||!change(d))return{ok:false,reason:'invalid'};
   d.updatedAt=now();const next=JSON.stringify(d);
   if(!validate(d)||next.length>MAX||!allowed()||storage.getItem(key)!==snapshot.raw)return{ok:false,reason:'changed'};
   storage.setItem(key,next);
   return allowed()&&storage.getItem(key)===next?{ok:true}:{ok:false,reason:'uncertain'};
  }catch{return{ok:false,reason:'storage'}}
 }
 function mutate(snapshot,kind,input){
  // Existing VK local preference only; no sender, permission or network effect.
  if(kind==='reminder-preference'){
   if(platform!=='vk'||!obj(input)||input.op!=='set'||typeof input.enabled!=='boolean'||Object.keys(input).length!==2)return{ok:false,reason:'invalid'};
   return write(SERVICE,snapshot,validService,d=>{d.reminders.enabled=input.enabled;return true});
  }
  const k={task:'tasks',deadline:'deadlines',event:'events'}[kind];
  if(!k||!obj(input))return{ok:false,reason:'invalid'};
  return write(SERVICE,snapshot,validService,d=>{
   if(input.op==='toggle'||input.op==='delete'){
    // Legacy has no durable event<->social identity; do not guess a deletion.
    if(kind==='event')return false;
    const i=d[k].findIndex(x=>x.id===input.id);if(i<0)return false;
    if(input.op==='delete')d[k].splice(i,1);else{d[k][i].done=!d[k][i].done;d[k][i].updatedAt=now()}return true;
   }
   if(input.op!=='create'||!txt(input.title,500)||!input.title.trim())return false;
   const date=input.date||'';
   if((kind==='task'&&date!==''&&!iso(date))||(kind!=='task'&&!iso(date)))return false;
   const createdAt=now(),record={id:kind[0]+'_'+id(),title:input.title.trim(),createdAt,updatedAt:createdAt};
   if(kind==='event'){
    if(!Number.isSafeInteger(input.points)||input.points<0||input.points>1000000)return false;
    record.date=date;record.points=input.points;
    d.hostel.social.push({id:'s_'+id(),title:record.title,date,points:input.points,note:'Добавлено из раздела мероприятий',fileName:'',fileData:'',createdAt,updatedAt:createdAt});
   }else{
    if(!txt(input.subject??'',500)||!txt(input.note??''))return false;
    record[kind==='task'?'dueDate':'date']=date;record.subject=(input.subject||'').trim();record.note=(input.note||'').trim();record.done=false;
   }
   d[k].push(record);return true;
  })
 }
 function hostel(snapshot,op,input={}){
  if(!obj(input))return{ok:false,reason:'invalid'};
  const integer=(n,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=1000000;
  return write(SERVICE,snapshot,validService,d=>{
   const h=d.hostel;
   if(op==='goals'){if(!integer(input.admin)||!integer(input.social))return false;h.adminGoal=input.admin;h.socialGoal=input.social;h.totalGoal=input.admin+input.social;return true}
   if(op==='delete-work'||op==='delete-social'){
    const key=op==='delete-work'?'work':'social',i=h[key].findIndex(x=>x.id===input.id);if(i<0)return false;
    // Exact legacy behavior: deleting a social score removes only that row.
    // Even generated score rows have independent identity; never delete event.
    h[key].splice(i,1);return true;
   }
   if(!iso(input.date)||!txt(input.title??'',500))return false;
   const stamp=now(),title=(input.title||'').trim();
   if(op==='work'){if(!integer(input.minutes,1))return false;h.work.push({id:'w_'+id(),date:input.date,minutes:input.minutes,points:Math.floor(input.minutes/10),title:title||'Работа',createdAt:stamp,updatedAt:stamp});return true}
   if(op==='social'){if(!integer(input.points,1)||!txt(input.note??'')||!txt(input.fileName??'',250)||input.fileData!==undefined)return false;const a=input.attachment===undefined?null:A?.get(input.attachment);if(input.attachment!==undefined&&!a)return false;h.social.push({id:'s_'+id(),date:input.date,points:input.points,title:title||'Мероприятие',note:(input.note||'').trim(),fileName:a?.name||input.fileName||'',fileData:a?.data||'',createdAt:stamp,updatedAt:stamp});if(a&&new TextEncoder().encode(JSON.stringify(d)).length>750000)return false;return true}
   return false;
  })
 }
 function backup(){
  if(!allowed())return{ok:false,reason:'locked'};
  const s=service(),p=personal();if(!s.ok||!p.ok)return{ok:false,reason:'invalid'};
  try{if(!allowed()||storage.getItem(SERVICE)!==s.raw||storage.getItem(notes)!==p.raw)return{ok:false,reason:'changed'};
   return {ok:true,data:{format:'kgeu-student-service',formatVersion:1,exportedAt:new Date(now()).toISOString(),serviceData:s.data,personalData:p.data}};
  }catch{return{ok:false,reason:'storage'}}
 }
 function setNote(s,group,subject,value){const k=noteKey(group,subject);if(!k||!txt(value,5000))return {ok:false,reason:'invalid'};
 return write(notes,s,validPersonal,d=>{if(value.trim())d.notes[k]=value.trim();else delete d.notes[k];return true})}
 function getNote(s,group,subject){const k=noteKey(group,subject);return allowed()&&s?.ok&&k?String(s.data.notes[k]||''):''}
 return{service,personal,mutate,setNote,getNote,hostel,backup};
}
return{create,noteKey,noteSubjects,empty,personalEmpty,validService,validPersonal,SERVICE};
});
