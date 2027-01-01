'use strict';
// Strict local-only backup parser. Imported data is inert JSON, never code,
// URL, HTML, native identity, sync metadata or executable attachment.
(function(root,factory){const api=factory(typeof module!=='undefined'?require('./personal.js'):root.UNIPersonal);if(typeof module!=='undefined')module.exports=api;else root.UNIRestoreCodec=api})(typeof window!=='undefined'?window:null,function(P){
 const MAX_FILE=4*1024*1024,MAX_NODES=200000,MAX_DEPTH=32;
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const ident=x=>typeof x==='string'&&/^[1-9]\d{0,19}$/.test(x);
 const aid=x=>typeof x==='string'&&/^(tg|vk):[1-9]\d{0,19}$/.test(x);
 const size=text=>typeof text==='string'&&text.length<=MAX_FILE?new TextEncoder().encode(text).byteLength:MAX_FILE+1;
 const fail=reason=>({ok:false,reason});
 const unsafeKey=k=>['__proto__','constructor','prototype'].includes(k);
 const privateKey=k=>/^(?:accountId|providerUserId|userId|telegram_user_id|provider|bindingVersion|expectedAccountId|expectedProvider|expectedProviderUserId|expectedBindingVersion|expectedRevision|serverRevision|serverBaseline|localGeneration|pending|profileData|deviceId|ownerBinding|authorization|cookie|set-cookie|token|botToken|password|secret|initData|initDataUnsafe|signedLaunch|launchParams|tgWebAppData|X-Telegram-Init-Data|X-VK-Launch-Params)$/i.test(k);
 // Reject duplicate keys (native JSON.parse would silently discard), unsafe
 // property names, excessive depth/nodes, non-finite/out-of-range numeric data.
 function strictJson(text){
  if(typeof text!=='string'||size(text)>MAX_FILE||text.length===0)throw Error('size');
  let i=text.charCodeAt(0)===0xfeff?1:0,nodes=0;
  const white=()=>{while(i<text.length&&/[ \t\r\n]/.test(text[i]))i++};
  function string(){
   const start=i;if(text[i++]!=='"')throw Error('json');
   while(i<text.length){const c=text[i++];if(c==='"'){const v=JSON.parse(text.slice(start,i));if(typeof v!=='string')throw Error('json');return v}
    if(c==='\\'){const e=text[i++];if(e==='u'){if(!/^[a-fA-F0-9]{4}$/.test(text.slice(i,i+4)))throw Error('json');i+=4}else if(!['"','\\','/','b','f','n','r','t'].includes(e))throw Error('json')}
    else if(c.charCodeAt(0)<32)throw Error('json');
   }throw Error('json')
  }
  const num=/-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
  function decimalShape(token){const m=/^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(token);if(!m)return null;const frac=m[3]||'',s=m[2]+frac,exp=m[4]===undefined?0:Number(m[4]);if(!Number.isSafeInteger(exp)||Math.abs(exp)>1000000)return null;let a=0,b=s.length;while(a<b&&s[a]==='0')a++;if(a===b)return m[1]?'negative_zero':'zero';while(b>a&&s[b-1]==='0')b--;return m[1]+s.slice(a,b)+'e'+String(exp-frac.length+s.length-b)}
  function exactDecimal(token,num){const a=decimalShape(token),b=decimalShape(JSON.stringify(num));return a!==null&&a!=='negative_zero'&&a===b}
  function value(depth){
   if(depth>MAX_DEPTH||++nodes>MAX_NODES)throw Error('structure');
   white();const c=text[i];
   if(c==='"')return string();
   if(c==='{'){
    i++;white();const o={},keys=new Set();if(text[i]==='}'){i++;return o}
    while(true){white();const k=string();if(k.length>1024||unsafeKey(k)||keys.has(k))throw Error('unsafe_key');keys.add(k);white();if(text[i++]!==':')throw Error('json');o[k]=value(depth+1);white();const end=text[i++];if(end==='}')return o;if(end!==',')throw Error('json')}
   }
   if(c==='['){
    i++;white();const a=[];if(text[i]===']'){i++;return a}
    while(true){if(a.length>=10000)throw Error('structure');a.push(value(depth+1));white();const end=text[i++];if(end===']')return a;if(end!==',')throw Error('json')}
   }
   for(const [literal,v] of [['true',true],['false',false],['null',null]])if(text.startsWith(literal,i)){i+=literal.length;return v}
   num.lastIndex=i;const m=num.exec(text);if(!m)throw Error('json');i=num.lastIndex;const v=Number(m[0]);if(!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER||!exactDecimal(m[0],v))throw Error('number');return v
  }
  const result=value(0);white();if(i!==text.length)throw Error('json');return result
 }
 const txt=(x,max=4000)=>typeof x==='string'&&x.length<=max;
 const iso=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
 const date=x=>x===''||iso(x);
 const optional=(x,k,f)=>!own(x,k)||f(x[k]);
 const bounded=x=>integer(x)&&x<=1000000000;
 const points=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1000000000;
 const stamp=x=>integer(x);
 function safeData(v){
  if(Array.isArray(v))return v.every(x=>safeData(x));
  if(!obj(v))return true;
  return Object.keys(v).every(k=>!privateKey(k)&&safeData(v[k]));
 }
 function attachment(v){
  if(v==='')return true;if(typeof v!=='string')return false;
  const comma=v.indexOf(',');if(comma<0)return false;const meta=v.slice(0,comma),m=/^data:([a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+)(?:;charset=[a-z0-9._-]+)?;base64$/i.exec(meta);
  if(!m)return false;const type=m[1].toLowerCase(),b=v.slice(comma+1),pad=b.endsWith('==')?2:b.endsWith('=')?1:0,plain=pad?b.slice(0,-pad):b,alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  if(b.length%4!==0||!/^[A-Za-z0-9+/]*$/.test(plain)||pad>0&&(plain.length===0||alphabet.indexOf(plain[plain.length-1])%(pad===2?16:4)!==0))return false;
  // Validate obvious signature mismatch for known formats, without opening,
  // executing or rendering any imported content. Other MIME types stay opaque.
  const signature=['image/png','image/jpeg','image/gif','image/webp','application/pdf'].includes(type);
  if(!signature)return true;
  try{
   const first=atob(b.slice(0,Math.min(16,b.length)));
   if(type==='image/png')return first.startsWith('\x89PNG\r\n\x1a\n');
   if(type==='image/jpeg')return first.startsWith('\xff\xd8\xff');
   if(type==='image/gif')return /^(GIF87a|GIF89a)/.test(first);
   if(type==='image/webp')return first.startsWith('RIFF')&&first.slice(8,12)==='WEBP';
   return first.startsWith('%PDF-');
  }catch{return false}
 }
 function validService(d){
  if(!P.validService(d)||!safeData(d)||!optional(d,'updatedAt',stamp))return false;
  const common=r=>optional(r,'createdAt',stamp)&&optional(r,'updatedAt',stamp);
  const study=r=>common(r)&&optional(r,'subject',txt)&&optional(r,'note',txt)&&optional(r,'done',x=>typeof x==='boolean');
  if(!d.tasks.every(r=>study(r)&&optional(r,'dueDate',date))||!d.deadlines.every(r=>study(r)&&optional(r,'date',date))||!d.events.every(r=>common(r)&&optional(r,'date',date)&&optional(r,'points',bounded)))return false;
  const h=d.hostel;if(!['totalGoal','adminGoal','socialGoal'].every(k=>optional(h,k,points)))return false;
  if(!h.work.every(r=>common(r)&&optional(r,'date',date)&&optional(r,'minutes',bounded)&&optional(r,'points',bounded)))return false;
  if(!h.social.every(r=>common(r)&&optional(r,'date',date)&&optional(r,'points',bounded)&&optional(r,'note',txt)&&optional(r,'fileName',x=>txt(x,1024))&&optional(r,'fileData',attachment)))return false;
  const rem=d.reminders;return optional(rem,'enabled',x=>typeof x==='boolean')&&['taskDays','deadlineDays','eventDays'].every(k=>optional(rem,k,x=>integer(x)&&x<=7))
 }
 function validPersonal(d){return P.validPersonal(d)&&Object.keys(d).every(k=>k==='notes'||!privateKey(k)&&safeData(d[k]))&&optional(d,'updatedAt',stamp)}
 function binding(v){return obj(v)&&Object.keys(v).length===4&&aid(v.accountId)&&['telegram','vk'].includes(v.provider)&&ident(v.providerUserId)&&integer(v.bindingVersion)}
 function sameBinding(b,s){return binding(b)&&b.accountId===s.accountId&&b.provider===s.provider&&b.providerUserId===s.providerUserId&&b.bindingVersion===s.bindingVersion}
 function parse(text){
  if(size(text)>MAX_FILE)return fail('file_too_large');
  try{
   const v=strictJson(text);if(!obj(v))return fail('invalid_backup');
   let serviceData,personalData=null,ownerBinding=null,exportedAt=null,format='legacy-raw';
   if(own(v,'serviceData')||own(v,'format')){
    if(v.format!=='kgeu-student-service'||v.formatVersion!==1||Object.keys(v).some(k=>!['format','formatVersion','exportedAt','serviceData','personalData','ownerBinding'].includes(k)))return fail('unsupported_backup');
    serviceData=v.serviceData;format='legacy-v1';
    if(own(v,'personalData')){if(!validPersonal(v.personalData))return fail('invalid_backup');personalData=v.personalData}
    if(own(v,'ownerBinding')){if(!binding(v.ownerBinding))return fail('invalid_backup');ownerBinding=v.ownerBinding;format='owned-v1'}
    if(own(v,'exportedAt')){if(typeof v.exportedAt!=='string'||v.exportedAt.length>40||!Number.isFinite(Date.parse(v.exportedAt)))return fail('invalid_backup');exportedAt=v.exportedAt}
   }else serviceData=v;
   if(!validService(serviceData))return fail('invalid_backup');
   return{ok:true,format,serviceData,personalData,ownerBinding,exportedAt,bytes:size(text)};
  }catch{return fail('invalid_backup')}
 }
 async function digest(text){
  if(size(text)>MAX_FILE||typeof crypto?.subtle?.digest!=='function')throw Error('digest unavailable');
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('')
 }
 function counts(service,personal){return{tasks:service.tasks.length,deadlines:service.deadlines.length,events:service.events.length,work:service.hostel.work.length,social:service.hostel.social.length,notes:Object.keys(personal.notes).length}}
 return{parse,digest,size,sameBinding,counts,MAX_FILE,strictJson,validService,validPersonal}
});
