'use strict';
(function(hostWindow,document){const ns=Object.create(null);ns.confirm=()=>false;
ns.UNIOwnerPersonalCSS=".personal-form{width:min(92vw,440px);max-width:100%;max-height:90dvh;overflow:auto;background:var(--card);color:var(--text);border:1px solid var(--border);border-radius:18px;padding:16px;box-sizing:border-box}.personal-form label{display:grid;gap:6px;margin:12px 0}.personal-form input,.personal-form textarea{box-sizing:border-box;width:100%;min-height:44px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:10px;font:inherit}.personal-form textarea{min-height:100px}.personal-form .service-btn{min-height:44px}.personal-form::backdrop{background:#0007}\n.personal-form[open]{display:block}\n.personal-field-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.personal-field-grid label{min-width:0;display:grid;gap:6px;overflow-wrap:anywhere}.personal-field-grid input,.personal-field-grid textarea{width:100%;min-width:0;min-height:44px;box-sizing:border-box}.personal-field-grid textarea{min-height:80px}.personal-field-grid button{grid-column:1/-1}.personal-note-icon{min-width:44px;min-height:44px;border:0;background:transparent;color:var(--uni-acct);border-radius:8px}.personal-note-icon.has-note{background:var(--uni-accbg)}.service-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}.service-calendar-day{display:grid;place-items:center;min-height:44px;min-width:0}.service-calendar-day small{font-size:10px}@media(max-width:350px){.personal-field-grid{grid-template-columns:1fr}}\n\n.uni-report-modal{width:min(94vw,800px);max-height:90dvh}.uni-report-preview{overflow:auto;max-height:65dvh;background:var(--card);border:1px solid var(--border);padding:10px;border-radius:10px}.uni-report-preview table{border-collapse:collapse;min-width:540px;width:100%}.uni-report-preview th,.uni-report-preview td{padding:7px;vertical-align:top;overflow-wrap:anywhere}.uni-report-preview img{display:block;max-width:100%;height:auto}.uni-report-preview h1{font-size:1.15rem}\n\n/* Personal service components: constrain native WebKit date/time controls to their grid cells. */\nhtml.uni-rc2 .service-page:not(.uni-service-home) .service-form,\nhtml.uni-rc2 .service-page:not(.uni-service-home) .service-form-row {\n  min-inline-size:0; max-inline-size:100%;\n  grid-template-columns:minmax(0,1fr);\n}\nhtml.uni-rc2 .service-page:not(.uni-service-home) .service-form-row {\n  grid-template-columns:repeat(2,minmax(0,1fr));\n}\n.service-form > *, .service-form-row > * {min-inline-size:0;max-inline-size:100%}\nhtml.uni-rc2 .service-page:not(.uni-service-home) .service-form :is(input,textarea,select):not([type=checkbox]):not([type=radio]),\n.personal-editor :is(input,textarea) {\n  display:block; box-sizing:border-box; width:100%; min-width:0; max-width:100%;\n  min-inline-size:0; max-inline-size:100%; min-height:44px;\n}\nhtml.uni-rc2 .service-page:not(.uni-service-home) .service-form :is(input[type=date],input[type=time]),\n.personal-editor :is(input[type=date],input[type=time]) {\n  -webkit-appearance:none; appearance:none; padding-inline:10px;\n}\n.service-form :is(input[type=date],input[type=time])::-webkit-date-and-time-value,\n.personal-editor :is(input[type=date],input[type=time])::-webkit-date-and-time-value {text-align:start;min-width:0}\n.service-form .personal-goal-fields > div,\n.personal-goal-fields > div {display:flex;flex-direction:column;justify-content:space-between;gap:4px;min-width:0}\nhtml.uni-rc2 .hostel-module-nav .service-btn[aria-pressed=true] {\n  background:var(--uni-sel)!important;color:#fff!important;border-color:var(--uni-selbd)!important;box-shadow:var(--uni-selsh)!important;\n}\n@media (max-width:480px) {\n  html.uni-rc2 .service-page:not(.uni-service-home) .service-form-row.personal-date-fields {grid-template-columns:minmax(0,1fr)}\n}\n@media (max-width:350px) {\n  html.uni-rc2 .service-page:not(.uni-service-home) .service-form-row.personal-goal-fields {grid-template-columns:minmax(0,1fr)}\n}\n/* Independent edit form: no inherited full-page gaps, no edge-to-edge native inputs. */\n.personal-edit-form {\n  width:min(calc(100% - 24px),440px); max-width:calc(100% - 24px);\n  margin:auto; height:fit-content; max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);\n  padding:16px; border-radius:20px; overflow:auto; overscroll-behavior:contain;\n}\n.personal-editor {display:grid;grid-template-columns:minmax(0,1fr);gap:10px;min-width:0}\n.personal-editor h2 {margin:0 0 2px;color:var(--uni-tx,var(--text));font:800 19px/1.3 Inter,system-ui,sans-serif;overflow-wrap:anywhere}\n.personal-editor label {display:grid;grid-template-columns:minmax(0,1fr);gap:4px;margin:0;min-width:0;color:var(--uni-tx,var(--text));font:600 14px/1.35 Inter,system-ui,sans-serif}\n.personal-editor :is(input,textarea) {font:400 16px/1.35 Inter,system-ui,sans-serif;color:var(--uni-tx,var(--text));background:var(--uni-s2,var(--bg));border-color:var(--uni-bd,var(--border));border-radius:12px;padding:8px 10px}\n.personal-editor textarea {min-height:84px;resize:vertical}\n.personal-editor #p-form-msg {margin:0;color:var(--uni-mu,var(--muted));font-size:13px;overflow-wrap:anywhere}\n.personal-editor #p-form-msg:empty {display:none}\n.personal-editor .service-actions {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:2px 0 0}\n.personal-editor .service-btn {min-width:0;min-height:44px;margin:0;font:700 14px/1.3 Inter,system-ui,sans-serif;white-space:normal;overflow-wrap:anywhere}\n.personal-editor .service-btn.primary {background:var(--uni-sel,var(--accent));color:#fff;border-color:var(--uni-selbd,var(--accent))}\n.personal-editor :is(input,textarea,button):focus-visible {outline:2px solid var(--uni-acct,var(--accent));outline-offset:2px}\n\n/* Explicit independent card component; no grouped service-list or legacy row shell. */\n.personal-separated-list {\n  display:grid;grid-template-columns:minmax(0,1fr);gap:8px;\n  min-width:0;max-width:100%;margin:0;padding:0;\n}\n.personal-item {\n  display:flex;align-items:center;gap:8px;min-width:0;max-width:100%;\n  min-height:58px;padding:10px 12px;box-sizing:border-box;\n  background:var(--uni-s,var(--card));border:1px solid var(--uni-bd,var(--border));\n  border-radius:17px;box-shadow:var(--uni-sh);color:var(--uni-tx,var(--text));\n}\n.personal-item .service-row-main {flex:1 1 0;min-width:0;max-width:100%;overflow-wrap:anywhere}\n.personal-item .service-row-title {white-space:normal;overflow-wrap:anywhere;word-break:normal}\n.personal-item .service-row-meta {min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere}\n.personal-item .service-status,.personal-item .uni-relative-date {\n  flex:0 1 auto;min-width:0;max-width:42%;text-align:right;white-space:normal;overflow-wrap:anywhere;\n}\n.personal-item .uni-relative-date time{overflow-wrap:anywhere}\n.personal-item button {flex:none;min-height:44px;min-width:44px}\n.personal-home-item > button[data-p-toggle] {\n  width:44px;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;\n}\n.personal-study-item,.personal-subject-item {\n  display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:4px 6px;min-height:66px;padding:8px;\n}\n.personal-study-item .service-row-main,.personal-subject-item .service-row-main {grid-column:2;grid-row:1}\n.personal-study-item .service-status {\n  grid-column:2;grid-row:2;justify-self:start;max-width:100%;text-align:start;margin:0;\n}\n.personal-study-item > button:first-child,.personal-subject-item > button:first-child {grid-column:1;grid-row:1/span 2}\n.personal-study-item > button:last-child,.personal-subject-item > button:last-child {grid-column:3;grid-row:1/span 2}\n.personal-study-item > button,.personal-subject-item > button {\n  min-width:44px;min-height:44px;display:grid;place-items:center;\n  padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;\n}\n.personal-subject-item > button:first-child,.personal-subject-item > button:last-child {grid-row:1}\n.personal-reminder-item {gap:8px}\n.personal-reminder-item > button {max-width:88px;white-space:normal;overflow-wrap:anywhere;padding:4px 8px}\n.personal-reminder-section {display:grid;grid-template-columns:minmax(0,1fr);gap:8px;min-width:0}\n.personal-reminder-section > p {margin:0}\n.personal-reminder-section > button {justify-self:start}\n@media(max-width:350px) {\n  .personal-item {padding:8px;gap:5px}\n  .personal-item .service-status,.personal-item .uni-relative-date {max-width:40%}\n  .personal-study-item,.personal-subject-item {grid-template-columns:44px minmax(0,1fr) 44px}\n  .personal-study-item .service-status {max-width:100%}\n}\nhtml.uni-rc2 .uni-service-home .service-section-title .service-btn {\n  background:transparent!important;border:0!important;box-shadow:none!important;color:var(--uni-acct)!important;\n}\n\n/* R8: equally weighted quick actions. Blue belongs to actual press/focus, not a preselected task. */\nhtml.uni-rc2 .uni-service-quick > .service-btn,\nhtml.uni-rc2 .uni-study-quick > .service-btn {\n  min-width:0;min-height:44px;box-sizing:border-box;\n  background:var(--uni-cg)!important;border:1px solid var(--uni-bd)!important;\n  color:var(--uni-tx)!important;box-shadow:var(--uni-sh)!important;\n  white-space:normal;overflow-wrap:anywhere;line-height:1.3;\n}\nhtml.uni-rc2 :is(.uni-service-quick,.uni-study-quick) > .service-btn:active:not(:disabled) {\n  background:var(--uni-sel)!important;border-color:var(--uni-selbd)!important;color:#fff!important;\n}\nhtml.uni-rc2 :is(.uni-service-quick,.uni-study-quick) > .service-btn:focus-visible {\n  outline:2px solid var(--uni-acct);outline-offset:2px;\n}\n@media (prefers-reduced-motion:no-preference) {\n  html.uni-rc2 :is(.uni-service-quick,.uni-study-quick) > .service-btn {\n    transition:background-color .15s ease,color .15s ease,transform .15s ease;\n  }\n}\n/* Match R11 compact row height while keeping the owner's separate surfaces. */\n.personal-home-item {min-height:52px;padding:3px 12px}\n.personal-subject-item {min-height:60px;padding-block:7px}\n@media(max-width:350px) {\n  .personal-home-item {padding-inline:8px}\n}\n\n/* Compact synchronization: only the current action and necessary confirmations. */\nhtml.uni-rc2 .uni-sync-page .uni-sync-enter > summary {\n  display:list-item; box-sizing:border-box; min-height:44px;\n  padding:10px 0; cursor:pointer; font:700 15px/24px Inter,system-ui,sans-serif;\n  color:var(--uni-tx); overflow-wrap:anywhere; white-space:normal;\n}\nhtml.uni-rc2 .uni-sync-page .uni-sync-enter[open] > summary {margin-bottom:8px;}\nhtml.uni-rc2 .uni-sync-page .service-form {min-width:0; max-width:100%;}\nhtml.uni-rc2 .uni-sync-page label:has(input[type=checkbox]),\nhtml.uni-rc2 .uni-sync-page label:has(input[type=radio]) {\n  display:flex; align-items:center; gap:8px; min-height:44px;\n  min-width:0; max-width:100%; white-space:normal; overflow-wrap:anywhere;\n  cursor:pointer; font-size:14px; line-height:1.35;\n}\nhtml.uni-rc2 .uni-sync-page label > input:is([type=checkbox],[type=radio]) {\n  flex:0 0 20px; width:20px!important; min-width:20px; max-width:20px;\n  height:20px; min-height:20px!important; padding:0!important;\n}\n\n/* Synchronization: native-font-independent outline artwork, never status by color alone. */\nhtml.uni-rc2 .uni-sync-page .uni-sync-title {\n  display:flex; align-items:center; gap:7px; min-inline-size:0;\n}\nhtml.uni-rc2 .uni-sync-page .uni-sync-title > span {min-inline-size:0; overflow-wrap:anywhere;}\nhtml.uni-rc2 .uni-sync-icon {\n  display:block; inline-size:18px; block-size:18px; flex:0 0 18px; color:inherit;\n}\nhtml.uni-rc2 .uni-sync-page .uni-sync-enter > summary {\n  display:flex; align-items:center; justify-content:space-between; gap:8px; list-style:none;\n}\nhtml.uni-rc2 .uni-sync-page .uni-sync-enter > summary::-webkit-details-marker {display:none;}\nhtml.uni-rc2 .uni-sync-page .uni-sync-enter[open] > summary > svg {transform:rotate(90deg);}\nhtml.uni-rc2 #group-modal [data-open-personal-route=\"sync\"] strong {display:flex; align-items:center; gap:7px; min-inline-size:0;}\nhtml.uni-rc2 #group-modal [data-open-personal-route=\"sync\"] > svg {color:var(--uni-mu);}\n\n/* R11-inspired first entry: two clear roles, then university, then dedicated group picker. */\n.uni-first-entry .uni-first-progress {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:0 0 12px}\n.uni-first-entry .uni-first-progress i {display:block;height:4px;border-radius:4px;background:var(--uni-bd)}\n.uni-first-entry .uni-first-progress .done {background:var(--uni-acct)}\nhtml.uni-rc2 .uni-first-entry .uni-first-choice {display:grid;grid-template-columns:44px minmax(0,1fr) 12px;gap:8px;align-items:center;text-align:left;min-height:72px;margin:0}\n.uni-first-entry .uni-first-icon {display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--uni-accbg);color:var(--uni-acct)}\n.uni-first-entry .uni-first-copy {min-width:0;overflow-wrap:anywhere}\n.uni-first-entry .uni-first-copy b {font-weight:700;font-size:15px}\n.uni-first-entry .uni-first-copy small {font-size:13px;font-weight:400;color:var(--uni-mu)}\n#group-modal.uni-first-group-only .settings-sheet > .settings-section:not(.uni-group-choice-section) {display:none!important}\n#group-modal.uni-first-group-only .uni-group-choice-section .settings-section-title,\n#group-modal.uni-first-group-only .uni-r7-group-editor > summary,\n#group-modal.uni-first-group-only .uni-r7-group-editor .saved-title,\n#group-modal.uni-first-group-only .uni-r7-group-editor .saved-groups {display:none!important}\n#group-modal.uni-first-group-only .uni-r7-group-editor {margin:0;min-width:0}\n#group-modal.uni-first-group-only #group-name-input {font-size:16px;min-height:48px;max-width:100%;min-width:0;box-sizing:border-box}\n\n/* Native dialogs keep their immediate focus/open/close behavior. Reveal the\n   sheet once when it is opened, without moving its content or delaying input. */\n@media(prefers-reduced-motion:no-preference) {\n  @keyframes uni-sheet-appear {from {opacity:.94} to {opacity:1}}\n  html.uni-rc2 #group-modal[open] > .settings-sheet,\n  html.uni-rc2 #share-modal[open] > .settings-sheet,\n  html.uni-rc2 dialog.personal-form[open] {\n    animation:uni-sheet-appear .135s cubic-bezier(.16,.84,.32,1);\n  }\n}\n@media(prefers-reduced-motion:reduce) {\n  html.uni-rc2 #group-modal[open] > .settings-sheet,\n  html.uni-rc2 #share-modal[open] > .settings-sheet,\n  html.uni-rc2 dialog.personal-form[open] {animation:none!important}\n}\n";

// r15/attachment-codec.js
(function(window,document,module,exports,require){
'use strict';
// Bounded local-only raster capture. No document parser, URL fetch, executable markup or network.
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.UNIAttachment=api})(typeof window!=='undefined'?window:null,function(){
 const MAX_INPUT=5*1024*1024,MAX_OUTPUT=140000,MAX_DIM=4096,MAX_PIXELS=16000000,MAX_DOC=20*1024*1024;
 const proofs=new WeakMap(),fail=reason=>({ok:false,reason});
 const safeName=x=>{if(typeof x!=='string')return null;const t=x.normalize('NFC').trim();return t.length>0&&t.length<=250&&!/[\x00-\x1f\x7f/\\]|[\u202a-\u202e\u2066-\u2069]/u.test(t)&&t!=='.'&&t!=='..'?t:null};
 const dimsOk=(w,h)=>Number.isInteger(w)&&Number.isInteger(h)&&w>0&&h>0&&w<=MAX_DIM&&h<=MAX_DIM&&w*h<=MAX_PIXELS;
 function header(bytes,type){if(!(bytes instanceof Uint8Array)||bytes.length<12||bytes.length>MAX_INPUT)return null;const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(type==='image/png'){if(bytes.length<33||![137,80,78,71,13,10,26,10].every((x,i)=>bytes[i]===x)||v.getUint32(8)!==13||String.fromCharCode(...bytes.slice(12,16))!=='IHDR')return null;const w=v.getUint32(16),h=v.getUint32(20);return dimsOk(w,h)?{w,h}:null}
  if(type!=='image/jpeg'||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)return null;let p=2,found=null,count=0;
  while(p+3<bytes.length&&count++<4096){if(bytes[p++]!==255)return null;while(bytes[p]===255)p++;const marker=bytes[p++];if(marker===218)return found;if(marker===217)return null;if(marker===0||marker===216||marker>=208&&marker<=215)return null;if(p+2>bytes.length)return null;const n=v.getUint16(p);if(n<2||p+n>bytes.length)return null;if(marker===192||marker===194){if(n<8||found)return null;const h=v.getUint16(p+3),w=v.getUint16(p+5);if(!dimsOk(w,h))return null;found={w,h}}p+=n}return null;
 }
 function base64(bytes){let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s)}
 async function nativeEncode(bytes,type,expected){if(typeof createImageBitmap!=='function'||typeof document==='undefined')throw Error('unsupported');const bitmap=await createImageBitmap(new Blob([bytes],{type}));try{if(!dimsOk(bitmap.width,bitmap.height)||!((bitmap.width===expected.w&&bitmap.height===expected.h)||(bitmap.width===expected.h&&bitmap.height===expected.w)))throw Error('dimensions');const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});if(!ctx||typeof canvas.toBlob!=='function')throw Error('unsupported');let scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));for(const q of [.76,.68,.60,.52,.46,.40,.36]){canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));if(blob&&blob.type==='image/jpeg'&&blob.size>0&&blob.size<=MAX_OUTPUT)return new Uint8Array(await blob.arrayBuffer());scale*=.82}throw Error('size')}finally{bitmap.close?.()}}
 function makeProof(name,data,kind){const proof=Object.freeze({name,kind});proofs.set(proof,{name,data,kind});return{ok:true,proof,name,kind}}
 async function prepare(file){try{if(!file||!Number.isSafeInteger(file.size)||file.size<=0)return fail('invalid');const name=safeName(file.name);if(!name)return fail('name');const ext=name.split('.').pop().toLowerCase(),type=String(file.type||'').toLowerCase();if(['pdf','doc','docx'].includes(ext)){if(file.size>MAX_DOC)return fail('size');const allowed={pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};if(type&&type!==allowed[ext]&&type!=='application/octet-stream')return fail('type');return makeProof(name,'','name_only')}const expectedType=ext==='png'?'image/png':['jpg','jpeg'].includes(ext)?'image/jpeg':null;if(!expectedType||type&&type!==expectedType||file.size>MAX_INPUT||typeof file.arrayBuffer!=='function')return fail(file.size>MAX_INPUT?'size':'type');const bytes=new Uint8Array(await file.arrayBuffer());if(bytes.byteLength!==file.size)return fail('size');const d=header(bytes,expectedType);if(!d)return fail('image');const out=await nativeEncode(bytes,expectedType,d);const hd=header(out,'image/jpeg');if(!hd||out.length>MAX_OUTPUT||hd.w>1000||hd.h>1000)return fail('image');return makeProof(name,'data:image/jpeg;base64,'+base64(out),'raster')}catch{return fail('image')}}
 // Stored/restored image strings are never trusted as document markup.
 // Revalidate bounded JPG/PNG and re-encode through actual raster decoding.
 async function prepareStoredRaster(data){try{
  if(typeof data!=='string'||data.length>Math.ceil(MAX_INPUT/3)*4+64)return fail('size');
  const m=/^data:image\/(jpeg|png);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data);if(!m||m[2].length%4!==0)return fail('type');
  const bin=atob(m[2]);if(!bin.length||bin.length>MAX_INPUT||btoa(bin)!==m[2])return fail('image');
  const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
  return await prepare({name:m[1]==='jpeg'?'attachment.jpg':'attachment.png',type:'image/'+m[1],size:bytes.length,arrayBuffer:async()=>bytes.buffer})
 }catch{return fail('image')}}
 const get=proof=>proof&&typeof proof==='object'&&proofs.has(proof)?{...proofs.get(proof)}:null;
 const revoke=proof=>proof&&typeof proof==='object'?proofs.delete(proof):false;
 return{prepare,prepareStoredRaster,get,revoke,header,safeName,MAX_INPUT,MAX_OUTPUT};
});

})(ns,document,undefined,undefined,undefined);

// r15/personal.js
(function(window,document,module,exports,require){
'use strict';
(function(root,factory){const api=factory(typeof module!=='undefined'?require('./attachment-codec.js'):root.UNIAttachment);if(typeof module!=='undefined')module.exports=api;else root.UNIPersonal=api})(typeof window!=='undefined'?window:null,function(A){
const SERVICE='kgeu_student_service_v1', MAX=4*1024*1024;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const iso=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const txt=(x,max=4000)=>typeof x==='string'&&x.length<=max;
const norm=x=>String(x||'').trim().toLowerCase().replace(/\s+/g,' ');
const noteKey=(group,subject)=>/^[1-9]\d{0,14}$/.test(String(group))&&txt(subject,500)&&norm(subject)?'group:'+group+'::'+norm(subject):null;
const empty=now=>({version:4,schemaVersion:4,updatedAt:now,tasks:[],deadlines:[],events:[],hostel:{totalGoal:250,adminGoal:100,socialGoal:150,work:[],social:[]},reminders:{enabled:false,taskDays:1,deadlineDays:1,eventDays:1}});
const personalEmpty=now=>({version:1,notes:{},updatedAt:now});
const validRows=a=>Array.isArray(a)&&a.length<=10000&&a.every(r=>obj(r)&&txt(r.id,150)&&r.id.length>0&&txt(r.title)&&r.title.trim())&&new Set(a.map(r=>r.id)).size===a.length;
const validService=d=>obj(d)&&d.version===4&&d.schemaVersion===4&&['tasks','deadlines','events'].every(k=>validRows(d[k]))&&obj(d.hostel)&&validRows(d.hostel.work)&&validRows(d.hostel.social)&&obj(d.reminders);
const validPersonal=d=>obj(d)&&d.version===1&&obj(d.notes)&&Object.keys(d.notes).length<=10000&&Object.values(d.notes).every(v=>txt(v));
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
    // Legacy event/social pairing has no reliable identity. Preserve paired entries.
    if(key==='social'&&h[key][i].note==='Добавлено из раздела мероприятий')return false;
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
 function setNote(s,group,subject,value){const k=noteKey(group,subject);if(!k||!txt(value))return {ok:false,reason:'invalid'};
 return write(notes,s,validPersonal,d=>{if(value.trim())d.notes[k]=value.trim();else delete d.notes[k];return true})}
 function getNote(s,group,subject){const k=noteKey(group,subject);return allowed()&&s?.ok&&k?String(s.data.notes[k]||''):''}
 return{service,personal,mutate,setNote,getNote,hostel,backup};
}
return{create,noteKey,empty,personalEmpty,validService,validPersonal,SERVICE};
});

})(ns,document,undefined,undefined,undefined);

// r15/restore-codec.js
(function(window,document,module,exports,require){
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

})(ns,document,undefined,undefined,undefined);

// r15/profile-fence.js
(function(window,document,module,exports,require){
'use strict';
(function(root,factory){const v=factory(typeof module!=='undefined'?require('./restore-codec.js'):root.UNIRestoreCodec);if(typeof module!=='undefined')module.exports=v;else root.UNIProfileFence=v})(typeof window!=='undefined'?window:null,function(C){
const SETTINGS=Object.freeze({theme:v=>['auto','light','dark'].includes(v),density:v=>['compact','standard','large'].includes(v),showTypes:v=>typeof v==='boolean',showBreaks:v=>typeof v==='boolean'});
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),obj=o=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&(Object.getPrototypeOf(o)===Object.prototype||Object.getPrototypeOf(o)===null);
const gid=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0&&v<=9999999999?v:typeof v==='string'&&/^[1-9]\d{0,9}$/.test(v)?Number(v):null;
const id=v=>typeof v==='string'&&/^[1-9]\d{0,19}$/.test(v),aid=v=>typeof v==='string'&&/^(tg|vk):[1-9]\d{0,19}$/.test(v),integer=v=>Number.isSafeInteger(v)&&v>=0;
const tag=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v),bad=/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/,poison=new Set(['__proto__','prototype','constructor']);
const fail=reason=>({ok:false,reason}),bytes=x=>new TextEncoder().encode(JSON.stringify(x)).byteLength,clone=x=>JSON.parse(JSON.stringify(x));
function dataObject(o){return obj(o)&&Reflect.ownKeys(o).every(k=>typeof k==='string'&&!poison.has(k)&&Object.getOwnPropertyDescriptor(o,k)?.enumerable===true&&own(Object.getOwnPropertyDescriptor(o,k),'value'))}
function jsonSafe(v,d=0){if(d>32)return false;if(v===null||typeof v==='string'||typeof v==='boolean')return true;if(typeof v==='number')return Number.isFinite(v);if(Array.isArray(v))return v.length<=65536&&v.every((x)=>jsonSafe(x,d+1));return dataObject(v)&&Object.values(v).every(x=>jsonSafe(x,d+1))}
function patch(v){if(!dataObject(v)||Object.keys(v).some(k=>!['activeGroupId','settings'].includes(k)))return null;const p={};
 if(own(v,'activeGroupId')){if(typeof v.activeGroupId!=='number'||gid(v.activeGroupId)===null)return null;p.activeGroupId=v.activeGroupId}
 if(own(v,'settings')){if(!dataObject(v.settings)||Object.keys(v.settings).some(k=>!own(SETTINGS,k)||!SETTINGS[k](v.settings[k])))return null;if(Object.keys(v.settings).length)p.settings={...v.settings}}
 return Object.keys(p).length?p:null}
function canonicalGroup(v,want){if(!dataObject(v)||gid(v.id)!==want||typeof v.name!=='string'||!v.name.trim()||v.name!==v.name.trim()||v.name.length>120||bad.test(v.name)||typeof v.institute!=='string'||v.institute!==v.institute.trim()||v.institute.length>160||bad.test(v.institute))return null;return{id:want,name:v.name,institute:v.institute}}
function validProfile(v){return dataObject(v)&&jsonSafe(v)&&bytes(v)<=65536&&(!own(v,'settings')||dataObject(v.settings))&&(!own(v,'activeGroup')||v.activeGroup===null||dataObject(v.activeGroup)&&gid(v.activeGroup.id)!==null)}
function applyProfile(v,change,verifiedGroup){try{const p=patch(change);if(!p)return fail('profile_patch_invalid');if(!validProfile(v))return fail('profile_review_required');
 const out=clone(v);
 if(own(p,'settings'))out.settings={...(out.settings||{}),...p.settings};
 if(own(p,'activeGroupId')){const g=canonicalGroup(verifiedGroup,p.activeGroupId);if(!g)return fail('profile_group_unverified');
 const old=out.activeGroup;if(old&&gid(old.id)!==g.id&&Object.keys(old).some(k=>!['id','name','institute'].includes(k)))return fail('profile_group_review_required');
 out.activeGroup={...(old&&gid(old.id)===g.id?old:{}),...g};}
 return validProfile(out)?{ok:true,profileData:out}:fail('profile_review_required')
 }catch{return fail('profile_review_required')}}
function applyCanonical(raw,change,verifiedGroup){try{if(typeof raw!=='string'||new TextEncoder().encode(raw).byteLength>900000||typeof C?.strictJson!=='function')return fail('profile_review_required');
 const e=C.strictJson(raw);if(!dataObject(e)||!jsonSafe(e)||e.envelopeVersion!==1||!dataObject(e.serviceData)||!dataObject(e.personalData))return fail('profile_review_required');
 const x=applyProfile(own(e,'profileData')?e.profileData:{},change,verifiedGroup);if(!x.ok)return x;
 const envelope={...e,profileData:x.profileData};return bytes(envelope)<=900000?{ok:true,envelope,profileData:x.profileData}:fail('payload_too_large');
 }catch{return fail('profile_review_required')}}
function slot(v,k){if(k==='activeGroupId')return !own(v,'activeGroup')?'missing':v.activeGroup===null?'null':'group:'+gid(v.activeGroup.id);
 if(!own(v,'settings')||!own(v.settings,k))return 'missing';
 const x=v.settings[k];return SETTINGS[k](x)?JSON.stringify(x):'invalid:'+JSON.stringify(x)}
function rebase(base,remote,change){try{const p=patch(change);if(!p||!validProfile(base)||!validProfile(remote))return fail('profile_review_required');
 const conflicts=[],out={};
 function field(k,w,dst){const a=slot(base,k),b=slot(remote,k),desired=k==='activeGroupId'?'group:'+w:JSON.stringify(w);if(b===desired)return;if(a!==b){conflicts.push(k);return}dst[k]=w}
 if(own(p,'activeGroupId'))field('activeGroupId',p.activeGroupId,out);
 const settings={};for(const [k,v] of Object.entries(p.settings||{}))field(k,v,settings);if(Object.keys(settings).length)out.settings=settings;
 return conflicts.length?{ok:false,reason:'profile_conflict',conflicts}:{ok:true,patch:Object.keys(out).length?out:null}
 }catch{return fail('profile_review_required')}}
function binding(v){return !!v&&aid(v.accountId)&&['telegram','vk'].includes(v.provider)&&id(v.providerUserId)&&integer(v.bindingVersion)}
function match(a,b){return binding(a)&&binding(b)&&a.accountId===b.accountId&&a.provider===b.provider&&a.providerUserId===b.providerUserId&&a.bindingVersion===b.bindingVersion}
function expect(s){return {expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion}}
function request({session,remote,change,current,clean=false,pending=true}={}){try{const p=patch(change);
 if(!p||clean!==true||pending!==false||typeof current!=='function'||current(session)!==true||!match(session,remote)||remote.ok!==true||remote.protocolVersion!==2||remote.found!==true||remote.notModified===true||!integer(remote.revision)||remote.revision===0||remote.revision>=Number.MAX_SAFE_INTEGER||!tag(remote.snapshotTag)||!validProfile(remote.profileData))return fail('profile_hold');
 return{ok:true,body:{...expect(session),expectedRevision:remote.revision,expectedSnapshotTag:remote.snapshotTag,profilePatch:p}}
 }catch{return fail('profile_hold')}}
function dto(v){try{if(!dataObject(v)||Object.keys(v).length!==7||Object.keys(v).some(k=>!['expectedAccountId','expectedProvider','expectedProviderUserId','expectedBindingVersion','expectedRevision','expectedSnapshotTag','profilePatch'].includes(k)))return null;
 const b={accountId:v.expectedAccountId,provider:v.expectedProvider,providerUserId:v.expectedProviderUserId,bindingVersion:v.expectedBindingVersion},p=patch(v.profilePatch);
 return binding(b)&&p&&integer(v.expectedRevision)&&v.expectedRevision>0&&v.expectedRevision<Number.MAX_SAFE_INTEGER&&tag(v.expectedSnapshotTag)?{binding:b,expectedRevision:v.expectedRevision,expectedSnapshotTag:v.expectedSnapshotTag,profilePatch:p}:null
 }catch{return null}}
function dtoFromText(raw){try{return typeof C?.strictJson==='function'&&typeof raw==='string'&&new TextEncoder().encode(raw).byteLength<=4096?dto(C.strictJson(raw)):null}catch{return null}}
function equalJSON(a,b){if(a===b)return true;if(typeof a!==typeof b||a===null||b===null||typeof a!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
 const ak=Object.keys(a).sort(),bk=Object.keys(b).sort();return ak.length===bk.length&&ak.every((k,i)=>k===bk[i]&&equalJSON(a[k],b[k]))}
function ack({session,prior,body,response,current}={}){try{const d=dto(body);
 if(!d||typeof current!=='function'||current(session)!==true||!match(session,d.binding)||!match(session,prior)||prior.revision!==d.expectedRevision||prior.snapshotTag!==d.expectedSnapshotTag||!match(session,response)||response.protocolVersion!==2||response.ok!==true||response.status!=='profile_updated'||response.revision!==d.expectedRevision+1||!integer(response.updatedAt)||!tag(response.snapshotTag)||response.snapshotTag===d.expectedSnapshotTag||!validProfile(response.profileData))return fail('profile_uncertain_hold');
 const g=own(d.profilePatch,'activeGroupId')?response.profileData.activeGroup:undefined,x=applyProfile(prior.profileData,d.profilePatch,g);
 if(!x.ok||!equalJSON(x.profileData,response.profileData))return fail('profile_uncertain_hold');
 return{ok:true,revision:response.revision,profileData:clone(response.profileData),snapshotTag:response.snapshotTag}
 }catch{return fail('profile_uncertain_hold')}}
function projection(profile){try{if(!validProfile(profile))return fail('profile_review_required');const settings={};
 for(const k of Object.keys(SETTINGS))if(own(profile.settings||{},k)&&SETTINGS[k](profile.settings[k]))settings[k]=profile.settings[k];
 const activeGroupId=profile.activeGroup?gid(profile.activeGroup.id):null;return{ok:true,settings,activeGroupId}
 }catch{return fail('profile_review_required')}}
return Object.freeze({patch,canonicalGroup,validProfile,applyProfile,applyCanonical,rebase,match,request,dto,dtoFromText,ack,projection})
});

})(ns,document,undefined,undefined,undefined);

// r15/account-contract.js
(function(window,document,module,exports,require){
'use strict';
// Local single-envelope account boundary. No native launch provider, fetch, storage,
// or credentials are bound by this module. The candidate must remain locked until
// audited transport supplies an independently verified, account-fenced lease.
(function(root,factory){const api=factory(typeof module!=='undefined'?require('./personal.js'):root.UNIPersonal,typeof module!=='undefined'?require('./restore-codec.js'):root.UNIRestoreCodec,typeof module!=='undefined'?require('./profile-fence.js'):root.UNIProfileFence);if(typeof module!=='undefined')module.exports=api;else root.UNIAccountContract=api})(typeof window!=='undefined'?window:null,function(P,C,F){
 const MAX=4*1024*1024, REMOTE_MAX=900000, CLAIM='uni_private_legacy_claim_v1';
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const ident=x=>typeof x==='string'&&/^[1-9]\d{0,19}$/.test(x);
 const aid=x=>typeof x==='string'&&/^(tg|vk):[1-9]\d{0,19}$/.test(x);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const fail=reason=>({ok:false,reason});
 const legacyNotes=platform=>'kgeu_'+platform+'_personal_data_v1';
 // Stable verified provider-user anchor: an account remap or linked_at change
 // must HOLD its prior local dirty/pending data in place, not open a new blank
 // cache. Never trust a stored binding as identity. Prior v1 scoped keys untouched.
 const scopedKey=(id,platform,userId)=>'uni_private_v2:'+platform+':'+userId;
 const sameBinding=(reply,s)=>obj(reply)&&reply.protocolVersion===2&&reply.accountId===s.accountId&&reply.provider===s.provider&&reply.providerUserId===s.providerUserId&&integer(reply.bindingVersion)&&reply.bindingVersion===s.bindingVersion;
 const fenceMatch=(reply,s)=>sameBinding(reply,s)&&reply.ok===true;
 const sizeOk=x=>typeof x==='string'&&new TextEncoder().encode(x).length<=MAX;
 const parsed=raw=>{if(!sizeOk(raw))throw Error('size');return JSON.parse(raw)};
 const remoteSize=v=>new TextEncoder().encode(JSON.stringify({envelopeVersion:1,serviceData:v.serviceData,personalData:v.personalData,profileData:v.profileData})).length<=REMOTE_MAX;
 const payload=v=>({serviceData:clone(v.serviceData),personalData:clone(v.personalData),profileData:clone(v.profileData)});
 const samePayload=(a,b)=>a&&b&&JSON.stringify(payload(a))===JSON.stringify(payload(b));
 const validPayload=v=>obj(v)&&P.validService(v.serviceData)&&P.validPersonal(v.personalData)&&obj(v.profileData);
 const cleanPayload=(stamp)=>({serviceData:P.empty(stamp),personalData:P.personalEmpty(stamp),profileData:{}});
 const validPending=p=>p===null||obj(p)&&integer(p.expectedRevision)&&integer(p.generation)&&typeof p.id==='string'&&p.id.length>0&&p.id.length<=160&&(p.kind!=='profile'||!!F?.patch(p.profilePatch)&&typeof p.expectedSnapshotTag==='string'&&/^[a-f0-9]{64}$/.test(p.expectedSnapshotTag));
 const archiveId=v=>typeof v==='string'&&/^[A-Za-z0-9._-]{1,160}$/.test(v);
 const validArchives=v=>v===undefined||Array.isArray(v)&&v.length<=32&&v.every(x=>obj(x)&&archiveId(x.id)&&integer(x.createdAt))&&new Set(v.map(x=>x.id)).size===v.length;
 const validState=(v,s)=>obj(v)&&v.version===2&&v.accountId===s.accountId&&v.provider===s.provider&&v.providerUserId===s.providerUserId&&v.bindingVersion===s.bindingVersion&&integer(v.localGeneration)&&typeof v.dirty==='boolean'&&(v.serverRevision===null||integer(v.serverRevision))&&validPayload(v)&&(v.serverBaseline===null||validPayload(v.serverBaseline))&&(v.serverRevision>0?validPayload(v.serverBaseline):v.serverBaseline===null)&&validPending(v.pending)&&validArchives(v.restoreArchives)&&validArchives(v.syncConflictArchives)&& (v.recovery===null||validPayload(v.recovery))&&(v.legacyBackup===null||obj(v.legacyBackup)&&['serviceRaw','personalRaw','syncRaw','sharedMetaRaw'].every(k=>v.legacyBackup[k]===null||typeof v.legacyBackup[k]==='string'));
 // Three-way local conflict review. A deletion is a real change, not an
 // absent value to resurrect. Divergent changes to the same field/record hold.
 const MISSING=Symbol('missing');
 function mergeSame(a,b){
  if(a===b)return true;if(a===MISSING||b===MISSING||typeof a!==typeof b)return false;
  if(Array.isArray(a)||Array.isArray(b))return Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>mergeSame(v,b[i]));
  if(obj(a)&&obj(b)){const ak=Object.keys(a).sort(),bk=Object.keys(b).sort();return ak.length===bk.length&&ak.every((k,i)=>k===bk[i]&&mergeSame(a[k],b[k]))}
  return false
 }
 const rowArrayPaths=new Set(['serviceData.tasks','serviceData.deadlines','serviceData.events','serviceData.hostel.work','serviceData.hostel.social']);
 const leaf=(x,k)=>obj(x)&&Object.prototype.hasOwnProperty.call(x,k)?x[k]:MISSING;
 function threeWay(base,local,remote){
  let conflicts=0;
  function merge(b,l,r,path,depth){
   if(depth>32){conflicts++;return MISSING}
   if(mergeSame(l,r))return l;if(mergeSame(b,l))return r;if(mergeSame(b,r))return l;
   if(['serviceData.updatedAt','personalData.updatedAt'].includes(path)&&integer(l)&&integer(r))return Math.max(l,r);
   if(rowArrayPaths.has(path)&&Array.isArray(b)&&Array.isArray(l)&&Array.isArray(r)){
    const map=a=>new Map(a.map(x=>[x.id,x])),bm=map(b),lm=map(l),rm=map(r),ids=[...new Set([...r.map(x=>x.id),...l.map(x=>x.id),...b.map(x=>x.id)])],out=[];
    for(const id of ids){const bv=bm.has(id)?bm.get(id):MISSING,lv=lm.has(id)?lm.get(id):MISSING,rv=rm.has(id)?rm.get(id):MISSING;let v;
     // Both edited an existing row differently: no silent field-wise merge.
     if(mergeSame(lv,rv))v=lv;else if(mergeSame(bv,lv))v=rv;else if(mergeSame(bv,rv))v=lv;else{conflicts++;continue}if(v!==MISSING)out.push(v)
    }return out
   }
   if(obj(b)&&obj(l)&&obj(r)){
    const out=Object.create(null),keys=new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)]);for(const k of keys){const v=merge(leaf(b,k),leaf(l,k),leaf(r,k),path?path+'.'+k:k,depth+1);if(v!==MISSING)out[k]=v}return out
   }
   conflicts++;return MISSING
  }
  if(!validPayload(base)||!validPayload(local)||!validPayload(remote))return{ok:false,conflicts:1};
  const merged={serviceData:merge(base.serviceData,local.serviceData,remote.serviceData,'serviceData',0),personalData:merge(base.personalData,local.personalData,remote.personalData,'personalData',0),profileData:clone(remote.profileData)};
  return conflicts||!validPayload(merged)||!remoteSize(merged)?{ok:false,conflicts:conflicts||1}:{ok:true,conflicts:0,data:clone(merged)}
 }
 // Browser integration may supply navigator.locks explicitly. Do not emulate
 // cross-document exclusion with localStorage; absence remains a capability hold.
 function profileWriterFromLocks(locks){
  if(typeof locks?.request!=='function')return null;
  return Object.freeze({runExclusive(key,fn){
   if(typeof key!=='string'||!/^uni_private_v2:(tg|vk):[1-9]\d{0,19}$/.test(key)||typeof fn!=='function')return Promise.resolve(null);
   return locks.request('uni-account-writer:'+key,{mode:'exclusive',ifAvailable:true},lock=>lock?fn():null);
  }});
 }
 function create({platform,storage,authority,transport,reminders=null,links=null,enrollment=null,profiles=null,profileEnabled=false,profileWriter=null,verifyProfileSelection=null,verifyLegacyNoteSelection=null,now=Date.now,id=()=>crypto.randomUUID(),onChange=()=>{}}){
  if(!['tg','vk'].includes(platform)||!storage||typeof authority?.verify!=='function'||typeof authority?.current!=='function'||typeof authority?.proveLegacyOwnership!=='function'||typeof transport?.pull!=='function'||typeof transport?.push!=='function'||transport.accountFence!==true||transport.protocolVersion!==2)throw Error('account contract configuration');
  // Explicit capability and shared exclusive writer are mandatory. The
  // existing app does not enable these; no UI or native credential activation.
  const profileActive=profileEnabled===true&&!!F&&profiles?.accountFence===true&&profiles.protocolVersion===2&&typeof profiles.pull==='function'&&typeof profiles.push==='function'&&typeof profileWriter?.runExclusive==='function';
  const provider=platform==='tg'?'telegram':'vk';let session=null,epoch=0,busy=false,authAbort=null,syncAbort=null,reminderAbort=null,linkAbort=null,enrollmentAbort=null;
  const snapshots=new WeakMap(),imports=new WeakMap(),restoreTickets=new WeakMap();
  const notify=()=>{try{onChange()}catch{}};
  const revokeLease=l=>{try{if(l&&typeof authority.revoke==='function')authority.revoke(l)}catch{}};
  const invalidate=()=>{epoch++;const old=session;session=null;busy=false;if(authAbort)authAbort.abort();if(syncAbort)syncAbort.abort();if(reminderAbort)reminderAbort.abort();if(linkAbort)linkAbort.abort();if(enrollmentAbort)enrollmentAbort.abort();authAbort=syncAbort=reminderAbort=linkAbort=enrollmentAbort=null;if(old)revokeLease(old.lease);notify()};
  function current(s){if(!s||session!==s||s.epoch!==epoch||now()>=s.expiresAt)return false;try{return authority.current(s.lease)===true}catch{return false}}
  function validSession(s){return current(s)&&s.expiresAt>now()}
  // Never takes identity fields, userId from a page, or a request URL.
  async function authenticate(){
   invalidate();const started=epoch,controller=new AbortController();authAbort=controller;
   try{
    const v=await authority.verify({signal:controller.signal});if(epoch!==started||controller.signal.aborted){revokeLease(v?.lease);return fail('stale')};
    if(!obj(v)||v.ok!==true||v.protocolVersion!==2||!integer(v.bindingVersion)||v.provider!==provider||!aid(v.accountId)||!ident(v.providerUserId)||!obj(v.lease)||!integer(v.expiresAt)||v.expiresAt<=now()||authority.current(v.lease)!==true){revokeLease(v?.lease);return fail('unverified')}
    // If canonical account is not this provider identity, linkage must be verified by the server.
    const native=(platform==='tg'?'tg:':'vk:')+v.providerUserId;
    if(v.accountId!==native&&!(Array.isArray(v.linkedProviders)&&v.linkedProviders.includes('telegram')&&v.linkedProviders.includes('vk'))){revokeLease(v.lease);return fail('unverified')}
    session={accountId:v.accountId,provider,providerUserId:v.providerUserId,bindingVersion:v.bindingVersion,lease:v.lease,expiresAt:v.expiresAt,epoch:started};
    if(!current(session)){invalidate();return fail('unverified')}
    notify();return{ok:true};
   }catch{return epoch===started?fail('unverified'):fail('stale')}finally{if(authAbort===controller)authAbort=null}
  }
  function status(){if(!current(session))return {authenticated:false,busy:!!enrollmentAbort,enrollmentAvailable:typeof enrollment?.prepare==='function'};const r=read(session);return {authenticated:true,busy,localOk:r.ok,localReason:r.ok?null:r.reason,hasLocal:r.ok&&r.raw!==null,dirty:r.data?.dirty??false,revision:r.data?.serverRevision??null,uncertain:!!r.data?.pending,linkHold:!linkFence(session).ok||linkFence(session).pending,linkAvailable:typeof links?.execute==='function',reconcileAvailable:typeof links?.reconcile==='function',conflictArchiveCount:r.ok?(r.data.syncConflictArchives||[]).length:0,...(profileActive?{profileAvailable:true,profilePending:r.data?.pending?.kind==='profile'}:{})}}
  function initial(s){return{version:2,accountId:s.accountId,provider:s.provider,providerUserId:s.providerUserId,bindingVersion:s.bindingVersion,localGeneration:0,serverRevision:null,serverBaseline:null,dirty:false,pending:null,recovery:null,legacyBackup:null,...cleanPayload(now())}}
  function key(s){return scopedKey(s.accountId,platform,s.providerUserId)}
  function raw(s){if(!current(s))throw Error('locked');return storage.getItem(key(s))}
  function read(s){
   if(!current(s))return fail('locked');
   try{const r=raw(s);if(!current(s))return fail('stale');const d=r===null?initial(s):parsed(r);if(r!==null&&obj(d)&&d.version===2&&(d.accountId!==s.accountId||d.provider!==s.provider||d.providerUserId!==s.providerUserId||d.bindingVersion!==s.bindingVersion))return fail('binding_change_hold');return validState(d,s)?{ok:true,raw:r,data:d}:fail('invalid')}catch{return fail('storage')}
  }
  const restoreFenceKey=s=>'uni_restore_pending_v1:'+platform+':'+s.providerUserId+':'+s.accountId+':'+s.bindingVersion;
  function restoreFence(s){
   if(!current(s))return fail('locked');try{const r=storage.getItem(restoreFenceKey(s));return current(s)?{ok:true,raw:r,pending:r!==null&&r!=='null'}:fail('stale')}catch{return fail('restore_pending_hold')}
  }
  // Stable provider-user marker survives reauthentication, a canonical remap,
  // and a lost response. No code/signature is persisted. Prior exact raw data
  // is separately archived before requesting a link; never overwrite it.
  const linkFenceKey=s=>'uni_link_pending_v2:'+platform+':'+s.providerUserId;
  const linkBackupKey=s=>'uni_link_before_v2:'+platform+':'+s.providerUserId;
  function linkFence(s){if(!current(s))return fail('locked');try{const r=storage.getItem(linkFenceKey(s));return current(s)?{ok:true,raw:r,pending:r!==null&&r!=='null'}:fail('stale')}catch{return fail('link_hold')}}
  function write(s,expected,next,{restoreMarker=null}={}){

   if(!current(s))return fail('locked');
   try{const lf=linkFence(s);if(!lf.ok||lf.pending)return fail('link_hold');const f=restoreFence(s);if(!f.ok||f.pending&&f.raw!==restoreMarker||restoreMarker!==null&&f.raw!==restoreMarker)return fail('restore_pending_hold');if(!validState(next,s))return fail('invalid');const n=JSON.stringify(next);if(!sizeOk(n))return fail('size');if(raw(s)!==expected||!current(s)||restoreFence(s).raw!==f.raw||linkFence(s).raw!==lf.raw)return fail('changed');storage.setItem(key(s),n);return current(s)&&raw(s)===n?{ok:true,raw:n}:fail('uncertain')}catch{return fail('storage')}
  }
  // Delegate legacy supported CRUD operations to the existing validated core, over
  // a scoped virtual two-key store. Each mutation commits one complete envelope.
  function adapterFor(s,expected,attachmentBudget=false){
   let expectedRaw=expected;const scopedRead=()=>{const r=read(s);if(!r.ok||r.raw!==expectedRaw)throw Error(r.reason||'changed');return r};
   const store={
    getItem(k){const r=scopedRead();if(k!==P.SERVICE&&k!==legacyNotes(platform))throw Error('key');return r.raw===null?null:JSON.stringify(k===P.SERVICE?r.data.serviceData:r.data.personalData)},
    setItem(k,v){const r=scopedRead();if(k!==P.SERVICE&&k!==legacyNotes(platform))throw Error('key');const d=clone(r.data);const field=k===P.SERVICE?'serviceData':'personalData';d[field]=parsed(v);if(attachmentBudget&&!remoteSize(d))throw Error('attachment_budget');d.localGeneration++;d.dirty=true;const w=write(s,r.raw,d);if(!w.ok)throw Error(w.reason);expectedRaw=w.raw}
   };
   return P.create({storage:store,platform,scope:s.accountId,authorize:()=>validSession(s),now,id})
  }
  function snapshot(method){
   const s=session;if(!current(s))return fail('locked');const first=read(s);if(!first.ok)return first;
   try{const a=adapterFor(s,first.raw),p=a[method]();if(!p.ok||!current(s)||raw(s)!==first.raw)return fail('changed');
   snapshots.set(p,{s,raw:first.raw,method});return p}catch{return fail('changed')}
  }
  function checked(p,method){const tag=typeof p==='object'&&p?snapshots.get(p):null;if(!tag||tag.method!==method||!current(tag.s))return null;const r=read(tag.s);return r.ok&&r.raw===tag.raw?tag:null}
  const mutate=(p,...args)=>{const t=checked(p,'service');return t?adapterFor(t.s,t.raw).mutate(p,...args):fail('stale')};
  const hostel=(p,...args)=>{const t=checked(p,'service');return t?adapterFor(t.s,t.raw,args[0]==='social'&&args[1]?.attachment!==undefined).hostel(p,...args):fail('stale')};
  const setNote=(p,...args)=>{const t=checked(p,'personal');return t?adapterFor(t.s,t.raw).setNote(p,...args):fail('stale')};
  const getNote=(p,...args)=>{const t=checked(p,'personal');if(!t)return '';const fresh=adapterFor(t.s,t.raw).personal();return fresh.ok?adapterFor(t.s,t.raw).getNote(fresh,...args):''};
  const legacyNoteTickets=new WeakMap();
  const legacyNoteKey=k=>typeof k==='string'&&k.length>0&&k.length<=500&&!k.startsWith('group:')&&k===k.trim().toLowerCase().replace(/\s+/g,' ')&&!/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/.test(k)&&!/^(?:__proto__|constructor|prototype|accountId|providerUserId|userId|telegram_user_id|provider|bindingVersion|expectedAccountId|expectedProvider|expectedProviderUserId|expectedBindingVersion|expectedRevision|expectedSnapshotTag|serverRevision|serverBaseline|localGeneration|pending|profileData|deviceId|ownerBinding|authorization|cookie|set-cookie|token|botToken|password|secret|initData|initData(?:Unsafe)|signedLaunch|launchParams|tgWebAppData|X-Telegram-Init-Data|X-VK-Launch-Params)$/i.test(k);
  const ownNote=(o,k)=>obj(o)&&Object.prototype.hasOwnProperty.call(o,k);
  function readLegacyNotes(p){
   const t=checked(p,'personal');if(!t)return fail('stale');const r=read(t.s);
   if(!r.ok||r.raw!==t.raw)return fail('stale');
   const entries=Object.entries(r.data.personalData.notes).filter(([k])=>!k.startsWith('group:'));
   if(!entries.every(([k,v])=>legacyNoteKey(k)&&typeof v==='string'&&v.length<=4000))return fail('legacy_note_review');
   if(!current(t.s)||raw(t.s)!==r.raw)return fail('stale');
   return {ok:true,entries:Object.freeze(entries.map(([key,text])=>Object.freeze({key,text,unassigned:true})))}
  }
  function noteSelection(s,proof,groupId,subject){
   try{return typeof verifyLegacyNoteSelection==='function'&&verifyLegacyNoteSelection(proof,{groupId,subject},owner(s))===true&&current(s)}catch{return false}
  }
  function copyCandidate(s,rawExpected,{key,groupId,subject,selectionProof}){
   if(!current(s)||busy||linkAbort||reminderAbort)return fail('stale');
   const r=read(s),l=linkFence(s),f=restoreFence(s);
   if(!r.ok||r.raw!==rawExpected||r.data.pending||!l.ok||l.pending||!f.ok||f.pending)return fail('legacy_note_hold');
   if(typeof groupId!=='string'||!/^[1-9]\d{0,9}$/.test(groupId)||typeof subject!=='string'||!legacyNoteKey(key)||!noteSelection(s,selectionProof,groupId,subject))return fail('legacy_note_selection');
   const dest=P.noteKey(groupId,subject),notes=r.data.personalData.notes,base=r.data.serverBaseline?.personalData?.notes;
   if(dest!=='group:'+groupId+'::'+key||!ownNote(notes,key)||typeof notes[key]!=='string'||notes[key].length>4000||!notes[key].trim()||!integer(r.data.serverRevision)||r.data.serverRevision<=0||!ownNote(base,key)||base[key]!==notes[key])return fail('legacy_note_hold');
   if(ownNote(notes,dest))return fail(notes[dest]===notes[key]?'already_copied':'legacy_note_conflict');
   if(!current(s)||raw(s)!==r.raw)return fail('stale');
   return {ok:true,r,dest,text:notes[key]};
  }
  function prepareLegacyNoteCopy(p,choice,{confirmed=false}={}){
   if(confirmed!==true||!obj(choice))return fail('consent');
   const t=checked(p,'personal');if(!t)return fail('stale');
   const {key,groupId,subject,selectionProof}=choice;const x=copyCandidate(t.s,t.raw,{key,groupId,subject,selectionProof});
   if(!x.ok)return x;const ticket={};legacyNoteTickets.set(ticket,{s:t.s,raw:t.raw,key,groupId,subject,selectionProof});
   return {ok:true,ticket,destination:x.dest,retainsOriginal:true}
  }
  function cancelLegacyNoteCopy(ticket){if(obj(ticket))legacyNoteTickets.delete(ticket)}
  async function commitLegacyNoteCopy(ticket,{confirmed=false}={}){
   const t=obj(ticket)?legacyNoteTickets.get(ticket):null;if(confirmed!==true||!t)return fail('consent_or_stale');legacyNoteTickets.delete(ticket);
   return exclusive(t.s,()=>{
    const x=copyCandidate(t.s,t.raw,t);if(!x.ok)return x;
    const d=clone(x.r.data);d.personalData.notes[x.dest]=x.text;d.personalData.updatedAt=now();d.localGeneration++;d.dirty=true;
    if(!remoteSize(d)||!integer(d.localGeneration)||!integer(d.personalData.updatedAt))return fail('payload_too_large');
    // Original unscoped value stays in place as the exact archive; no silent overwrite, no upload.
    const w=write(t.s,t.raw,d);return w.ok?{ok:true,retainedOriginal:true}:w
   })
  }
  function backup(){const s=session;if(!current(s))return fail('locked');const a=read(s);if(!a.ok)return a;try{const p=adapterFor(s,a.raw).backup();return p.ok&&current(s)&&raw(s)===a.raw?p:fail('changed')}catch{return fail('changed')}}

  // Backup-file ownership is independent of legacy localStorage ownership. A
  // local receipt proves exact bytes were exported through this verified scope
  // in the trusted local fixture; matching JSON metadata alone is never proof.
  const owner=s=>({accountId:s.accountId,provider:s.provider,providerUserId:s.providerUserId,bindingVersion:s.bindingVersion});
  const scopeSuffix=s=>platform+':'+s.providerUserId+':'+s.accountId+':'+s.bindingVersion;
  const receiptKey=s=>'uni_restore_receipts_v1:'+scopeSuffix(s);
  const archiveKey=(s,backupId)=>'uni_restore_before_v1:'+scopeSuffix(s)+':'+backupId;
  const digestOk=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
  function receipts(s){
   if(!current(s))return fail('locked');
   try{
    const r=storage.getItem(receiptKey(s));if(!current(s))return fail('stale');
    if(r===null)return{ok:true,raw:null,entries:[]};
    const v=parsed(r);
    return obj(v)&&v.v===1&&C.sameBinding(v.ownerBinding,s)&&Array.isArray(v.entries)&&v.entries.length<=64&&v.entries.every(e=>obj(e)&&digestOk(e.sha256)&&integer(e.bytes)&&e.bytes<=C.MAX_FILE&&integer(e.createdAt))&&new Set(v.entries.map(e=>e.sha256)).size===v.entries.length?{ok:true,raw:r,entries:v.entries}:fail('receipt_hold')
   }catch{return fail('receipt_hold')}
  }
  function fileProof(s,metadata){
   if(!current(s))return false;
   const r=receipts(s);if(!r.ok)return false;
   if(r.entries.some(e=>e.sha256===metadata.sha256&&e.bytes===metadata.bytes))return current(s);
   // Exact SHA verification from independent trusted authority, never a UI
   // checkbox, claimed owner, or the older localStorage import proof alone.
   try{return typeof authority.proveBackupOwnership==='function'&&authority.proveBackupOwnership(s.lease,{sha256:metadata.sha256,bytes:metadata.bytes,format:metadata.format,ownerBinding:metadata.ownerBinding?clone(metadata.ownerBinding):null})===true&&current(s)}catch{return false}
  }
  function registerReceipt(s,hash,bytes,expectedRaw,sourceStillValid=()=>true){
   if(!current(s)||!sourceStillValid())return fail('stale');
   try{
    const r=receipts(s);if(!r.ok)return r;
    if(r.entries.some(x=>x.sha256===hash&&x.bytes!==bytes))return fail('receipt_hold');
    if(r.entries.some(x=>x.sha256===hash&&x.bytes===bytes))return current(s)&&raw(s)===expectedRaw&&sourceStillValid()?{ok:true}:fail('changed');
    if(r.entries.length>=64)return fail('receipt_limit');
    const next=JSON.stringify({v:1,ownerBinding:owner(s),entries:[...r.entries,{sha256:hash,bytes,createdAt:now()}]});
    if(!current(s)||raw(s)!==expectedRaw||!sourceStillValid()||storage.getItem(receiptKey(s))!==r.raw)return fail('changed');
    storage.setItem(receiptKey(s),next);
    return current(s)&&raw(s)===expectedRaw&&sourceStillValid()&&storage.getItem(receiptKey(s))===next?{ok:true}:fail('receipt_hold')
   }catch{return fail('receipt_hold')}
  }
  async function registerExport(s,expectedRaw,data,sourceStillValid=()=>true){
   try{
    if(!current(s)||raw(s)!==expectedRaw||!sourceStillValid())return fail('stale');
    // Keep old save format 1 compatible, add a binding for fast mismatch check.
    // A copy must match a receipt or independently verified SHA even if it
    // contains this binding. No cloud revision, profile, credentials or pending marker.
    const text=JSON.stringify({format:'kgeu-student-service',formatVersion:1,exportedAt:new Date(now()).toISOString(),ownerBinding:owner(s),serviceData:data.serviceData,personalData:data.personalData},null,2);
    const parsedFile=C.parse(text);if(!parsedFile.ok)return parsedFile;
    const hash=await C.digest(text);if(!current(s)||raw(s)!==expectedRaw||!sourceStillValid())return fail('changed');
    const r=registerReceipt(s,hash,parsedFile.bytes,expectedRaw,sourceStillValid);return r.ok?{ok:true,text,sha256:hash,bytes:parsedFile.bytes}:r
   }catch{return fail('backup_export_hold')}
  }
  async function exportRestoreFile(){
   const s=session;if(!current(s))return fail('locked');const r=read(s);if(!r.ok)return r;
   // Export is read-only with respect to service state and sync; receipt is
   // separate. No write to baseline/generation/profile or unscoped keys.
   return registerExport(s,r.raw,r.data)
  }
  async function prepareRestore(text){
   const s=session;if(!current(s))return fail('locked');if(busy)return fail('busy');
   const r=read(s);if(!r.ok)return r;if(r.data.pending)return fail('uncertain_write_hold');
   const lf=linkFence(s);if(!lf.ok||lf.pending)return fail('link_hold');const f=restoreFence(s);if(!f.ok||f.pending)return fail('restore_pending_hold');
   if((r.data.restoreArchives||[]).length>=32)return fail('archive_limit');
   const decoded=C.parse(text);if(!decoded.ok)return decoded;
   if(decoded.ownerBinding&&!C.sameBinding(decoded.ownerBinding,s))return fail('foreign_backup');
   try{
    const hash=await C.digest(text);if(!current(s))return fail('stale');
    const cur=read(s);if(!cur.ok||cur.raw!==r.raw||busy)return fail('changed');if(cur.data.pending)return fail('uncertain_write_hold');
    const metadata={sha256:hash,bytes:decoded.bytes,format:decoded.format,ownerBinding:decoded.ownerBinding};
    if(!fileProof(s,metadata))return fail('unowned_backup');
    const emptyPayload=r.raw===null?payload(r.data):null,previousSha256=await C.digest(r.raw===null?JSON.stringify(emptyPayload):r.raw);
    if(!current(s)||raw(s)!==r.raw||busy)return fail('changed');
    const latestFence=restoreFence(s);if(!latestFence.ok||latestFence.pending)return fail('restore_pending_hold');
    if(!fileProof(s,metadata))return fail('unowned_backup');
    // Preview only counts, never foreign contents or owner identifiers.
    const ticket={};restoreTickets.set(ticket,{s,raw:r.raw,metadata,decoded,emptyPayload,previousSha256});
    return{ok:true,ticket,preview:{current:C.counts(cur.data.serviceData,cur.data.personalData),incoming:C.counts(decoded.serviceData,decoded.personalData||cur.data.personalData),includesNotes:decoded.personalData!==null,dirty:cur.data.dirty,revision:cur.data.serverRevision,exportedAt:decoded.exportedAt,bytes:decoded.bytes}}
   }catch{return fail('restore_hold')}
  }
  function cancelRestore(ticket){if(obj(ticket))restoreTickets.delete(ticket)}
  function commitRestore(ticket,{confirmed=false}={}){
   const t=obj(ticket)?restoreTickets.get(ticket):null;
   if(confirmed!==true||!t)return fail('confirmation_required');
   restoreTickets.delete(ticket);const s=t.s;
   if(!current(s))return fail('stale');if(busy)return fail('busy');
   let markerAttempted=false;
   try{
    const cur=read(s);if(!cur.ok)return cur;if(cur.data.pending)return fail('uncertain_write_hold');if(cur.raw!==t.raw)return fail('changed');const lf=linkFence(s);if(!lf.ok||lf.pending)return fail('link_hold');const fence=restoreFence(s);if(!fence.ok||fence.pending)return fail('restore_pending_hold');
    if(t.decoded.ownerBinding&&!C.sameBinding(t.decoded.ownerBinding,s))return fail('foreign_backup');
    if(!fileProof(s,t.metadata))return fail('unowned_backup');
    if(!current(s)||raw(s)!==cur.raw||busy)return fail('changed');
    const archives=cur.data.restoreArchives||[];if(archives.length>=32)return fail('archive_limit');
    const backupId=id(),createdAt=now();if(!archiveId(backupId)||!integer(createdAt)||archives.some(x=>x.id===backupId))return fail('archive_hold');
    const next={...cur.data,serviceData:clone(t.decoded.serviceData),personalData:t.decoded.personalData===null?cur.data.personalData:clone(t.decoded.personalData),dirty:true,localGeneration:cur.data.localGeneration+1,restoreArchives:[...archives,{id:backupId,createdAt}]};
    // Do NOT copy cloud revision/baseline/profile or pending from a file, or
    // initiate network sync. Only service and optional notes are replaced.
    const backup={v:1,ownerBinding:owner(s),id:backupId,createdAt,importedSha256:t.metadata.sha256,previousSha256:t.previousSha256,previousRaw:cur.raw,emptyPayload:t.emptyPayload};
    const backupRaw=JSON.stringify(backup),key=archiveKey(s,backupId);
    if(!validState(next,s)||!sizeOk(JSON.stringify(next))||!sizeOk(backupRaw))return fail('restore_size_hold');
    // Append-only pre-restore record: never overwrite/delete an earlier backup.
    // Persist and verify BEFORE the one atomic scoped-envelope replacement.
    if(!current(s)||raw(s)!==cur.raw||storage.getItem(key)!==null||busy)return fail('archive_hold');
    storage.setItem(key,backupRaw);
    if(storage.getItem(key)!==backupRaw||!current(s)||raw(s)!==cur.raw||busy)return fail('archive_hold');
    // Durable local pending fence survives a failed write/readback or crash.
    // No sync, further mutation or second restore can proceed while uncertain.
    const marker=JSON.stringify({v:1,ownerBinding:owner(s),backupId,createdAt,previousSha256:t.previousSha256,importedSha256:t.metadata.sha256});
    const fk=restoreFenceKey(s),f2=restoreFence(s);
    if(!f2.ok||f2.pending||f2.raw!==fence.raw||!current(s)||raw(s)!==cur.raw)return fail('archive_hold');
    markerAttempted=true;storage.setItem(fk,marker);
    if(storage.getItem(fk)!==marker||!current(s)||raw(s)!==cur.raw)return fail('restore_pending_hold');
    const w=write(s,cur.raw,next,{restoreMarker:marker});
    if(!w.ok)return fail('restore_saved_backup_hold');
    if(!current(s)||raw(s)!==w.raw||storage.getItem(fk)!==marker)return fail('restore_pending_hold');
    storage.setItem(fk,'null');
    return current(s)&&raw(s)===w.raw&&storage.getItem(fk)==='null'?{ok:true,archived:true}:fail('restore_pending_hold')
   }catch{return fail(markerAttempted?'restore_pending_hold':'archive_hold')}
  }
  function restoreArchiveCount(){const s=session;if(!current(s))return 0;const r=read(s);return r.ok?(r.data.restoreArchives||[]).length:0}
  async function exportPreviousRestore(){
   const s=session;if(!current(s))return fail('locked');const cur=read(s);if(!cur.ok)return cur;
   const archives=cur.data.restoreArchives||[];if(!archives.length)return fail('no_archive');
   const entry=archives[archives.length-1],key=archiveKey(s,entry.id);
   try{
    const archiveRaw=storage.getItem(key);if(!current(s)||raw(s)!==cur.raw)return fail('changed');
    const a=parsed(archiveRaw);
    if(!obj(a)||a.v!==1||!C.sameBinding(a.ownerBinding,s)||a.id!==entry.id||a.createdAt!==entry.createdAt||!digestOk(a.importedSha256)||!digestOk(a.previousSha256))return fail('archive_hold');
    const previous=a.previousRaw===null?a.emptyPayload:parsed(a.previousRaw);
    if(a.previousRaw===null?!validPayload(previous):!validState(previous,s))return fail('archive_hold');
    const hash=await C.digest(a.previousRaw===null?JSON.stringify(previous):a.previousRaw);
    if(hash!==a.previousSha256||!current(s)||raw(s)!==cur.raw||storage.getItem(key)!==archiveRaw)return fail('archive_hold');
    // Output only this scope's previous service/notes; archive itself is never
    // imported as a state envelope. The newly exported bytes get a receipt.
    return registerExport(s,cur.raw,previous,()=>current(s)&&storage.getItem(key)===archiveRaw)
   }catch{return fail('archive_hold')}
  }
  // Legacy localStorage does not carry an account owner. A trusted migration
  // policy must prove ownership first (fixture only). Consent is separate.
  function legacyAccess(s){try{return current(s)&&authority.proveLegacyOwnership(s.lease)===true}catch{return false}}
  function legacyBytes(s){
   if(!legacyAccess(s))throw Error('ownership');
   const claim=storage.getItem(CLAIM);if(claim!==null)throw Error('legacy_claim_exists');
   const serviceRaw=storage.getItem(P.SERVICE),personalRaw=storage.getItem(legacyNotes(platform)),syncRaw=storage.getItem('kgeu_student_service_sync_v1'),sharedMetaRaw=platform==='vk'?storage.getItem('kgeu_vk_shared_sync_meta_v1'):null;
   if(!legacyAccess(s))throw Error('ownership');
   const values={serviceRaw,personalRaw,syncRaw,sharedMetaRaw};if(Object.values(values).some(v=>v!==null&&!sizeOk(v)))throw Error('invalid');
   return values;
  }
  function inspectLegacy(){
   const s=session;if(!legacyAccess(s))return fail('ownership');
   const lf=linkFence(s);if(!lf.ok||lf.pending)return fail('link_hold');const fence=restoreFence(s);if(!fence.ok||fence.pending)return fail('restore_pending_hold');
   try{const r=read(s);if(!r.ok||r.raw!==null)return fail('existing_scope');
    const v=legacyBytes(s);if(v.serviceRaw===null&&v.personalRaw===null)return fail('no_legacy');
    const serviceData=v.serviceRaw===null?P.empty(now()):parsed(v.serviceRaw),personalData=v.personalRaw===null?P.personalEmpty(now()):parsed(v.personalRaw);
    if(!P.validService(serviceData)||!P.validPersonal(personalData))return fail('invalid_legacy');
    const ticket={};imports.set(ticket,{s,v});return{ok:true,ticket,counts:{tasks:serviceData.tasks.length,deadlines:serviceData.deadlines.length,events:serviceData.events.length,notes:Object.keys(personalData.notes).length}};
   }catch(e){return fail(e.message==='legacy_claim_exists'?'legacy_claim_exists':'legacy_hold')}
  }
  function importLegacy(ticket,{confirmed=false}={}){
   const t=obj(ticket)?imports.get(ticket):null;if(confirmed!==true||!t||!legacyAccess(t.s))return fail('ownership_or_consent');
   imports.delete(ticket);const s=t.s;
   const lf=linkFence(s);if(!lf.ok||lf.pending)return fail('link_hold');const fence=restoreFence(s);if(!fence.ok||fence.pending)return fail('restore_pending_hold');
   try{const r=read(s);if(!r.ok||r.raw!==null)return fail('existing_scope');const latest=legacyBytes(s);if(JSON.stringify(latest)!==JSON.stringify(t.v))return fail('legacy_changed');
    const d=initial(s);d.serviceData=latest.serviceRaw===null?P.empty(now()):parsed(latest.serviceRaw);d.personalData=latest.personalRaw===null?P.personalEmpty(now()):parsed(latest.personalRaw);
    d.legacyBackup=latest;d.localGeneration=1;d.dirty=true;
    if(!validState(d,s)||!sizeOk(JSON.stringify(d)))return fail('invalid_legacy');
    // Claim FIRST; any failure afterwards leaves the claim and originals for
    // manual recovery, not an unsafe second import. No global legacy deletion.
    const marker=JSON.stringify({version:1,accountId:s.accountId,provider:s.provider,providerUserId:s.providerUserId,bindingVersion:s.bindingVersion});
    if(!legacyAccess(s)||storage.getItem(CLAIM)!==null)return fail('legacy_claim_exists');
    storage.setItem(CLAIM,marker);if(storage.getItem(CLAIM)!==marker||!legacyAccess(s))return fail('claim_uncertain');
    const w=write(s,null,d);return w.ok?{ok:true}:fail('legacy_claimed_recovery');
   }catch{return fail('legacy_hold')}
  }
  function validRemote(r,s){return fenceMatch(r,s)&&typeof r.found==='boolean'&&integer(r.revision)&&(r.found?r.revision>0:r.revision===0)&& (r.notModified===true?r.found:!r.found||validPayload(r)&&remoteSize(r))}
  const authError=r=>['auth_required','telegram_auth_unavailable','telegram_user_missing','vk_auth_unavailable','telegram_init_data_invalid','telegram_init_data_expired','vk_auth_invalid','vk_auth_expired','account_binding_changed','account_binding_unavailable','ambiguous_platform_auth'].includes(r?.error);
  // A transport must enforce expected account + provider binding atomically on
  // PUSH (post-response checking is insufficient). Direct V9.1 is not such a
  // transport: it resolves current identity but does not check expectedAccountId.
  async function syncCore(readOnly=false){
   const s=session;if(!current(s))return fail('locked');if(busy||linkAbort)return fail('busy');const ll=linkFence(s);if(!ll.ok||ll.pending)return fail('link_hold');
   const before=read(s);if(!before.ok)return before;if(before.data.pending)return fail('uncertain_write_hold');const lf=linkFence(s);if(!lf.ok||lf.pending)return fail('link_hold');const fence=restoreFence(s);if(!fence.ok||fence.pending)return fail('restore_pending_hold');
   busy=true;const controller=new AbortController();syncAbort=controller;notify();
   try{
    if(!current(s)||controller.signal.aborted)return fail('stale');
    const known=!readOnly&&!before.data.dirty&&before.raw!==null&&before.data.serverRevision>0?before.data.serverRevision:null;
    const remote=await transport.pull(s.lease,{expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion,knownRevision:known},{signal:controller.signal});
    if(!current(s))return fail('stale');
    if(authError(remote)){invalidate();return fail('reauthenticate')}
    if(remote?.error==='protocol_unavailable')return fail('protocol_unavailable');
    if(!validRemote(remote,s))return fail('remote_invalid');
    const cur=read(s);if(!cur.ok||cur.raw!==before.raw)return fail('local_changed');
    const d=cur.data,last=d.serverRevision;
    if(last!==null&&remote.revision<last)return fail('remote_rollback_hold');
    if(remote.notModified===true)return known!==null&&remote.revision===known?{ok:true,state:'unchanged'}:fail('remote_invalid');
    if(d.dirty){
     if(last>0&&remote.revision===last&&!samePayload(d.serverBaseline,remote))return fail('same_revision_mismatch');
     if(remote.found&&(last===null||remote.revision!==last))return fail('conflict');
     if(!remote.found&&(last!==null&&last!==0))return fail('remote_rollback_hold');
     if(readOnly)return fail('initial_local_review');
     const sentProfile=remote.found?remote.profileData:{};if(!remoteSize({...d,profileData:sentProfile}))return fail('payload_too_large');
     const expected=remote.revision,pendingId=id(),pending={id:pendingId,expectedRevision:expected,generation:d.localGeneration};
     const staged={...d,pending};
     const committed=write(s,cur.raw,staged);if(!committed.ok)return committed;
     // Keep profileData omitted so old V9.1 preserves authoritative profile.
     // No unscoped profile settings are adopted or overwritten in this slice.
     let result;
     try{if(!current(s)||raw(s)!==committed.raw)return fail('uncertain_write_hold');
      result=await transport.push(s.lease,{expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion,expectedRevision:expected,schemaVersion:4,serviceData:clone(d.serviceData),personalData:clone(d.personalData)},{signal:controller.signal});
     }catch{return fail('uncertain_write_hold')}
     if(!current(s))return fail('stale');
     if(authError(result)){invalidate();return fail('reauthenticate')}
     const latest=read(s);if(!latest.ok||latest.data.pending?.id!==pendingId)return fail('uncertain_write_hold');
     // A definite application-level CAS rejection is not an uncertain commit.
     if(['sync_revision_conflict','sync_payload_review_required'].includes(result?.error)&&result.ok===false&&sameBinding(result,s)){const w=write(s,latest.raw,{...latest.data,pending:null});return w.ok?fail(result.error==='sync_revision_conflict'?'conflict':'sync_payload_review_required'):fail('uncertain_write_hold')}
     if(!fenceMatch(result,s)||result.revision!==expected+1)return fail('uncertain_write_hold');
     const next={...latest.data,pending:null,serverRevision:result.revision,serverBaseline:payload({...d,profileData:sentProfile}),dirty:latest.data.localGeneration!==pending.generation};
     const w=write(s,latest.raw,next);return w.ok?{ok:true,state:next.dirty?'newer_local':'uploaded'}:fail('uncertain_write_hold');
    }
    if(!remote.found){if(last===null){const w=write(s,cur.raw,{...d,serverRevision:0});return w.ok?{ok:true,state:'empty'}:w}return{ok:true,state:'unchanged'}}
    if(cur.raw!==null&&last===null)return fail('conflict');
    if(last===remote.revision){
     if(!samePayload(d.serverBaseline,remote))return fail('same_revision_mismatch');
     return {ok:true,state:'unchanged'}
    }
    const next={...d,serverRevision:remote.revision,serverBaseline:payload(remote),serviceData:clone(remote.serviceData),personalData:clone(remote.personalData),profileData:clone(remote.profileData),recovery:cur.raw===null?null:{serviceData:d.serviceData,personalData:d.personalData,profileData:d.profileData}};
    const w=write(s,cur.raw,next);return w.ok?{ok:true,state:'downloaded'}:w;
   }catch{return current(s)?fail('network_or_storage'):fail('stale')}
   finally{if(syncAbort===controller){syncAbort=null;if(current(s)){busy=false;notify()}}}
  }
  async function exclusive(s,fn){
   if(!profileActive)return fn();
   if(!current(s))return fail('locked');let entered=false,result;
   try{const outer=await profileWriter.runExclusive(key(s),async()=>{
    if(entered||!current(s))return fail('stale');entered=true;result=await fn();return result;
   });return entered?result:fail('profile_writer_hold')}
   catch{return entered&&result?result:fail('profile_writer_hold')}
  }
  const sync=()=>exclusive(session,syncCore);
  const pullInitial=()=>exclusive(session,()=>syncCore(true));
  const linkOperation=(...args)=>exclusive(session,()=>linkOperationCore(...args));
  const profileTickets=new WeakMap();
  const profileExpected=s=>({expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion});
  function profileClean(s){
   if(!profileActive||!current(s))return fail('profile_unavailable');
   if(busy||linkAbort||reminderAbort)return fail('busy');
   const r=read(s),l=linkFence(s),f=restoreFence(s);
   if(!r.ok||!l.ok||l.pending||!f.ok||f.pending||r.raw===null||r.data.pending||r.data.dirty||!integer(r.data.serverRevision)||r.data.serverRevision<=0||!r.data.serverBaseline||!samePayload(r.data,r.data.serverBaseline)||!F.validProfile(r.data.profileData))return fail('profile_hold');
   return r
  }
  function selectionConfirmed(s,p,proof){
   if(!Object.prototype.hasOwnProperty.call(p,'activeGroupId'))return true;
   try{return typeof verifyProfileSelection==='function'&&verifyProfileSelection(proof,p.activeGroupId,owner(s))===true&&current(s)}catch{return false}
  }
  function prepareProfilePatch(change,{confirmed=false,selectionProof=null}={}){
   const s=session;if(confirmed!==true)return fail('consent');
   if(!profileActive)return fail('profile_unavailable');const patch=F.patch(change);if(!patch||!selectionConfirmed(s,patch,selectionProof))return fail('profile_intent_invalid');
   const before=profileClean(s);if(!before.ok)return before;const ticket={};
   profileTickets.set(ticket,{s,raw:before.raw,patch:clone(patch),selectionProof});return{ok:true,ticket,patch:clone(patch)}
  }
  function profileProjection(){const s=session;if(!profileActive||!current(s))return fail('profile_unavailable');const r=read(s);return r.ok&&r.raw!==null?F.projection(r.data.profileData):fail('profile_hold')}
  function cancelProfilePatch(ticket){if(obj(ticket))profileTickets.delete(ticket)}
  async function commitProfilePatch(ticket,{confirmed=false}={}){
   const t=obj(ticket)?profileTickets.get(ticket):null;
   if(confirmed!==true||!t||!current(t.s)||!profileActive)return fail('consent_or_stale');profileTickets.delete(ticket);
   return exclusive(t.s,()=>commitProfileCore(t));
  }
  async function commitProfileCore(t){
   const s=t.s,before=profileClean(s);
   if(!before.ok||before.raw!==t.raw||!selectionConfirmed(s,t.patch,t.selectionProof))return fail('profile_hold');
   busy=true;const controller=new AbortController();syncAbort=controller;notify();let stagedWritten=false;
   try{
    const remote=await profiles.pull(s.lease,profileExpected(s),{signal:controller.signal});
    if(!current(s)||controller.signal.aborted)return fail('stale');
    if(!validRemote(remote,s)||remote.notModified===true||remote.found!==true||remote.revision!==before.data.serverRevision||!samePayload(before.data.serverBaseline,remote))return fail('profile_snapshot_hold');
    const cur=read(s);if(!cur.ok||cur.raw!==before.raw||!selectionConfirmed(s,t.patch,t.selectionProof))return fail('profile_hold');
    const prepared=F.request({session:s,remote,change:t.patch,current,clean:true,pending:false});if(!prepared.ok)return fail('profile_snapshot_hold');
    const body=prepared.body,pending={id:id(),kind:'profile',generation:cur.data.localGeneration,expectedRevision:body.expectedRevision,expectedSnapshotTag:body.expectedSnapshotTag,profilePatch:clone(body.profilePatch)};
    const staged=write(s,cur.raw,{...cur.data,pending});if(!staged.ok)return fail('profile_uncertain_hold');stagedWritten=true;
    let result;try{
     if(!current(s)||raw(s)!==staged.raw||controller.signal.aborted)return fail('profile_uncertain_hold');
     result=await profiles.push(s.lease,body,{snapshot:remote,signal:controller.signal});
    }catch{return fail('profile_uncertain_hold')}
    if(!current(s)||controller.signal.aborted)return fail('profile_uncertain_hold');
    const latest=read(s);if(!latest.ok||!mergeSame(latest.data.pending,pending))return fail('profile_uncertain_hold');
    // Definite exact rejection only; retain any newer local changes and the
    // old cloud baseline. For unknown/malformed/stale outcome, preserve marker.
    if(result?.ok===false&&result.definite===true){
     const allowed=['sync_revision_conflict','profile_patch_invalid','profile_review_required','profile_group_unverified','profile_group_review_required','invalid_json','payload_too_large','invalid_account_binding','invalid_expected_revision','rate_limited','not_found','release_maintenance','profile_snapshot_unavailable'];
     if(!allowed.includes(result.error)||result.error==='sync_revision_conflict'&&!sameBinding(result,s))return fail('profile_uncertain_hold');
     const w=write(s,latest.raw,{...latest.data,pending:null});return w.ok?fail(result.error==='sync_revision_conflict'?'profile_conflict':result.error):fail('profile_uncertain_hold');
    }
    const ack=F.ack({session:s,prior:remote,body,response:result,current});if(!ack.ok)return fail('profile_uncertain_hold');
    const next={...latest.data,pending:null,profileData:clone(ack.profileData),serverRevision:ack.revision,serverBaseline:payload({...remote,profileData:ack.profileData}),dirty:latest.data.dirty||latest.data.localGeneration!==pending.generation};
    const w=write(s,latest.raw,next);return w.ok?{ok:true,state:next.dirty?'newer_local':'profile_updated',revision:ack.revision,profile:F.projection(ack.profileData)}:fail('profile_uncertain_hold');
   }catch{return fail(current(s)?stagedWritten?'profile_uncertain_hold':'profile_snapshot_hold':'stale')}
   finally{if(syncAbort===controller){syncAbort=null;if(current(s)){busy=false;notify()}}}
  }
  // Provider-scoped pending survives reauth/reload. Unknown outcomes never clear on list.
  // An exact mutation acknowledgement transitions to read-only reconciliation;
  // KV propagation can lag. Do not retry writes or treat a stale list as settled.
  const reminderKey=s=>'uni_reminder_pending_v1:'+platform+':'+s.providerUserId;
  const reminderId=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
  function reminderState(s){
   if(!current(s))return fail('locked');
   try{const x=storage.getItem(reminderKey(s));if(!current(s))return fail('stale');if(x===null||x==='null')return{ok:true,pending:false,raw:x};
    const p=JSON.parse(x),valid=obj(p)&&['create','delete'].includes(p.operation)&&typeof p.id==='string'&&p.id.length>0&&p.id.length<=160;
    if(valid&&p.v===1&&Object.keys(p).length===3)return{ok:true,pending:true,kind:'unknown',raw:x,marker:p};
    if(valid&&p.v===2&&Object.keys(p).length===4&&reminderId(p.target))return{ok:true,pending:true,kind:'acknowledged',raw:x,marker:p};
    return fail('reminder_hold');
   }catch{return fail('reminder_hold')}
  }
  const reminderPending=(reason,prev)=>prev.pending?{ok:false,reason,pending:true,pendingKind:prev.kind}:fail(reason);
  async function reminderOperation(operation,fields){
   const s=session;if(!current(s)||!read(s).ok||typeof reminders?.execute!=='function')return fail('reminder_unavailable');
   if(reminderAbort||linkAbort)return fail('busy');const lf=linkFence(s);if(!lf.ok||lf.pending)return fail('link_hold');
   const prev=reminderState(s);if(!prev.ok)return prev;if(operation!=='list'&&prev.pending)return prev.kind==='acknowledged'?reminderPending('reminder_list_pending',prev):fail('uncertain_reminder_hold');
   if(!['list','create','delete'].includes(operation))return fail('invalid');
   const ctl=new AbortController();reminderAbort=ctl;
   const args={operation,expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion};
   if(operation==='create')args.fields=fields;
   if(operation==='delete')args.id=fields;
   let marker=null,markerId=null;
   try{
    const key=reminderKey(s);
    if(operation!=='list'){
     markerId=id();marker=JSON.stringify({v:1,operation,id:markerId});
     if(!current(s)||storage.getItem(key)!==prev.raw)return fail('reminder_hold');
     storage.setItem(key,marker);if(storage.getItem(key)!==marker||!current(s))return fail('reminder_hold');
    }
    const r=await reminders.execute(s.lease,args,{signal:ctl.signal});
    if(!current(s)||ctl.signal.aborted)return fail('stale');
    if(operation==='list'){
     if(storage.getItem(key)!==prev.raw||!current(s))return fail('reminder_hold');
     if(r.ok!==true)return reminderPending(r.error||'reminder_unavailable',prev);
     if(!Array.isArray(r.reminders)||r.reminders.some(x=>!reminderId(x?.id))||new Set(r.reminders.map(x=>x.id)).size!==r.reminders.length)return reminderPending('remote_invalid',prev);
     if(prev.kind==='acknowledged'){
      const present=r.reminders.some(x=>x.id===prev.marker.target);
      if(present===(prev.marker.operation==='create')){
       if(!current(s)||storage.getItem(key)!==prev.raw)return fail('reminder_hold');
       storage.setItem(key,'null');if(storage.getItem(key)!=='null'||!current(s))return fail('reminder_hold');
       return {ok:true,reminders:r.reminders,pending:false,reconciled:true};
      }
     }
     return {ok:true,reminders:r.reminders,pending:prev.pending,...(prev.pending?{pendingKind:prev.kind}:{})};
    }
    if(storage.getItem(key)!==marker||!current(s))return fail('uncertain_reminder_hold');
    if(r.ok===true){
     const target=operation==='create'?r.reminder?.id:r.deleted===true?fields:null;
     if(!reminderId(target))return fail('uncertain_reminder_hold');
     const ack=JSON.stringify({v:2,operation,id:markerId,target});storage.setItem(key,ack);
     if(storage.getItem(key)!==ack||!current(s))return fail('uncertain_reminder_hold');
     return {...r,pending:true,pendingKind:'acknowledged'};
    }
    if(r.definite===true){storage.setItem(key,'null');if(storage.getItem(key)!=='null'||!current(s))return fail('uncertain_reminder_hold');return r}
    return fail('uncertain_reminder_hold');
   }catch{return operation==='list'?reminderPending('reminder_unavailable',prev):fail('uncertain_reminder_hold')}
   finally{if(reminderAbort===ctl)reminderAbort=null}
  }
  async function linkOperationCore(operation,code,{confirmed=false}={}){
   const s=session;if(!current(s)||typeof links?.execute!=='function')return fail('link_unavailable');
   if(confirmed!==true||!['issue','redeem'].includes(operation))return fail('consent');
   if(operation==='redeem'&&(typeof code!=='string'||!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(code.trim().toUpperCase())))return fail('link_code_invalid');
   if(busy||linkAbort||reminderAbort)return fail('busy');
   const prev=linkFence(s),restore=restoreFence(s),reminder=reminderState(s),before=read(s);
   if(!prev.ok||prev.pending)return fail('link_hold');
   if(!restore.ok||restore.pending||!reminder.ok||reminder.pending||!before.ok||before.raw===null||before.data.dirty||before.data.pending||!integer(before.data.serverRevision))return fail('link_requires_clean_sync');
   const ctl=new AbortController();linkAbort=ctl;busy=true;
   const opId=id(),args={operation,expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion,expectedRevision:before.data.serverRevision,...(operation==='redeem'?{code:code.trim().toUpperCase(),...(typeof links?.reconcile==='function'?{operationId:opId}:{})}:{})};
   const marker=JSON.stringify({v:2,operation,id:opId,binding:owner(s),revision:before.data.serverRevision,createdAt:now()});
   try{
    if(!current(s)||raw(s)!==before.raw||linkFence(s).raw!==prev.raw)return fail('changed');
    // Keep an exact before-image; archive survives relink and must never be
    // silently overwritten if a previous operation is still unresolved.
    const bk=linkBackupKey(s),backup=storage.getItem(bk);
    if(backup!==null&&backup!=='null'&&backup!==before.raw)return fail('link_backup_hold');
    storage.setItem(bk,before.raw);if(storage.getItem(bk)!==before.raw||!current(s)||raw(s)!==before.raw)return fail('link_backup_hold');
    const fk=linkFenceKey(s);if(storage.getItem(fk)!==prev.raw)return fail('link_hold');
    storage.setItem(fk,marker);if(storage.getItem(fk)!==marker||!current(s)||raw(s)!==before.raw)return fail('link_hold');
    const r=await links.execute(s.lease,args,{signal:ctl.signal});if(!current(s)||ctl.signal.aborted||storage.getItem(fk)!==marker)return fail('link_hold');
    if(r?.ok===true&&operation==='redeem'&&r.reauthRequired===true){invalidate();return{ok:true,reauthRequired:true,hold:true}}
    if((r?.ok===true&&operation==='issue'&&typeof r.code==='string'&&/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(r.code)&&integer(r.expiresAt)&&r.expiresAt>now())||r?.definite===true){
     // Keep the before-image only while outcome/merge remains unresolved. The
     // actual anchor stays intact; no local data is deleted or replaced.
     storage.setItem(bk,'null');if(storage.getItem(bk)!=='null')return fail('link_backup_hold');storage.setItem(fk,'null');if(storage.getItem(fk)!=='null')return fail('link_hold');
     return r.ok===true?{ok:true,code:r.code,expiresAt:r.expiresAt}:fail(r.error||'link_failed');
    }
    return fail('link_hold');
   }catch{return fail('link_hold')}finally{if(linkAbort===ctl){linkAbort=null;busy=false}}
  }
  const conflictViews=new WeakMap();
  const conflictArchiveKey=(s,id,side)=>'uni_sync_conflict_backup_v2:'+platform+':'+s.providerUserId+':'+s.accountId+':'+s.bindingVersion+':'+id+':'+side;
  function conflictLocal(s){if(!current(s))return fail('locked');const l=linkFence(s),f=restoreFence(s),x=read(s);if(!l.ok||l.pending||!f.ok||f.pending||!x.ok||x.raw===null||x.data.pending||!(x.data.dirty||x.data.serverRevision===null))return fail('conflict_hold');return x}
  async function conflictRemote(s,l,signal,initialReview=false){
   const r=await transport.pull(s.lease,{expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion,knownRevision:null},{signal});
   if(!current(s)||signal.aborted||conflictLocal(s).raw!==l.raw||!validRemote(r,s)||!r.found||r.notModified===true)return fail('conflict_hold');
   if(l.data.serverRevision!==null&&r.revision<=l.data.serverRevision){
    if(r.revision<l.data.serverRevision)return fail('remote_rollback_hold');
    if(!initialReview||!l.data.dirty||!l.data.serverBaseline||!samePayload(l.data.serverBaseline,r))return fail('same_revision_mismatch');
   }
   return{ok:true,r,fingerprint:remoteFingerprint(r)}
  }
  async function prepareConflict(initialReview=false){
   const s=session;if(!current(s)||busy||linkAbort||reminderAbort)return fail('conflict_unavailable');const local=conflictLocal(s);if(!local.ok)return local;
   const ctl=new AbortController();syncAbort=ctl;busy=true;
   try{const v=await conflictRemote(s,local,ctl.signal,initialReview);if(!v.ok)return v;const b=local.data.serverRevision===0?cleanPayload(0):local.data.serverBaseline,merged=b?threeWay(b,local.data,v.r):{ok:false,conflicts:1};
    const ticket={};conflictViews.set(ticket,{s,local,fingerprint:v.fingerprint,initialReview});return{ok:true,ticket,local:countPayload(local.data),cloud:countPayload(v.r),localRevision:local.data.serverRevision,cloudRevision:v.r.revision,canMerge:merged.ok,conflicts:merged.conflicts}}
   catch{return fail('conflict_hold')}finally{if(syncAbort===ctl){syncAbort=null;busy=false}}
  }
  const prepareSyncConflict=()=>prepareConflict(false);
  const prepareInitialReview=()=>prepareConflict(true);
  function cancelSyncConflict(ticket){if(obj(ticket))conflictViews.delete(ticket)}
  async function commitSyncConflict(ticket,{confirmed=false,choice}={}){
   const t=obj(ticket)?conflictViews.get(ticket):null;if(confirmed!==true||!t||!['local','cloud','merge'].includes(choice)||!current(t.s)||busy||linkAbort||reminderAbort)return fail('consent_or_stale');
   conflictViews.delete(ticket);const s=t.s,l=conflictLocal(s);if(!l.ok||l.raw!==t.local.raw)return fail('local_changed');const ctl=new AbortController();syncAbort=ctl;busy=true;
   try{
    const v=await conflictRemote(s,l,ctl.signal,t.initialReview);if(!v.ok)return v;if(v.fingerprint!==t.fingerprint)return fail('conflict_preview_changed');
    const remote=payload(v.r),d=l.data,b=d.serverRevision===0?cleanPayload(0):d.serverBaseline,combined=b?threeWay(b,d,remote):{ok:false};
    if(choice==='merge'&&!combined.ok)return fail('merge_conflict');
    const chosen=choice==='cloud'?remote:choice==='local'?{serviceData:clone(d.serviceData),personalData:clone(d.personalData),profileData:clone(remote.profileData)}:combined.data;
    if(!validPayload(chosen)||!remoteSize(chosen))return fail('payload_too_large');
    const archives=d.syncConflictArchives||[];if(archives.length>=32)return fail('backup_hold');const stamp=id();if(!archiveId(stamp)||archives.some(x=>x.id===stamp))return fail('conflict_hold');const localKey=conflictArchiveKey(s,stamp,'local'),cloudKey=conflictArchiveKey(s,stamp,'cloud'),cloudRaw=JSON.stringify({revision:v.r.revision,updatedAt:v.r.updatedAt,...remote});
    for(const [k,val] of [[localKey,l.raw],[cloudKey,cloudRaw]]){if(storage.getItem(k)!==null||!current(s)||conflictLocal(s).raw!==l.raw)return fail('backup_hold');storage.setItem(k,val);if(storage.getItem(k)!==val)return fail('backup_hold')}
    if(!current(s)||conflictLocal(s).raw!==l.raw||storage.getItem(localKey)!==l.raw||storage.getItem(cloudKey)!==cloudRaw)return fail('backup_hold');
    const next={...d,...chosen,serverRevision:v.r.revision,serverBaseline:remote,localGeneration:d.localGeneration+1,dirty:!mergeSame(chosen,remote),recovery:payload(d),syncConflictArchives:[...archives,{id:stamp,createdAt:now()}]};
    if(!integer(next.localGeneration))return fail('conflict_hold');
    const w=write(s,l.raw,next);return w.ok?{ok:true,revision:v.r.revision,dirty:next.dirty,archived:true}:w;
   }catch{return fail('conflict_hold')}finally{if(syncAbort===ctl){syncAbort=null;busy=false}}
  }
  function exportLatestSyncConflict(side){
   const s=session;if(!current(s)||!['local','cloud'].includes(side))return fail('locked');const r=read(s);if(!r.ok||!r.data.syncConflictArchives?.length)return fail('backup_hold');
   try{const id=r.data.syncConflictArchives.at(-1).id,rawArchive=storage.getItem(conflictArchiveKey(s,id,side)),data=parsed(rawArchive);if(!validPayload(data)||side==='local'&&!validState(data,s)||side==='cloud'&&!integer(data.revision)||!current(s)||read(s).raw!==r.raw)return fail('backup_hold');
    return{ok:true,data:{format:'kgeu-student-service',formatVersion:1,exportedAt:new Date(now()).toISOString(),serviceData:clone(data.serviceData),personalData:clone(data.personalData)}}
   }catch{return fail('backup_hold')}
  }
  const reconcileViews=new WeakMap();
  function reconcileLocal(s){
   if(!current(s)||typeof links?.reconcile!=='function')return fail('link_unavailable');
   try{
    const f=linkFence(s),restore=restoreFence(s),reminder=reminderState(s);if(!f.ok||!f.pending||!restore.ok||restore.pending||!reminder.ok||reminder.pending)return fail('link_hold');
    const mark=parsed(f.raw),p=mark.binding;
    if(mark.v!==2||mark.operation!=='redeem'||!archiveId(mark.id)||!obj(p)||!aid(p.accountId)||p.provider!==s.provider||p.providerUserId!==s.providerUserId||!integer(p.bindingVersion)||!integer(mark.revision))return fail('link_hold');
    const prior=storage.getItem(linkBackupKey(s));if(prior===null||prior==='null'||raw(s)!==prior)return fail('link_backup_hold');
    const old=parsed(prior);if(!validState(old,p)||old.dirty||old.pending||old.serverRevision!==mark.revision)return fail('link_backup_hold');
    return{ok:true,f,mark,p,prior,old};
   }catch{return fail('link_hold')}
  }
  const linkArchiveKey=(s,id)=>'uni_link_archive_v2:'+platform+':'+s.providerUserId+':'+id;
  function linkReceiptRequest(s,l){return {expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion,previous:l.p,previousRevision:l.mark.revision,operationId:l.mark.id}}
  const sameLocal=(a,b)=>a.ok&&b.ok&&a.f.raw===b.f.raw&&a.prior===b.prior;
  const remoteFingerprint=r=>JSON.stringify([r.found,r.revision,r.updatedAt,r.found?payload(r):null]);
  const countPayload=v=>({tasks:v.serviceData.tasks.length,deadlines:v.serviceData.deadlines.length,events:v.serviceData.events.length,notes:Object.keys(v.personalData.notes).length});
  async function fetchLinkReconciliation(s,l,signal){
   const receipt=await links.reconcile(s.lease,linkReceiptRequest(s,l),{signal});
   if(!current(s)||signal.aborted||!sameLocal(l,reconcileLocal(s))||!fenceMatch(receipt,s)||receipt.operationId!==l.mark.id||receipt.previousRevision!==l.mark.revision||!integer(receipt.mergedRevision)||!integer(receipt.currentRevision)||receipt.currentRevision<receipt.mergedRevision)return fail('link_receipt_unconfirmed');
   const r=await transport.pull(s.lease,{expectedAccountId:s.accountId,expectedProvider:s.provider,expectedProviderUserId:s.providerUserId,expectedBindingVersion:s.bindingVersion,knownRevision:null},{signal});
   if(!current(s)||signal.aborted||!sameLocal(l,reconcileLocal(s))||!validRemote(r,s)||r.notModified===true||r.revision!==receipt.currentRevision)return fail('link_receipt_unconfirmed');
   return{ok:true,r,receipt,fingerprint:remoteFingerprint(r)};
  }
  async function prepareLinkReconcile(){
   const s=session;if(!current(s)||busy||linkAbort||reminderAbort)return fail('link_unavailable');
   const local=reconcileLocal(s);if(!local.ok)return local;
   const ctl=new AbortController();linkAbort=ctl;busy=true;
   try{const v=await fetchLinkReconciliation(s,local,ctl.signal);if(!v.ok)return v;const ticket={};reconcileViews.set(ticket,{s,local,receipt:v.receipt,fingerprint:v.fingerprint});return{ok:true,ticket,before:countPayload(local.old),after:countPayload(v.r.found?v.r:cleanPayload(now())),revision:v.r.revision}}
   catch{return fail('link_receipt_unconfirmed')}finally{if(linkAbort===ctl){linkAbort=null;busy=false}}
  }
  function cancelLinkReconcile(ticket){if(obj(ticket))reconcileViews.delete(ticket)}
  async function commitLinkReconcile(ticket,{confirmed=false}={}){
   const t=obj(ticket)?reconcileViews.get(ticket):null;if(confirmed!==true||!t||!current(t.s)||busy||linkAbort||reminderAbort)return fail('consent_or_stale');
   reconcileViews.delete(ticket);const s=t.s,l=reconcileLocal(s);if(!sameLocal(t.local,l))return fail('link_backup_hold');
   const ctl=new AbortController();linkAbort=ctl;busy=true;
   try{
    const v=await fetchLinkReconciliation(s,l,ctl.signal);if(!v.ok)return v;
    if(v.fingerprint!==t.fingerprint||v.receipt.mergedRevision!==t.receipt.mergedRevision)return fail('link_preview_changed');
    const next={...initial(s),...(v.r.found?payload(v.r):cleanPayload(now())),serverRevision:v.r.revision,serverBaseline:v.r.found?payload(v.r):null,dirty:false};
    if(!validState(next,s)||!sizeOk(JSON.stringify(next)))return fail('link_hold');
    const archive=linkArchiveKey(s,l.mark.id),existing=storage.getItem(archive);
    if(existing!==null&&existing!==l.prior)return fail('link_backup_hold');
    storage.setItem(archive,l.prior);if(storage.getItem(archive)!==l.prior||!current(s)||!sameLocal(l,reconcileLocal(s)))return fail('link_backup_hold');
    // No push. A fresh scoped remote snapshot replaces only the stable anchor,
    // with an exact historical archive and pending marker preserved until verified.
    const n=JSON.stringify(next),fk=linkFenceKey(s);
    storage.setItem(key(s),n);if(!current(s)||raw(s)!==n||storage.getItem(fk)!==l.f.raw||storage.getItem(archive)!==l.prior)return fail('link_hold');
    storage.setItem(linkBackupKey(s),'null');if(storage.getItem(linkBackupKey(s))!=='null')return fail('link_hold');
    storage.setItem(fk,'null');if(storage.getItem(fk)!=='null'||!current(s)||raw(s)!==n)return fail('link_hold');
    return{ok:true,revision:v.r.revision,archived:true};
   }catch{return fail('link_hold')}finally{if(linkAbort===ctl){linkAbort=null;busy=false}}
  }
  const enrollmentViews=new WeakMap();
  async function prepareEnrollment(){
   if(current(session)||typeof enrollment?.prepare!=='function'||enrollmentAbort)return fail('enrollment_unavailable');
   const started=epoch,ctl=new AbortController();enrollmentAbort=ctl;
   try{const r=await enrollment.prepare({signal:ctl.signal});if(epoch!==started||ctl.signal.aborted||current(session)){enrollment.cancel?.(r?.ticket);return fail('stale')}if(r?.ok!==true)return fail(r?.error||'unverified');if(r.status!=='available')return{ok:true,status:r.status};const ticket={};enrollmentViews.set(ticket,{started,remote:r.ticket});return{ok:true,status:r.status,ticket}}
   catch{return fail('unverified')}finally{if(enrollmentAbort===ctl)enrollmentAbort=null}
  }
  function cancelEnrollment(ticket){const t=obj(ticket)?enrollmentViews.get(ticket):null;if(t){enrollmentViews.delete(ticket);enrollment.cancel?.(t.remote)}}
  async function commitEnrollment(ticket,{confirmed=false}={}){
   const t=obj(ticket)?enrollmentViews.get(ticket):null;
   if(confirmed!==true||!t||t.started!==epoch||current(session)||enrollmentAbort)return fail('consent_or_stale');
   enrollmentViews.delete(ticket);const ctl=new AbortController();enrollmentAbort=ctl;
   try{const r=await enrollment.confirm(t.remote,{confirmed:true,signal:ctl.signal});if(t.started!==epoch||ctl.signal.aborted)return fail('unknown_outcome');return r?.ok===true?{ok:true,status:r.status,reauthRequired:true}:fail(r?.error||'unknown_outcome')}
   catch{return fail('unknown_outcome')}finally{if(enrollmentAbort===ctl)enrollmentAbort=null}
  }
  return {pullInitial,prepareInitialReview,profileProjection,legacyNotes:readLegacyNotes,prepareLegacyNoteCopy,cancelLegacyNoteCopy,commitLegacyNoteCopy,prepareProfilePatch,cancelProfilePatch,commitProfilePatch,isServiceSnapshot:p=>!!checked(p,'service'),prepareSyncConflict,cancelSyncConflict,commitSyncConflict,exportLatestSyncConflict,prepareLinkReconcile,cancelLinkReconcile,commitLinkReconcile,prepareEnrollment,cancelEnrollment,commitEnrollment,linkOperation,exportRestoreFile,prepareRestore,cancelRestore,commitRestore,restoreArchiveCount,exportPreviousRestore,reminderOperation,authenticate,logout:invalidate,status,service:()=>snapshot('service'),personal:()=>snapshot('personal'),mutate,hostel,setNote,getNote,backup,inspectLegacy,importLegacy,sync};
 }
 return {create,scopedKey,CLAIM,threeWay,profileWriterFromLocks};
});

})(ns,document,undefined,undefined,undefined);

// r15/account-v2-transport.js
(function(window,document,module,exports,require){
'use strict';
// V2 protocol binding. This module never discovers native credentials, storage,
// or a network function. A caller must explicitly supply trusted launch
// acquisition, continuity and request adapters. Current real app does not.
(function(root,factory){const api=factory(typeof module!=='undefined'?require('./profile-fence.js'):root.UNIProfileFence,typeof module!=='undefined'?require('./restore-codec.js'):root.UNIRestoreCodec);if(typeof module!=='undefined')module.exports=api;else root.UNIAccountV2Transport=api})(typeof window!=='undefined'?window:null,function(F,C){
 const ORIGIN='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev', ME='/api/account/me/v2', SYNC='/api/sync/v2', LINK_ISSUE='/api/account/link-code/v2', LINK_REDEEM='/api/account/link/v2', ENROLL='/api/account/enrollment/v2', LINK_RECEIPT='/api/account/link-receipt/v2';
 const REMINDER_ORIGIN={tg:'https://kgeu-schedule-bot.2vkv544dmd.workers.dev',vk:'https://kgeu-vk-bot.2vkv544dmd.workers.dev'};
 const REMINDER='/api/reminders', UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 const MAX_RESPONSE=1200000,MAX_REQUEST=1200000,MAX_LAUNCH=16384;
 const HEADER={account:'X-UNI-Expected-Account',provider:'X-UNI-Expected-Provider',user:'X-UNI-Expected-Provider-User',binding:'X-UNI-Expected-Binding'};
 const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v),integer=v=>Number.isSafeInteger(v)&&v>=0;
 const ident=v=>typeof v==='string'&&/^[1-9]\d{0,19}$/.test(v);
 const aid=v=>typeof v==='string'&&/^(tg|vk):[1-9]\d{0,19}$/.test(v);
 const own=(v,k)=>Object.prototype.hasOwnProperty.call(v,k);
 const expectedMatch=(b,r)=>obj(r)&&b.accountId===r.expectedAccountId&&b.provider===r.expectedProvider&&b.providerUserId===r.expectedProviderUserId&&b.bindingVersion===r.expectedBindingVersion;
 const bindingMatch=(b,v)=>obj(v)&&v.protocolVersion===2&&v.accountId===b.accountId&&v.provider===b.provider&&v.providerUserId===b.providerUserId&&integer(v.bindingVersion)&&v.bindingVersion===b.bindingVersion;
 const unavailable=['sync_protocol_upgrade_required','release_maintenance','not_found'];
 const errors=new Set(['auth_required','telegram_auth_unavailable','telegram_init_data_invalid','telegram_init_data_expired','telegram_user_missing','vk_auth_unavailable','vk_auth_invalid','vk_auth_expired','ambiguous_platform_auth','account_binding_changed','account_binding_unavailable','sync_revision_conflict','sync_payload_review_required','invalid_account_binding','invalid_expected_revision','payload_too_large','rate_limited','server_error','database_not_configured','invalid_payload','invalid_json','service_data_missing']);
 function create({platform,launch,request,now=Date.now,timeoutMs=10000,leaseMs=10*60*1000,linkEnabled=false,enrollmentEnabled=false,reconcileEnabled=false,profileEnabled=false,enrollmentStorage=null}={}){
  if(!['tg','vk'].includes(platform)||typeof launch?.acquire!=='function'||typeof launch?.current!=='function'||typeof request!=='function'||!Number.isSafeInteger(timeoutMs)||timeoutMs<100||timeoutMs>30000||!Number.isSafeInteger(leaseMs)||leaseMs<1||leaseMs>60*60*1000)throw Error('v2 transport configuration');
  const provider=platform==='tg'?'telegram':'vk',authHeader=platform==='tg'?'X-Telegram-Init-Data':'X-VK-Launch-Params';
  const leases=new WeakMap();
  function launchCurrent(l){try{return obj(l?.generation)&&typeof l.signedLaunch==='string'&&l.signedLaunch.length>0&&l.signedLaunch.length<=MAX_LAUNCH&&!/[\x00-\x1f\x7f]/.test(l.signedLaunch)&&integer(l.expiresAt)&&l.expiresAt>now()&&launch.current(l.generation)===true}catch{return false}}
  function current(lease){const b=obj(lease)?leases.get(lease):null;return !!b&&b.expiresAt>now()&&launchCurrent(b.launch)}
  function revoke(lease){if(obj(lease))leases.delete(lease)}
  function usable(lease,r){const b=current(lease)?leases.get(lease):null;if(!b||!expectedMatch(b,r))return null;return b}
  const signalCurrent=(signal,fn)=>!signal?.aborted&&fn();
  // One bounded operation: abort network/body read on timeout or caller cancel,
  // plus explicit post-await continuity checks because abort alone is not proof.
  // Never retry or call any other endpoint after an unknown outcome.
  async function call(path,method,signedLaunch,{headers={},body,signal,valid=()=>true,reminder=false,link=false,enroll=false,profile=false}={}){
   if(reminder){if(!['GET','POST','DELETE'].includes(method)||!(path===REMINDER&&method!=='DELETE'||method==='DELETE'&&path.startsWith(REMINDER+'?id=')&&UUID.test(path.slice((REMINDER+'?id=').length))))throw Error('reminder endpoint')}
   else if(enroll){if(!enrollmentEnabled||path!==ENROLL||!['GET','POST'].includes(method))throw Error('enrollment endpoint')}
   else if(link){if(!linkEnabled||method!=='POST'||![LINK_ISSUE,LINK_REDEEM,...(reconcileEnabled?[LINK_RECEIPT]:[])].includes(path))throw Error('link endpoint')}
   else if(profile){if(profileEnabled!==true||!F||typeof C?.strictJson!=='function'||path!==SYNC||!['GET','POST'].includes(method))throw Error('profile endpoint')}
   else if(path!==ME&&path!==SYNC&&!/^\/api\/sync\/v2\?knownRevision=[1-9]\d{0,15}$/.test(path))throw Error('v2 endpoint');
   if(!signalCurrent(signal,valid))throw Error('stale');
   const ctl=new AbortController();let rejectAbort;
   const stopped=new Promise((_,reject)=>{rejectAbort=reject});
   const cancel=()=>{ctl.abort();rejectAbort(Error('request_aborted'))};
   const timer=setTimeout(cancel,timeoutMs);
   if(signal)signal.addEventListener('abort',cancel,{once:true});
   const url=(reminder?REMINDER_ORIGIN[platform]:ORIGIN)+path;
   try{
    if(!signalCurrent(signal,valid))throw Error('stale');
    const init={method,headers:{Accept:'application/json',[authHeader]:signedLaunch,...headers},credentials:'omit',mode:'cors',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctl.signal};
    if(body!==undefined){init.headers['Content-Type']='application/json';init.body=JSON.stringify(body);if(new TextEncoder().encode(init.body).length>MAX_REQUEST)throw Error('payload_too_large')}
    const operation=(async()=>{
     const r=await request(url,init);
     if(ctl.signal.aborted||!signalCurrent(signal,valid))throw Error('stale');
     if(!r||!integer(r.status)||r.status<100||r.status>599||typeof r.ok!=='boolean'||r.ok!==(r.status>=200&&r.status<300)||r.redirected===true)throw Error('response_invalid');
     // Native fetch returns the actual URL; synthetic Worker Response may not.
     if(typeof r.url==='string'&&r.url&&r.url!==url)throw Error('response_redirected');
     const ctype=r.headers?.get?.('Content-Type')||'';
     if(!/^application\/json(?:\s*;|$)/i.test(ctype))throw Error('response_invalid');
     const length=r.headers?.get?.('Content-Length');
     if(length!==null&&length!==undefined&&(!/^\d+$/.test(length)||Number(length)>MAX_RESPONSE))throw Error('response_too_large');
     let text='';
     if(r.body&&typeof r.body.getReader==='function'){
      const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let bytes=0;
      try{while(true){const {done,value}=await reader.read();if(ctl.signal.aborted||!signalCurrent(signal,valid))throw Error('stale');if(done)break;if(!(value instanceof Uint8Array))throw Error('response_invalid');bytes+=value.byteLength;if(bytes>MAX_RESPONSE)throw Error('response_too_large');text+=decoder.decode(value,{stream:true})}text+=decoder.decode()}
      catch(e){try{await reader.cancel()}catch{}throw e}finally{try{reader.releaseLock()}catch{}}
     }else{
      // Test adapters may supply only text(), still enforce encoded byte bound.
      text=await r.text();if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_RESPONSE)throw Error('response_too_large')
     }
     if(ctl.signal.aborted||!signalCurrent(signal,valid))throw Error('stale');
     let data;try{data=profile?C.strictJson(text):JSON.parse(text)}catch{throw Error('response_invalid')}
     if(!obj(data)||data.ok!==r.ok)throw Error('response_invalid');
     if(r.ok){if(r.status!==(reminder&&method==='POST'?201:200))return {ok:false,error:'remote_invalid'};return data}
     if(typeof data.error!=='string')throw Error('response_invalid');
     if(reminder){const expected={invalid_init_data:401,vk_auth_invalid:401,vk_auth_required:401,start_bot_first:409,invalid_reminder:400,invalid_date:400,reminder_time_out_of_range:400,reminder_limit_reached:429,reminder_storage_conflict:409,invalid_reminder_id:400,reminder_not_found:404,invalid_json:400,payload_too_large:413,release_maintenance:503,reminder_identity_unavailable:503};return{ok:false,error:expected[data.error]===r.status?data.error:'remote_invalid'}}
     if(enroll){const known={invalid_account_binding:400,enrollment_consent_required:400,account_enrollment_requires_review:409,account_binding_changed:409,rate_limited:429,release_maintenance:503,not_found:404,auth_required:401,telegram_init_data_invalid:401,telegram_init_data_expired:401,vk_auth_invalid:401,vk_auth_expired:401,ambiguous_platform_auth:400,invalid_json:400,payload_too_large:413};return{ok:false,error:known[data.error]===r.status?data.error:'unknown_outcome',definite:known[data.error]===r.status&&data.error!=='account_binding_changed'}}
     if(link){const definite={invalid_account_binding:400,invalid_expected_revision:400,link_code_invalid:400,link_code_expired_or_invalid:400,link_requires_other_platform:409,provider_already_linked:409,group_identity_link_requires_review:409,link_merge_review_required:409,link_receipt_unconfirmed:409,sync_revision_conflict:409,rate_limited:429,link_rate_limited:429,invalid_json:400,payload_too_large:413,release_maintenance:503,not_found:404,auth_required:401,telegram_init_data_invalid:401,telegram_init_data_expired:401,vk_auth_invalid:401,vk_auth_expired:401,ambiguous_platform_auth:400};return {ok:false,error:definite[data.error]===r.status?data.error:'unknown_outcome',definite:definite[data.error]===r.status}}
     if(profile){
      // Only exact documented rejection status/body shapes are definite. A
      // profile_uncertain_hold, malformed/unknown response or binding change
      // must never clear a staged local write marker.
      const definite={profile_patch_invalid:400,profile_review_required:409,profile_group_unverified:409,profile_group_review_required:409,invalid_json:400,payload_too_large:413,invalid_account_binding:400,invalid_expected_revision:400,rate_limited:429,not_found:404,release_maintenance:503};
      if(data.error==='sync_revision_conflict'&&r.status===409)return data;
      if(definite[data.error]===r.status&&Object.keys(data).length===2)return{ok:false,error:data.error,definite:true};
      return{ok:false,error:'unknown_outcome'};
     }
     if(unavailable.includes(data.error)&&([404,409,503].includes(r.status)))return{ok:false,error:'protocol_unavailable'};
     if(!errors.has(data.error))return{ok:false,error:'remote_invalid'};
     if(['sync_revision_conflict','sync_payload_review_required'].includes(data.error)&&r.status!==409)return{ok:false,error:'remote_invalid'};
     return data;
    })();
    return await Promise.race([operation,stopped]);
   }finally{clearTimeout(timer);if(signal)signal.removeEventListener('abort',cancel)}
  }
  async function acquire(signal){
   if(signal?.aborted)throw Error('stale');
   const ctl=new AbortController();let rejectAbort;
   const stopped=new Promise((_,reject)=>{rejectAbort=reject});
   const cancel=()=>{ctl.abort();rejectAbort(Error('request_aborted'))};
   const timer=setTimeout(cancel,timeoutMs);
   if(signal)signal.addEventListener('abort',cancel,{once:true});
   try{
    const operation=Promise.resolve().then(()=>{if(ctl.signal.aborted||signal?.aborted)throw Error('stale');return launch.acquire({signal:ctl.signal})});
    return await Promise.race([operation,stopped]);
   }finally{clearTimeout(timer);if(signal)signal.removeEventListener('abort',cancel)}
  }
  function validMe(v){
   if(!obj(v)||v.ok!==true||v.protocolVersion!==2||v.provider!==provider||!aid(v.accountId)||!ident(v.providerUserId)||!integer(v.bindingVersion)||typeof v.found!=='boolean'||!integer(v.revision)||(v.found?v.revision<=0||!integer(v.updatedAt):v.revision!==0||v.updatedAt!==null)||own(v,'serviceData')||own(v,'personalData')||own(v,'profileData'))return false;
   if(!Array.isArray(v.linkedProviders)||v.linkedProviders.length<1||v.linkedProviders.length>2||!v.linkedProviders.includes(provider)||new Set(v.linkedProviders).size!==v.linkedProviders.length||v.linkedProviders.some(p=>!['telegram','vk'].includes(p)))return false;
   const prefix=platform+':';
   if(v.accountId.startsWith(prefix))return v.accountId===prefix+v.providerUserId;
   return v.linkedProviders.includes('telegram')&&v.linkedProviders.includes('vk');
  }
  const authority={
   async verify({signal}={}){
    // No launch credential from caller args, URL, storage or unsafe identity.
    try{
     if(signal?.aborted)return {ok:false,error:'stale'};
     const acquired=await acquire(signal);
     if(!signalCurrent(signal,()=>launchCurrent(acquired)))return{ok:false,error:'unverified'};
     // Copy values into closure; generation is the injected provider's opaque token.
     const l={generation:acquired.generation,signedLaunch:acquired.signedLaunch,expiresAt:acquired.expiresAt};
     const r=await call(ME,'GET',l.signedLaunch,{signal,valid:()=>launchCurrent(l)});
     if(!validMe(r)||!signalCurrent(signal,()=>launchCurrent(l)))return {ok:false,error:r?.error||'unverified'};
     const expiresAt=Math.min(l.expiresAt,now()+leaseMs),lease={};
     if(!integer(expiresAt)||expiresAt<=now())return{ok:false,error:'unverified'};
     const b={accountId:r.accountId,provider:r.provider,providerUserId:r.providerUserId,bindingVersion:r.bindingVersion,expiresAt,launch:l};
     leases.set(lease,b);
     return{ok:true,protocolVersion:2,accountId:b.accountId,provider:b.provider,providerUserId:b.providerUserId,bindingVersion:b.bindingVersion,linkedProviders:r.linkedProviders.slice(),revision:r.revision,found:r.found,expiresAt,lease};
    }catch{return{ok:false,error:'unverified'}}
   },
   current,revoke,
   proveBackupOwnership(lease,metadata){
    if(!current(lease)||typeof launch.proveBackupOwnership!=='function'||!obj(metadata)||typeof metadata.sha256!=='string'||!/^[a-f0-9]{64}$/.test(metadata.sha256)||!integer(metadata.bytes)||metadata.bytes>4*1024*1024)return false;
    const b=leases.get(lease);try{return launch.proveBackupOwnership(b.launch.generation,{sha256:metadata.sha256,bytes:metadata.bytes,format:metadata.format,ownerBinding:metadata.ownerBinding,verifiedBinding:{accountId:b.accountId,provider:b.provider,providerUserId:b.providerUserId,bindingVersion:b.bindingVersion}})===true&&current(lease)}catch{return false}
   },
   proveLegacyOwnership(lease){if(!current(lease)||typeof launch.proveLegacyOwnership!=='function')return false;const b=leases.get(lease);try{return launch.proveLegacyOwnership(b.launch.generation,{accountId:b.accountId,provider:b.provider,providerUserId:b.providerUserId,bindingVersion:b.bindingVersion})===true&&current(lease)}catch{return false}}
  };
  const errorOf=(b,v)=>['sync_revision_conflict','sync_payload_review_required'].includes(v?.error)&&!bindingMatch(b,v)?{ok:false,error:'remote_invalid'}:v;
  const transport={
   accountFence:true,protocolVersion:2,
   async pull(lease,r,{signal}={}){
    const b=usable(lease,r);if(!b)return{ok:false,error:'account_binding_changed'};
    const known=r.knownRevision;if(known!==null&&known!==undefined&&(!integer(known)||known===0))return{ok:false,error:'invalid_expected_revision'};
    const path=SYNC+(known?'?knownRevision='+known:'');
    const v=await call(path,'GET',b.launch.signedLaunch,{headers:{[HEADER.account]:b.accountId,[HEADER.provider]:b.provider,[HEADER.user]:b.providerUserId,[HEADER.binding]:String(b.bindingVersion)},signal,valid:()=>current(lease)});
    if(!current(lease)||signal?.aborted)return{ok:false,error:'account_binding_changed'};
    if(v.ok!==true)return errorOf(b,v);
    if(!bindingMatch(b,v)||typeof v.found!=='boolean'||!integer(v.revision)||(v.found?v.revision<=0||!integer(v.updatedAt):v.revision!==0||v.updatedAt!==null))return{ok:false,error:'remote_invalid'};
    if(v.notModified===true&&(!v.found||known!==v.revision||own(v,'serviceData')||own(v,'personalData')||own(v,'profileData')))return{ok:false,error:'remote_invalid'};
    if(v.notModified!==true&&v.found&&(!obj(v.serviceData)||!obj(v.personalData)||!obj(v.profileData)||!integer(v.schemaVersion)))return{ok:false,error:'remote_invalid'};
    if(!v.found&&(own(v,'serviceData')||own(v,'personalData')||own(v,'profileData')))return{ok:false,error:'remote_invalid'};
    return v;
   },
   async push(lease,r,{signal}={}){
    const b=usable(lease,r);if(!b)return{ok:false,error:'account_binding_changed'};
    if(!integer(r.expectedRevision)||r.expectedRevision>=Number.MAX_SAFE_INTEGER||r.schemaVersion!==4||!obj(r.serviceData)||!obj(r.personalData)||own(r,'profileData'))return{ok:false,error:'invalid_payload'};
    // Fixed body projection; no URL parameters, identity from untrusted input,
    // arbitrary additional payload fields, device ID, or implicit profile write.
    const body={expectedAccountId:b.accountId,expectedProvider:b.provider,expectedProviderUserId:b.providerUserId,expectedBindingVersion:b.bindingVersion,expectedRevision:r.expectedRevision,schemaVersion:4,serviceData:r.serviceData,personalData:r.personalData};
    const v=await call(SYNC,'POST',b.launch.signedLaunch,{body,signal,valid:()=>current(lease)});
    if(!current(lease)||signal?.aborted)return{ok:false,error:'account_binding_changed'};
    if(v.ok!==true)return errorOf(b,v);
    if(!bindingMatch(b,v)||v.status!=='uploaded'||v.revision!==r.expectedRevision+1||!integer(v.updatedAt))return{ok:false,error:'remote_invalid'};
    return v;
   }
  };
  // Opt-in profile transport; the authenticated full snapshot is a one-use
  // lease-bound receipt. A caller cannot invent a tag or reuse a receipt.
  const profileReceipts=new WeakMap();
  const profileKeys=['expectedAccountId','expectedProvider','expectedProviderUserId','expectedBindingVersion'];
  const profiles=profileEnabled===true&&F&&typeof C?.strictJson==='function'?{
   accountFence:true,protocolVersion:2,
   async pull(lease,r,{signal}={}){
    const b=usable(lease,r);if(!b)return{ok:false,error:'account_binding_changed'};
    if(Object.keys(r).length!==4||Object.keys(r).some(k=>!profileKeys.includes(k)))return{ok:false,error:'invalid_payload'};
    try{const v=await call(SYNC,'GET',b.launch.signedLaunch,{headers:{[HEADER.account]:b.accountId,[HEADER.provider]:b.provider,[HEADER.user]:b.providerUserId,[HEADER.binding]:String(b.bindingVersion)},signal,valid:()=>current(lease),profile:true});
     if(!current(lease)||signal?.aborted)return{ok:false,error:'account_binding_changed'};if(v.ok!==true)return v;
     if(!bindingMatch(b,v)||v.found!==true||v.notModified===true||!integer(v.revision)||v.revision<=0||v.revision>=Number.MAX_SAFE_INTEGER||!integer(v.updatedAt)||!integer(v.schemaVersion)||typeof v.snapshotTag!=='string'||!/^[a-f0-9]{64}$/.test(v.snapshotTag)||!obj(v.serviceData)||!obj(v.personalData)||!F.validProfile(v.profileData))return{ok:false,error:'profile_snapshot_unavailable'};
     const fullKeys=['ok','protocolVersion','accountId','provider','providerUserId','bindingVersion','found','revision','updatedAt','serviceData','personalData','profileData','schemaVersion','snapshotTag'];
     if(Object.keys(v).length!==fullKeys.length||Object.keys(v).some(k=>!fullKeys.includes(k)))return{ok:false,error:'profile_snapshot_unavailable'};
     const saved=JSON.parse(JSON.stringify(v));profileReceipts.set(v,{lease,prior:saved});return v;
    }catch{return{ok:false,error:'unknown_outcome'}}
   },
   async push(lease,r,{snapshot,signal}={}){
    const b=usable(lease,r),entry=obj(snapshot)?profileReceipts.get(snapshot):null,d=F.dto(r);
    if(!b||!entry||entry.lease!==lease||!d||d.expectedRevision!==entry.prior.revision||d.expectedSnapshotTag!==entry.prior.snapshotTag)return{ok:false,error:'profile_snapshot_unavailable',definite:true};
    const body={expectedAccountId:b.accountId,expectedProvider:b.provider,expectedProviderUserId:b.providerUserId,expectedBindingVersion:b.bindingVersion,expectedRevision:d.expectedRevision,expectedSnapshotTag:d.expectedSnapshotTag,profilePatch:d.profilePatch};
    if(new TextEncoder().encode(JSON.stringify(body)).length>4096)return{ok:false,error:'payload_too_large',definite:true};
    profileReceipts.delete(snapshot); // now single-use even after cancellation/timeout
    try{const v=await call(SYNC,'POST',b.launch.signedLaunch,{body,signal,valid:()=>current(lease),profile:true});
     if(!current(lease)||signal?.aborted)return{ok:false,error:'unknown_outcome'};
     if(v.ok!==true){
      if(v.error==='sync_revision_conflict'&&bindingMatch(b,v)&&Object.keys(v).length===7&&Object.keys(v).every(k=>['ok','error','protocolVersion','accountId','provider','providerUserId','bindingVersion'].includes(k)))return{...v,definite:true};
      return v.definite===true?v:{ok:false,error:'unknown_outcome'}
     }
     const keys=['ok','status','protocolVersion','accountId','provider','providerUserId','bindingVersion','revision','updatedAt','snapshotTag','profileData'];
     if(Object.keys(v).length!==keys.length||Object.keys(v).some(k=>!keys.includes(k)))return{ok:false,error:'unknown_outcome'};
     const ack=F.ack({session:b,prior:entry.prior,body,response:v,current:()=>current(lease)&&!signal?.aborted});
     return ack.ok?v:{ok:false,error:'unknown_outcome'};
    }catch{return{ok:false,error:'unknown_outcome'}}
   }
  }:null;
  // Legacy reminders belong to the verified provider identity, NOT the linked
  // canonical UNI account. Never merge them or use a client-supplied recipient.
  // Shipping is gated: VK legacy GET resolves identity through mutating ME v1;
  // a live read-only identity resolver and durable server operation receipt are
  // still required. Test adapters can exercise the exact bot protocol offline.
  function reminderFields(v,checkTime=true){
   if(!obj(v)||typeof v.title!=='string'||!v.title.trim()||v.title.length>120||typeof v.note!=='string'||v.note.length>500||typeof v.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.date)||typeof v.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time))return null;
   const d=new Date(v.date+'T00:00:00Z'),fireAt=Date.parse(v.date+'T'+v.time+':00+03:00');
   if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v.date||!Number.isFinite(fireAt)||checkTime&&(fireAt<=now()||fireAt>now()+366*86400000))return null;
   return{title:v.title.trim(),note:v.note.trim(),date:v.date,time:v.time};
  }
  function reminderRecord(b,v){
   const f=reminderFields(v,false),owner=platform==='tg'?'telegramId':'vkId',other=platform==='tg'?'vkId':'telegramId';
   if(!f||typeof v.id!=='string'||!UUID.test(v.id)||!['string','number'].includes(typeof v[owner])||String(v[owner])!==b.providerUserId||own(v,other)||v.fireAt!==Date.parse(f.date+'T'+f.time+':00+03:00')||!integer(v.createdAt))return null;
   return{id:v.id,...f,fireAt:v.fireAt,createdAt:v.createdAt};
  }
  const reminders={
   async execute(lease,r,{signal}={}){
    const b=usable(lease,r);if(!b)return{ok:false,error:'account_binding_changed'};
    let method,path=REMINDER,body;
    if(r.operation==='list')method='GET';
    else if(r.operation==='create'){method='POST';body=reminderFields(r.fields);if(!body)return{ok:false,error:'invalid_reminder',definite:true}}
    else if(r.operation==='delete'&&typeof r.id==='string'&&UUID.test(r.id)){method='DELETE';path+='?id='+r.id}
    else return{ok:false,error:'invalid_reminder',definite:true};
    try{
     const v=await call(path,method,b.launch.signedLaunch,{body,signal,valid:()=>current(lease),reminder:true});
     if(!current(lease)||signal?.aborted)return{ok:false,error:'account_binding_changed'};
     if(v.ok!==true)return{...v,definite:['invalid_init_data','vk_auth_invalid','vk_auth_required','start_bot_first','invalid_reminder','invalid_date','reminder_time_out_of_range','reminder_limit_reached','invalid_reminder_id','reminder_not_found','invalid_json','payload_too_large','release_maintenance','reminder_identity_unavailable'].includes(v.error)};
     if(method==='GET'){
      if(!Array.isArray(v.reminders)||v.reminders.length>50)return{ok:false,error:'remote_invalid'};
      const rows=v.reminders.map(x=>reminderRecord(b,x));if(rows.some(x=>!x)||new Set(rows.map(x=>x.id)).size!==rows.length)return{ok:false,error:'remote_invalid'};
      return{ok:true,reminders:rows.sort((a,b)=>a.fireAt-b.fireAt)};
     }
     if(method==='POST'){
      const row=reminderRecord(b,v.reminder);if(!row||Object.keys(body).some(k=>row[k]!==body[k]))return{ok:false,error:'remote_invalid'};
      return{ok:true,reminder:row};
     }
     return v.deleted===true?{ok:true,deleted:true}:{ok:false,error:'remote_invalid'};
    }catch{return{ok:false,error:'unknown_outcome'}}
   }
  };
  const links=linkEnabled===true?{async execute(lease,r,{signal}={}){
    const b=usable(lease,r);if(!b)return{ok:false,error:'account_binding_changed',definite:true};
    if(!['issue','redeem'].includes(r.operation)||!integer(r.expectedRevision))return{ok:false,error:'invalid_payload',definite:true};
    const code=typeof r.code==='string'?r.code.trim().toUpperCase():'';
    if(r.operation==='redeem'&&!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(code))return{ok:false,error:'link_code_invalid',definite:true};
    if(r.operation==='redeem'&&reconcileEnabled&&(typeof r.operationId!=='string'||!/^[A-Za-z0-9._-]{1,160}$/.test(r.operationId)))return{ok:false,error:'invalid_payload',definite:true};
    const body={expectedAccountId:b.accountId,expectedProvider:b.provider,expectedProviderUserId:b.providerUserId,expectedBindingVersion:b.bindingVersion,expectedRevision:r.expectedRevision,...(r.operation==='redeem'?{code,...(reconcileEnabled?{operationId:r.operationId}:{})}:{})};
    try{const v=await call(r.operation==='issue'?LINK_ISSUE:LINK_REDEEM,'POST',b.launch.signedLaunch,{body,signal,valid:()=>current(lease),link:true});if(!current(lease)||signal?.aborted)return{ok:false,error:'unknown_outcome'};if(v.ok!==true)return v;
      if(r.operation==='issue'){
       const keys=['ok','protocolVersion','accountId','provider','providerUserId','bindingVersion','code','expiresAt'];
       if(!bindingMatch(b,v)||Object.keys(v).some(k=>!keys.includes(k))||typeof v.code!=='string'||!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(v.code)||!integer(v.expiresAt)||v.expiresAt<=now()||v.expiresAt>now()+11*60000)return{ok:false,error:'unknown_outcome'};
       return{ok:true,code:v.code,expiresAt:v.expiresAt};
      }
      return Object.keys(v).length===3&&v.linked===true&&v.reauthRequired===true?{ok:true,reauthRequired:true}:{ok:false,error:'unknown_outcome'};
    }catch{return{ok:false,error:'unknown_outcome'}}
  },...(reconcileEnabled?{async reconcile(lease,r,{signal}={}){
    const b=usable(lease,r);if(!b)return{ok:false,error:'account_binding_changed'};
    const p=r.previous;if(!obj(p)||!aid(p.accountId)||p.provider!==b.provider||p.providerUserId!==b.providerUserId||!integer(p.bindingVersion)||!integer(r.previousRevision)||typeof r.operationId!=='string'||!/^[A-Za-z0-9._-]{1,160}$/.test(r.operationId))return{ok:false,error:'invalid_payload'};
    const body={expectedAccountId:p.accountId,expectedProvider:p.provider,expectedProviderUserId:p.providerUserId,expectedBindingVersion:p.bindingVersion,expectedRevision:r.previousRevision,operationId:r.operationId};
    try{const v=await call(LINK_RECEIPT,'POST',b.launch.signedLaunch,{body,signal,valid:()=>current(lease),link:true});if(!current(lease)||signal?.aborted)return{ok:false,error:'stale'};if(v.ok!==true)return v;
      const keys=['ok','protocolVersion','accountId','provider','providerUserId','bindingVersion','operationId','previousRevision','mergedRevision','currentRevision','committedAt'];
      if(Object.keys(v).length!==keys.length||Object.keys(v).some(k=>!keys.includes(k))||!bindingMatch(b,v)||v.operationId!==r.operationId||v.previousRevision!==r.previousRevision||!integer(v.mergedRevision)||v.mergedRevision<r.previousRevision||!integer(v.currentRevision)||v.currentRevision<v.mergedRevision||!integer(v.committedAt))return{ok:false,error:'remote_invalid'};
      return v;
    }catch{return{ok:false,error:'unknown_outcome'}}
  }}:{})}:null;
  // Signed enrollment preflight is deliberately independent of an account
  // lease. Opaque one-use ticket freezes the provider/user from the server,
  // not native unsafe fields, UI input, storage, or a request URL.
  const enrollmentTickets=new WeakMap();let enrollmentGeneration=0;
  // Native admission journal, scoped solely by the server-verified provider identity.
  // It stores no proof or credentials. An attempted POST is never retried from
  // an available/unknown preflight, including after reload. Existing account can
  // be checked via explicit ordinary reauthentication instead.
  const enrollmentKey=(p,u)=>'uni_enrollment_attempt_v1:'+p+':'+u;
  const journalEnabled=enrollmentStorage!==null;
  const enrollmentRaw=(p,u)=>journalEnabled?enrollmentStorage.getItem(enrollmentKey(p,u)):null;
  const enrollment=enrollmentEnabled===true?{
   async prepare({signal}={}){
    const generation=++enrollmentGeneration;
    try{const a=await acquire(signal);if(generation!==enrollmentGeneration||!signalCurrent(signal,()=>launchCurrent(a)))return{ok:false,error:'unverified'};
     const l={generation:a.generation,signedLaunch:a.signedLaunch,expiresAt:a.expiresAt},valid=()=>generation===enrollmentGeneration&&launchCurrent(l);
     const r=await call(ENROLL,'GET',l.signedLaunch,{signal,valid,enroll:true});
     if(!signalCurrent(signal,valid)||r.ok!==true)return{ok:false,error:r?.error||'unverified'};
     if(Object.keys(r).length!==5||r.protocolVersion!==2||r.provider!==provider||!ident(r.providerUserId)||!['available','existing','review_required'].includes(r.status))return{ok:false,error:'unverified'};
     if(r.status!=='available')return{ok:true,status:r.status};
     if(journalEnabled&&enrollmentRaw(r.provider,r.providerUserId)!==null)return{ok:true,status:'pending_review'};
     if(!signalCurrent(signal,valid))return{ok:false,error:'stale'};
     const ticket={};enrollmentTickets.set(ticket,{l,generation,provider:r.provider,userId:r.providerUserId,expiresAt:Math.min(l.expiresAt,now()+120000)});
     return{ok:true,status:'available',ticket};
    }catch{return{ok:false,error:'unverified'}}
   },
   cancel(ticket){if(obj(ticket))enrollmentTickets.delete(ticket)},
   async confirm(ticket,{confirmed=false,signal}={}){
    if(confirmed!==true)return{ok:false,error:'consent'};
    const t=obj(ticket)?enrollmentTickets.get(ticket):null;const valid=()=>!!t&&t.generation===enrollmentGeneration&&now()<t.expiresAt&&launchCurrent(t.l);
    if(!signalCurrent(signal,valid))return{ok:false,error:'stale'};
    enrollmentTickets.delete(ticket);
    try{
     if(journalEnabled){const key=enrollmentKey(t.provider,t.userId);if(enrollmentRaw(t.provider,t.userId)!==null)return{ok:false,error:'enrollment_pending_hold'};if(!signalCurrent(signal,valid))return{ok:false,error:'stale'};
      const marker=JSON.stringify({v:1,state:'attempted',at:now()});enrollmentStorage.setItem(key,marker);if(enrollmentRaw(t.provider,t.userId)!==marker||!signalCurrent(signal,valid))return{ok:false,error:'enrollment_pending_hold'};
     }
     const r=await call(ENROLL,'POST',t.l.signedLaunch,{body:{expectedProvider:t.provider,expectedProviderUserId:t.userId,confirmed:true},signal,valid,enroll:true});
     if(!signalCurrent(signal,valid))return{ok:false,error:'unknown_outcome'};
     if(r.ok!==true)return r;
     if(Object.keys(r).length!==3||!['enrolled','already_enrolled'].includes(r.status)||r.reauthRequired!==true)return{ok:false,error:'unknown_outcome'};
     return{ok:true,status:r.status,reauthRequired:true};
    }catch{return{ok:false,error:'unknown_outcome'}}
   }
  }:null;
  return {authority,transport,reminders,links,enrollment,profiles};
 }
 return {create,ORIGIN,ME,SYNC,LINK_ISSUE,LINK_REDEEM,ENROLL,LINK_RECEIPT};
});

})(ns,document,undefined,undefined,undefined);

// r15/account-bootstrap.js
(function(window,document,module,exports,require){
'use strict';
// Isolated composition prototype, NOT loaded by R12 or live entries. No ambient fetch/storage/native credentials.
(function(root,factory){
 const api=factory(typeof module!=='undefined'?require('./account-contract.js'):root.UNIAccountContract,typeof module!=='undefined'?require('./account-v2-transport.js'):root.UNIAccountV2Transport);
 if(typeof module!=='undefined')module.exports=api;else root.UNIAccountBootstrap=api;
})(typeof window!=='undefined'?window:null,function(A,V){
 const VERIFIED_NATIVE_BUILD=false; // Separate audited activation required.
 const fail=reason=>({ok:false,reason});
 function create(options={}){
  const mode=options.mode??'locked';
  if(mode==='locked')return Object.freeze({adapter:null,unlock:async()=>fail('locked'),lock:()=>{},check:()=>false,dispose:()=>{}});
  const real=VERIFIED_NATIVE_BUILD&&mode==='verified-native'&&typeof window!=='undefined'&&window.UNINativeReleaseEntry?.isCapability(options.admission);if(mode!=='isolated-test'&&!real)throw Error('bootstrap_configuration');
  const {platform,storage,launch,request,onChange=()=>{},now=Date.now,id,capabilities={},profileWriter=null,verifyProfileSelection=null}=options;
  if(!['tg','vk'].includes(platform)||typeof launch?.acquire!=='function'||typeof launch?.current!=='function'||typeof request!=='function'||!storage||typeof storage.getItem!=='function'||typeof storage.setItem!=='function')throw Error('bootstrap_configuration');
  let epoch=0,permitted=false,disposed=false,activeGeneration=null,contract=null;
  const tokens=new WeakMap();
  const allow=()=>permitted&&!disposed;
  const wrapped={
   async acquire({signal}={}){
    const e=epoch;if(!allow()||signal?.aborted)throw Error('locked');
    const v=await launch.acquire({signal});
    if(!allow()||e!==epoch||signal?.aborted||!v||!v.generation||typeof v.generation!=='object'||launch.current(v.generation)!==true)throw Error('stale');
    const t={};tokens.set(t,{e,original:v.generation});activeGeneration=t;
    return {generation:t,signedLaunch:v.signedLaunch,expiresAt:v.expiresAt};
   },
   current(t){const x=t&&tokens.get(t);return !!x&&allow()&&t===activeGeneration&&x.e===epoch&&launch.current(x.original)===true;},
   proveLegacyOwnership(t,b){const x=t&&tokens.get(t);return wrapped.current(t)&&typeof launch.proveLegacyOwnership==='function'&&launch.proveLegacyOwnership(x.original,b)===true&&wrapped.current(t)},
   proveBackupOwnership(t,b){const x=t&&tokens.get(t);return wrapped.current(t)&&typeof launch.proveBackupOwnership==='function'&&launch.proveBackupOwnership(x.original,b)===true&&wrapped.current(t)}
  };
  const t=V.create({platform,launch:wrapped,request,now,linkEnabled:capabilities.link===true,enrollmentEnabled:capabilities.enrollment===true,reconcileEnabled:capabilities.link===true&&capabilities.reconcile===true,profileEnabled:capabilities.profile===true,enrollmentStorage:capabilities.enrollment===true?storage:null});
  const emit=()=>{try{onChange()}catch{}};
  const args={platform,storage,authority:t.authority,transport:t.transport,now,onChange:emit};if(typeof id==='function')args.id=id;
  if(capabilities.reminders===true)args.reminders=t.reminders;
  if(capabilities.link===true)args.links=t.links;
  if(capabilities.enrollment===true)args.enrollment=t.enrollment;
  if(capabilities.profile===true){args.profiles=t.profiles;args.profileEnabled=true;args.profileWriter=profileWriter;args.verifyProfileSelection=verifyProfileSelection;}
  contract=A.create(args);
  function lock(){epoch++;permitted=false;activeGeneration=null;contract.logout();}
  async function unlock(){if(disposed)return fail('disposed');lock();permitted=true;const e=epoch;const r=await contract.authenticate();if(e!==epoch||disposed||!permitted)return fail('stale');return r;}
  function check(){if(!allow())return false; if(activeGeneration&&!wrapped.current(activeGeneration)){lock();return false;}return contract.status().authenticated===true;}
  function dispose(){if(disposed)return;disposed=true;lock()}
  let enrolling=false;
  async function prepareEnrollment(){if(disposed||capabilities.enrollment!==true||enrolling||check())return fail('enrollment_unavailable');lock();permitted=true;const e=epoch;enrolling=true;try{const r=await contract.prepareEnrollment();if(e!==epoch||disposed||!permitted)return fail('stale');return r}finally{enrolling=false}}
  function cancelEnrollment(ticket){contract.cancelEnrollment(ticket);lock()}
  async function commitEnrollment(ticket,choice){if(disposed||capabilities.enrollment!==true||enrolling||check()||choice?.confirmed!==true)return fail('consent_or_stale');const e=epoch;enrolling=true;try{const r=await contract.commitEnrollment(ticket,choice);if(e!==epoch||disposed)return fail('unknown_outcome');return r}finally{enrolling=false;if(e===epoch)lock()}}
  const adapter=Object.freeze({...contract,authenticate:unlock,logout:lock,prepareEnrollment,cancelEnrollment,commitEnrollment});
  return Object.freeze({adapter,unlock,lock,check,dispose});
 }
 return {create};
});

})(ns,document,undefined,undefined,undefined);

// r15/renderer.js
(function(window,document,module,exports,require){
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

})(ns,document,undefined,undefined,undefined);

// r15/personal-routes.js
(function(window,document,module,exports,require){
'use strict';
(function(root,factory){const api=factory(typeof module!=='undefined'?require('./attachment-codec.js'):root.UNIAttachment);if(typeof module!=='undefined')module.exports=api;else root.UNIPersonalRoutes=api})(typeof window!=='undefined'?window:null,function(A){
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+'T00:00:00Z'))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
function shift(d,n){const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
function personalItems(d){
 const out=[];for(const [k,list] of [['task',d.tasks],['deadline',d.deadlines],['event',d.events]])for(const x of list){const date=k==='task'?x.dueDate:x.date;if(!iso(date)||k!=='event'&&x.done)continue;out.push({type:k,date,title:x.title,meta:k==='task'?'Задача':k==='deadline'?'Дедлайн':'Мероприятие · '+Number(x.points||0)+' б.'})}return out.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
}
const upcoming=(d,today)=>personalItems(d).filter(x=>x.date>=today&&x.date<=shift(today,7));
function points(d){const sum=a=>a.reduce((n,x)=>n+(Number.isFinite(Number(x.points))?Math.max(0,Number(x.points)):0),0),admin=sum(d.hostel.work),social=sum(d.hostel.social),total=admin+social,goal=Number(d.hostel.totalGoal);return{admin,social,total,goal:Number.isFinite(goal)?Math.max(0,goal):null}}
const btn=(a,t,extra='')=>'<button type="button" class="service-btn" data-p-action="'+a+'" '+extra+'>'+t+'</button>';
const hero=(title,desc)=>'<section class="service-hero"><h1 class="service-title">'+title+'</h1><p class="service-sub">'+desc+'</p><div class="service-actions">'+btn('home','‹ Мой сервис')+'</div></section>';
const card=(title,body)=>'<section class="service-card"><h2>'+title+'</h2>'+body+'</section>';
const number=(id,l,v)=>'<label>'+l+'<input id="'+id+'" type="number" min="0" max="1000000" step="1" value="'+esc(v??'')+'"></label>';
const recordList=(d)=>[['work',d.hostel.work],['social',d.hostel.social]].flatMap(([k,a])=>a.map(x=>({...x,k}))).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).map(x=>'<div class="personal-item personal-reminder-item"><div class="service-row-main"><div class="service-row-title">'+esc(x.title)+'</div><div class="service-row-meta">'+esc([x.date,x.k==='work'?x.minutes+' мин':'ССО',x.points+' б.',x.note,x.fileName?x.fileName+' (содержимое не показано)':''].filter(Boolean).join(' · '))+'</div></div><button type="button" class="service-btn danger" data-p-hdelete="'+x.k+'" data-id="'+esc(x.id)+'" '+(x.k==='social'&&x.note==='Добавлено из раздела мероприятий'?'disabled title="Связано с событием; удаление пока недоступно"':'')+'>Удалить</button></div>').join('')||'<p class="service-empty">Записей нет.</p>';
function hostel(d,panel,today,attachmentEnabled=false){
 const h=d.hostel,v=points(d),nav='<div class="hostel-navigation-header"><div class="service-actions hostel-home-action">'+btn('home','‹ Мой сервис')+'</div><nav class="hostel-module-nav" aria-label="Разделы общежития">'+[['overview','Обзор','Обзор'],['admin','ЖБС','ЖБС — административные баллы'],['social','ССО','ССО — социальные баллы'],['history','История / отчёт','История / отчёт']].map(([k,l,hint])=>btn('hostel-'+k,l,'aria-pressed="'+(k===panel)+'" aria-label="'+hint+'"')).join('')+'</nav></div>';let content;
 const numField=(id,label,value,placeholder='')=>'<div><label for="'+id+'">'+label+'</label><input id="'+id+'" type="number" min="0" max="1000000" step="1" value="'+esc(value??'')+'" placeholder="'+esc(placeholder)+'"></div>';
 const dateField=id=>'<div><label for="'+id+'">Дата</label><input id="'+id+'" type="date" value="'+esc(today)+'"></div>';
 const primary=(a,l)=>'<button type="button" class="service-btn primary" data-p-action="'+a+'">'+l+'</button>';
 const sec=(title,body)=>'<section class="service-card"><h3>'+title+'</h3>'+body+'</section>';
 if(panel==='overview'){
  const progress=v.goal===null?null:v.goal===0?(v.total?100:0):Math.max(0,Math.min(100,v.total/v.goal*100));
  content='<section class="service-hero"><div class="service-kicker">Общежитие</div><h1 class="service-title">Учёт баллов</h1><div class="service-sub">Цели можно изменить под правила твоего года.</div><div class="service-form-row service-form personal-goal-fields">'+numField('p-social-goal','Цель ССО',h.socialGoal)+numField('p-admin-goal','Цель ЖБС',h.adminGoal)+'</div><div class="service-actions">'+primary('hostel-goals','Сохранить цели')+'</div></section>'+sec('Прогресс','<div class="hostel-summary">'+[[v.total,'всего / '+(v.goal===null?'неизвестно':v.goal)],[v.admin,'ЖБС'],[v.social,'ССО'],[v.goal===null?'Неизвестно':Math.max(0,v.goal-v.total),'осталось']].map(([n,k])=>'<div class="hostel-box"><strong>'+esc(n)+'</strong><span>'+k+'</span></div>').join('')+'</div>'+(progress===null?'<p class="mini-note">Цель не подтверждена</p>':'<div class="service-progress" role="progressbar" aria-label="Доля цели" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(progress)+'"><span style="width:'+progress.toFixed(2)+'%"></span></div>'));
 }else if(panel==='admin')content=sec('ЖБС — административные баллы','<p>10 минут = 1 балл. Вводи фактически отработанные минуты. Проверь требования своего года.</p><div class="service-form"><div class="service-form-row personal-date-fields">'+dateField('p-work-date')+numField('p-work-minutes','Минуты','','20')+'</div><div><label for="p-work-title">Что делал</label><input id="p-work-title" maxlength="500" placeholder="ЖБС / дежурство / работа"></div>'+primary('hostel-add-work','Добавить работу')+'</div>');
 else if(panel==='social')content=sec('ССО — социальные баллы','<p>Фиксируй мероприятие, дату, количество баллов и подтверждение участия. '+(attachmentEnabled?'Тестовый режим: JPG/PNG сжимаются локально, PDF и Word сохраняют только название. Файл не отправляется.':'Содержимое вложений пока не подключено; доступно только название файла.')+'</p><div class="service-form"><div class="service-form-row personal-date-fields">'+dateField('p-social-date')+numField('p-social-points','Баллы','','10')+'</div><div><label for="p-social-title">Мероприятие</label><input id="p-social-title" maxlength="500" placeholder="Название мероприятия"></div><div><label for="p-social-note">Комментарий</label><textarea id="p-social-note" maxlength="4000" placeholder="Организатор, роль, что подтверждает участие…"></textarea></div>'+(attachmentEnabled?'<div><label for="p-social-file">Подтверждение</label><input id="p-social-file" class="service-file" type="file" accept="image/png,image/jpeg,.pdf,.doc,.docx"><p id="p-social-file-status" role="status" class="mini-note">Файл пока не выбран.</p><button type="button" class="service-btn" data-p-action="attachment-clear">Убрать вложение</button></div>':'<div><label for="p-social-filename">Название подтверждения</label><input id="p-social-filename" maxlength="250" placeholder="Например, справка.pdf"></div>')+primary('hostel-add-social','Добавить мероприятие')+'</div>');
 else content=sec('История начислений','<p>Записи ЖБС и ССО отсортированы по дате. Категории сохранены отдельно.</p><div class="personal-separated-list">'+recordList(d)+'</div><div class="service-actions">'+primary('hostel-report','Сформировать Word-отчёт')+'</div><div class="report-note">Фото включаются только после локальной проверки; другие документы перечисляются по названию. Проверь требования общежития.</div>');
 return '<div class="service-page service-hostel-module">'+nav+content+'</div>';
}
function rows(items){return items.map(x=>'<div class="service-reminder-row"><div class="service-row-main"><div class="service-row-title">'+esc(x.title)+'</div><div class="service-row-meta">'+esc(x.meta+' · '+x.date)+'</div></div></div>').join('')||'<p class="service-calendar-empty">Нет личных записей в выбранном периоде.</p>'}
function reminderDefault(now=Date.now()){const d=new Date(now+3600000),parts=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d),v=k=>parts.find(p=>p.type===k).value;return{title:'',note:'',date:v('year')+'-'+v('month')+'-'+v('day'),time:v('hour')+':'+v('minute')}}
function reminders(d,today,view=null){
 const channel=view?.platform==='vk'?'VK':'Telegram',draft=view?.draft||{},dim=(!view||view.state!=='ready'||view.pending)?'disabled':'';
 const overview='<section class="service-hero"><div class="service-kicker">Мой сервис</div><h1 class="service-title">Напоминания</h1><div class="service-sub">'+(view?'Личные напоминания через '+channel+'-бота. '+(view.mode==='isolated-test'||view.fixture?'Изолированный тест: доставка не выполняется.':'Время по Москве; фактическая доставка зависит от бота.'):'Серверные напоминания бота пока не подключены. Настоящие сообщения не отправляются.')+'</div><div class="service-actions">'+btn('home','‹ Мой сервис')+btn('calendar','Календарь')+'</div></section>';
 const form='<div class="service-form"><label for="p-reminder-title">Что нужно напомнить?</label><input id="p-reminder-title" maxlength="120" placeholder="Например, сдать курсовую" value="'+esc(draft.title||'')+'" '+dim+'><label for="p-reminder-date">Дата события</label><input id="p-reminder-date" type="date" min="'+today+'" value="'+esc(draft.date||today)+'" '+dim+'><label for="p-reminder-time">Время (МСК)</label><input id="p-reminder-time" type="time" value="'+esc(draft.time||'')+'" '+dim+'><label for="p-reminder-note">Дополнительный текст (необязательно)</label><textarea id="p-reminder-note" maxlength="500" placeholder="Детали напоминания" '+dim+'>'+esc(draft.note||'')+'</textarea><div class="service-actions"><button type="button" class="service-btn primary" data-p-action="reminder-create" '+dim+'>Создать напоминание</button></div></div>';
 const status=view?'<p role="status">'+esc(view.message||(view.pending?'Результат предыдущей операции неизвестен. Повторная отправка заблокирована.':view.state==='loading'?'Загрузка…':'Обновите список.'))+'</p>':'';
 const list=view?.state==='ready'?(view.rows.map(x=>'<div class="personal-item personal-reminder-item"><div class="service-row-main"><div class="service-row-title">'+esc(x.title)+'</div><div class="service-row-meta">'+esc(x.date+' · '+x.time+' МСК')+'</div>'+(x.note?'<div class="service-row-meta">'+esc(x.note)+'</div>':'')+'</div><button type="button" class="service-btn" data-p-reminder-delete="'+esc(x.id)+'" '+dim+'>Удалить</button></div>').join('')||'<div class="service-calendar-empty">Активных напоминаний нет.</div>'):'<div class="service-calendar-empty">Список пока не подтверждён.</div>';
 const items=upcoming(d,today),agenda=items.map(x=>{const delta=Math.round((Date.parse(x.date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);return '<div class="personal-item personal-reminder-item"><div class="service-row-main"><div class="service-row-title">'+esc(x.title)+'</div><div class="service-row-meta">'+esc(x.meta+' · '+x.date.split('-').reverse().join('.'))+'</div></div><span class="service-status '+(delta===0?'today':'upcoming')+'">'+(delta===0?'Сегодня':delta===1?'Завтра':'Через '+delta+' дн.')+'</span></div>'}).join('')||'<div class="service-calendar-empty">На ближайшие 7 дней ничего нет.</div>';
 const head=(title,c)=>'<div class="service-section-title"><h2>'+title+'</h2>'+(c===null?'':'<span class="service-pill">'+c+'</span>')+'</div>';
 return '<div class="service-page">'+overview+'<section class="service-card">'+head('Новое напоминание',null)+'<p>Укажи событие и время по Москве.</p>'+form+'</section><section class="personal-reminder-section">'+head('Мои напоминания',view?.state==='ready'?view.rows.length:null)+status+(view?btn('reminder-refresh','Обновить список',view.state==='loading'||view.state==='writing'?'disabled':''):'')+'<div class="personal-separated-list">'+list+'</div></section><section>'+head('Ближайшие 7 дней',items.length)+'<div class="personal-separated-list">'+agenda+'</div></section></div>';
}
function calendar(d,month,selected,getLessons){const first=month+'-01',base=shift(first,-((new Date(first+'T12:00:00Z').getUTCDay()+6)%7)),items=personalItems(d),cells=Array.from({length:42},(_,i)=>shift(base,i)),ls=typeof getLessons==='function'?getLessons(selected):[],agenda=ls.map(x=>({title:x.subject,date:selected,meta:[x.start,x.end,x.room].filter(Boolean).join(' · ')})).concat(items.filter(x=>x.date===selected));
 return '<div class="service-page">'+hero('Календарь','Загруженные записи и личные дела')+card('Месяц '+esc(month),'<div class="service-actions">'+btn('calendar-prev','‹')+btn('calendar-next','›')+'</div><div class="service-calendar-grid">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(x=>'<span>'+x+'</span>').join('')+cells.map(x=>'<button type="button" class="service-calendar-day '+(x===selected?'selected':'')+'" data-p-date="'+x+'" aria-label="'+x+'"><span>'+Number(x.slice(8))+'</span><small>'+items.filter(i=>i.date===x).length+'</small></button>').join('')+'</div>')+card(esc(selected),rows(agenda)+'<p class="mini-note">Полнота расписания не подтверждена.</p>')+'</div>'}
function legacyNoteArchive(result){
 if(!result)return '';
 if(result.ok!==true||!Array.isArray(result.entries)||!result.entries.every(x=>x?.unassigned===true&&typeof x.key==='string'&&typeof x.text==='string'))return result.reason==='legacy_note_review'?card('Заметки из прежней версии — без группы','<p class="service-data-note">Не удалось безопасно показать заметки. Они не изменены; требуется проверка.</p>'):'';
 if(!result.entries.length)return '';
 return card('Заметки из прежней версии — без группы','<p class="service-data-note">Группа не подтверждена. Эти заметки доступны только для просмотра и не привязаны к текущей группе.</p><div class="personal-separated-list">'+result.entries.map(x=>'<article class="personal-item"><div class="service-row-main" style="min-width:0;overflow-wrap:anywhere"><h3 class="service-row-title" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.key)+'</h3><div class="service-row-meta" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.text)+'</div></div></article>').join('')+'</div>');
}
function data(d,p,restore=null,legacy=null){
 let content='<p class="service-data-note">Экспорт сохраняет задачи, дедлайны, мероприятия, баллы общежития, настройки напоминаний и заметки. Файл остаётся на устройстве.</p><div class="service-actions"><button type="button" class="service-btn primary" data-p-action="export-data">Экспортировать JSON</button><button type="button" class="service-btn" disabled>Восстановить из JSON</button></div><p class="service-data-note">Импорт и синхронизация пока недоступны до безопасной привязки аккаунта.</p>';
 if(restore?.enabled===true){
  const busy=restore.state==='reading'||restore.state==='exporting',disabled=busy?'disabled':'';
  content='<p class="service-data-note">Экспорт сохраняет задачи, дедлайны, мероприятия, баллы общежития, настройки напоминаний и заметки. Файл остаётся у тебя и никуда автоматически не отправляется.</p><div class="service-actions"><button type="button" class="service-btn primary" data-p-action="export-data" '+disabled+'>Экспортировать JSON</button>'+btn('restore-select','Восстановить из JSON',disabled+' aria-label="Выбрать файл JSON для восстановления"')+(restore.archiveCount>0?btn('restore-export-previous','Копия до восстановления',disabled):'')+'</div><input id="p-restore-file" type="file" accept=".json,application/json" hidden><p class="service-data-note">Перед восстановлением текущие данные сохраняются в отдельную резервную копию. Принадлежность файла должна быть подтверждена.</p><p role="status">'+esc(restore.message||'JSON до 4 МБ. Только тестовые данные.')+'</p>';
  const v=restore.preview;if(restore.state==='preview'&&v){
   const labels=[['tasks','Задачи'],['deadlines','Дедлайны'],['events','Мероприятия'],['work','ЖБС'],['social','ССО'],['notes','Заметки']];
   const count=(o,k)=>Number.isSafeInteger(o?.[k])&&o[k]>=0?String(o[k]):'—';
   content+='<div class="service-card restore-preview"><h2>Проверьте восстановление</h2><p>Источник подтверждён для этой учётной записи'+(v.exportedAt?' · '+esc(v.exportedAt):'')+'.</p><div class="service-list">'+labels.map(([k,label])=>'<div class="service-row"><div class="service-row-main"><div class="service-row-title">'+label+'</div><div class="service-row-meta">Сейчас: '+count(v.current,k)+' → После: '+count(v.incoming,k)+'</div></div></div>').join('')+'</div><p>'+(v.includesNotes?'Заметки будут заменены.':'Заметки останутся без изменений.')+' '+(v.dirty?'Есть изменения, не отправленные в облако. ':'')+'До замены будет сохранена отдельная копия. Облачная версия и отправки не изменяются.</p><label><input id="p-restore-confirm" type="checkbox"> Понимаю, что выбранная копия заменит текущие локальные записи.</label><div class="service-actions">'+btn('restore-cancel','Отмена')+btn('restore-commit','Восстановить','disabled')+'</div></div>';
  }
 }
 const counts=[inflect(d.tasks.length,['задача','задачи','задач']),inflect(d.deadlines.length,['дедлайн','дедлайна','дедлайнов']),inflect(d.events.length,['мероприятие','мероприятия','мероприятий']),inflect(Object.keys(p.notes).length,['заметка','заметки','заметок'])];const saved=Number.isFinite(d.updatedAt)&&d.updatedAt>0&&Number.isFinite(new Date(d.updatedAt).getTime())?new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Moscow'}).format(new Date(d.updatedAt))+' МСК':'неизвестно';const bytes=new TextEncoder().encode(JSON.stringify(d)).length;
 const heading='<section class="service-hero"><div class="service-kicker">Мой сервис</div><h1 class="service-title">Данные и резервная копия</h1><div class="service-sub">Данные сервиса сохраняются на устройстве. Для отдельной копии используй экспорт JSON. Облачная синхронизация пока не активирована.</div><div class="service-actions">'+btn('home','‹ Мой сервис')+btn('study','Учёба')+'</div></section>';
 const current='<section class="service-card uni-data-state-card"><div class="service-section-title"><h2>Текущее состояние</h2><span class="service-pill">v'+esc(d.schemaVersion??'—')+'</span></div><div class="uni-data-counts" aria-label="Количество записей">'+counts.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div><p class="service-data-note">Последнее сохранение: '+esc(saved)+' · размер данных: '+Math.ceil(bytes/1024)+' КБ.</p></section>';
 const compatibility=card('Совместимость','<p class="service-data-note">Проверяем схему и принадлежность резервной копии перед заменой. Несовместимый или неподтверждённый файл не изменяет текущие данные.</p>');
 return '<div class="service-page">'+heading+current+card('Резервная копия',content)+compatibility+legacyNoteArchive(legacy)+'</div>'
}
// Explicit isolated capability context. Other modes fail closed. Legacy boolean
// input exists only to preserve old fixture/test callers, never live HTML.
const verifiedContexts=new WeakSet();
function capabilityContext(v,legacy={}){
 const legacyMode=v===true||v===undefined&&Object.values(legacy).some(x=>x===true);
 const real=v?.mode==='verified-native'&&(verifiedContexts.has(v)||typeof window!=='undefined'&&window.UNINativeReleaseEntry?.isCapability(v));
 const isolated=legacyMode||v?.mode==='isolated-test',service=(isolated||real)&&(legacyMode||v.service===true),on=k=>service&&(v===true||legacyMode?legacy[k]===true||v===true:v[k]===true);
 const out=Object.freeze({mode:real?'verified-native':isolated?'isolated-test':'locked',requireBaseline:(isolated||real)&&!legacyMode,service,sync:on('sync'),restore:on('restore'),attachments:on('attachments'),reminders:on('reminders'),link:on('link'),enrollment:on('enrollment'),profile:on('profile')});if(real)verifiedContexts.add(out);return out;
}
function profileInfo({platform,group,status,fixture=false,capabilities,profile=null,message='',profileBusy=false,canSaveGroup=false}){
 const cap=capabilityContext(capabilities===undefined?fixture:capabilities),real=cap.mode==='verified-native',verified=cap.service&&status?.authenticated===true&&status?.localOk===true;
 const current=verified&&cap.profile&&status.profileAvailable===true&&profile?.ok===true;let form='';
 if(current){const theme=['auto','light','dark'].includes(profile.settings?.theme)?profile.settings.theme:'',disabled=profileBusy||status.busy||status.uncertain||status.linkHold||status.dirty||!Number.isSafeInteger(status.revision)||status.revision<=0?'disabled':'';
  form=card('Тема профиля','<p class="service-data-note">'+(real?'Настройка сохраняется в профиле. Оформление устройства изменяется отдельно.':'Изолированный тест: меняется только синтетический профиль. Оформление устройства не изменится.')+'</p><div class="service-form"><label for="p-profile-theme">Цветовая тема профиля</label><select id="p-profile-theme" '+disabled+'>'+(theme?'':'<option value="" disabled selected>Не задано</option>')+[['auto','Авто'],['light','Светлая'],['dark','Тёмная']].map(([value,label])=>'<option value="'+value+'"'+(value===theme?' selected':'')+'>'+label+'</option>').join('')+'</select>'+btn('profile-theme-save','Сохранить тему профиля',disabled)+(real&&canSaveGroup?btn('profile-group-save','Сохранить выбранную группу в профиле',disabled):'')+'</div><p role="status">'+esc(message||(status.uncertain?'Результат предыдущего изменения не подтверждён. Повтор заблокирован до проверки.':status.linkHold?'Привязка требует проверки.':disabled?'Сначала подтверди чистую синхронизированную копию.':''))+'</p>');
 }
 return '<div class="service-page"><section class="service-hero"><div class="service-kicker">Мой сервис</div><h1 class="service-title">Профиль</h1><p class="service-sub">Настройки просмотра — не подтверждённая роль и не право на редактирование расписания.</p><div class="service-actions">'+btn('home','‹ Мой сервис')+btn('sync','Синхронизация')+'</div></section>'+card('Текущий режим','<div class="service-data-grid"><div class="service-data-box"><strong>'+esc(platform==='vk'?'VK':'Telegram')+'</strong><span>платформа</span></div><div class="service-data-box"><strong>'+esc(group?.name||'Группа не выбрана')+'</strong><span>группа для просмотра</span></div></div><p class="service-data-note">Официальное открытое расписание. Выбранная группа не подтверждает членство.</p><button type="button" class="service-btn" data-personal-group="1">Выбрать или изменить группу</button>')+card('Аккаунт','<p>'+(verified?(real?'Аккаунт подтверждён.':'Подтверждённый синтетический аккаунт стенда; реальные личные данные недоступны.'):real?'Аккаунт не подтверждён. Личные данные не отображаются.':cap.mode==='isolated-test'?'Тестовый аккаунт не подтверждён. Личные данные не отображаются.':'Личный аккаунт не подтверждён в этой сборке. Имя и другая личная информация не запрашиваются и не сохраняются.')+'</p><p class="service-data-note">'+(cap.link?(real?'Связь аккаунтов требует явного подтверждения и сверки копий.':'Связь аккаунтов доступна только внутри тестового сервера.'):'Связь Telegram и VK пока отключена. Данные устройств не объединяются автоматически.')+'</p>'+btn('sync','Состояние синхронизации')+(real?(verified?btn('native-logout','Выйти из аккаунта'):btn('native-login','Войти в аккаунт')):''))+form+'</div>'
}
function locked(route){const titles={subject:'Карточка предмета',data:'Данные и резервная копия',reminders:'Напоминания',study:'Учёба',calendar:'Календарь',hostel:'Общежитие'};return '<div class="service-page">'+hero(titles[route]||'Мой сервис','Личные данные пока недоступны')+card('Подключение аккаунта','<p>Привязка аккаунта и безопасная синхронизация ещё не подключены. Действия с личными данными недоступны; сведения не показаны и не заменены пустой копией.</p>'+btn('sync','Состояние синхронизации'))+'</div>'}
// Local, decorative outline icons; all state and action names remain readable text.
const syncIcons={
 status:'<path d="M7 17H6a4 4 0 0 1-.7-7.9 6.5 6.5 0 0 1 12.6-1.6A4.8 4.8 0 0 1 19 17h-2"/><path d="M9 14l3-3 3 3M12 11v9"/>',
 link:'<path d="M10 13a4 4 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l2-2"/>',
 key:'<circle cx="8" cy="8" r="4.5"/><path d="m11 11 8 8m-3-3 2-2m-5-1 2-2"/>',
 account:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
 copies:'<rect x="7" y="7" width="13" height="13" rx="2"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/>',
 chevron:'<path d="m9 6 6 6-6 6"/>'
};
const syncIcon=(name)=>'<svg class="uni-sync-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+syncIcons[name]+'</svg>';
const syncTitle=(name,text)=>'<span class="uni-sync-title">'+syncIcon(name)+'<span>'+text+'</span></span>';
function linkCard(status,enabled=false,view=null,real=false){
 const hold=status?.linkHold===true,ready=enabled&&status?.authenticated===true&&status?.localOk===true&&status?.hasLocal===true&&Number.isSafeInteger(status.revision)&&!status.dirty&&!status.uncertain&&!status.busy&&!hold;
 if(!enabled)return card(syncTitle('link','Связать Telegram и VK'),'<p class="service-data-note">Связь аккаунтов доступна только после подтверждения личности обеих сторон. Создание кода пока отключено.</p><button class="service-btn" type="button" disabled>Создать код привязки</button>');
 if(hold){
  let body='<p class="service-data-note" role="status">Привязка требует проверки. Старая копия сохранена; повтор и запись заблокированы до сверки.</p>';
  if(status?.reconcileAvailable){
   if(view?.state==='reconcile_preview'){const amount=(n,forms)=>{if(!Number.isSafeInteger(n)||n<0)return '—';const m=n%100,k=n%10;return n+' '+forms[m>=11&&m<=14?2:k===1?0:k>=2&&k<=4?1:2]};const counts=x=>amount(x?.tasks,['задача','задачи','задач'])+' · '+amount(x?.deadlines,['дедлайн','дедлайна','дедлайнов'])+' · '+amount(x?.events,['событие','события','событий'])+' · '+amount(x?.notes,['заметка','заметки','заметок']);body+='<p><strong>До:</strong> '+counts(view.before)+'</p><p><strong>После:</strong> '+counts(view.after)+'</p><p>Ревизия '+esc(view.revision)+'. Исходная копия будет сохранена отдельно; запись на сервер не выполняется.</p><label><input id="p-reconcile-confirm" type="checkbox"> Принимаю проверенную объединённую копию.</label>'+btn('link-reconcile-confirm','Принять копию','disabled')+btn('link-reconcile-cancel','Отменить')}
   else body+=btn('link-reauth','Повторно проверить вход',status?.busy?'disabled':'')+btn('link-reconcile','Сверить привязку',status?.busy?'disabled':'')+'<p role="status">'+esc(view?.message||'Проверка квитанции и данных выполняется без изменений на сервере.')+'</p>';
  }
  return card(syncTitle('link','Связать Telegram и VK'),body)
 }
 if(view?.state==='receipt')return card(syncTitle('link','Связать Telegram и VK'),'<p role="status">'+(real?'Привязка подтверждена сервером.':'Тестовая привязка подтверждена сервером.')+' Требуется повторная авторизация и проверка старой копии. Автоматического объединения локальных данных нет.</p>'+btn('link-reauth','Проверить вход после привязки'));
 const off=ready&&view?.state!=='running'?'':'disabled',issued=view?.state==='issued'&&typeof view.code==='string'&&/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(view.code)&&Number.isSafeInteger(view.expiresAt)&&view.expiresAt>Date.now();
 const showCode=issued?'<div class="service-data-note"><strong>'+(real?'Код: ':'Тестовый код: ')+esc(view.code)+'</strong><p>Введи его на другой платформе до '+esc(new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',hour:'2-digit',minute:'2-digit'}).format(new Date(view.expiresAt)))+' МСК.</p></div>':'';
 const notice=view?.message||(!ready?'Сначала проверь синхронизацию: привязка требует подтверждённой копии без незавершённых изменений.':view?.state==='issued'&&!issued?'Срок кода истёк. Создай новый.':'');
 const create=card(syncTitle('link','Telegram и VK'),'<p class="service-data-note">Создай код здесь и введи его на другой платформе.</p>'+btn('link-issue','Создать код привязки',off)+showCode+(notice?'<p class="service-data-note" role="status">'+esc(notice)+'</p>':''));
 const redeem='<details class="service-card uni-sync-enter"'+(view?.state==='error'?' open':'')+'><summary>'+syncTitle('key','Ввести код с другой платформы')+syncIcon('chevron')+'</summary><div class="service-form"><label>Код с другой платформы<input id="p-link-code" maxlength="10" inputmode="text" autocomplete="off" autocapitalize="characters" '+off+'></label><label class="uni-sync-consent"><input id="p-link-confirm" type="checkbox" '+off+'> '+(real?'Согласен проверить объединение данных и сохранить старую копию.':'Согласен проверить объединение тестовых данных и сохранить старую копию.')+'</label>'+btn('link-redeem','Подтвердить привязку','disabled')+'</div></details>';
 return create+redeem
}
function enrollmentCard(status,enabled,view,real=false){
 if(!enabled||status?.authenticated)return '';
 let body='<p class="service-data-note">'+(real?'Проверка входа сама не создаёт аккаунт.':'Только изолированный тест. Проверка подписанного входа сама не создаёт аккаунт.')+'</p>';
 if(view?.state==='available'){body+='<p>'+(real?'Вход подтверждён сервером.':'Тестовая личность подтверждена сервером.')+' Можно создать новую пустую учётную запись.</p><label><input id="p-enroll-confirm" type="checkbox"> '+(real?'Подтверждаю создание учётной записи.':'Подтверждаю создание тестовой учётной записи.')+'</label>'+btn('enroll-confirm',real?'Создать аккаунт':'Создать тестовый аккаунт','disabled')+btn('enroll-cancel','Отменить');}
 else if(view?.state==='existing'||view?.state==='receipt'){body+='<p role="status">'+(view.state==='receipt'?(real?'Сервер подтвердил создание аккаунта.':'Сервер подтвердил создание тестового аккаунта.'):(real?'Аккаунт уже существует.':'Тестовый аккаунт уже существует.'))+'</p>'+btn('enroll-login','Проверить вход');}
 else if(view?.state==='pending_review'){body+='<p role="status">Результат предыдущей попытки не подтверждён. Повторное создание заблокировано. Проверьте вход в существующий аккаунт.</p>'+btn('enroll-login','Проверить вход');}
 else if(view?.state==='review_required'){body+='<p role="status">Найдена историческая запись без подтверждённой связи. Создание заблокировано: требуется проверка.</p>';}
 else{body+=btn('enroll-prepare','Проверить первый вход',view?.state==='busy'?'disabled':'')+'<p role="status">'+esc(view?.message||'Аккаунт пока не подтверждён.')+'</p>';}
 return card(syncTitle('account','Первый вход'),body)
}
function conflictCard(status,fixture,view,comparisonRequired=false,real=false){
 if(!fixture||!status?.authenticated||!status?.localOk||status.linkHold||status.uncertain)return '';
 const archive=status.conflictArchiveCount>0?card(syncTitle('copies','Сохранённые копии конфликта'),'<p class="service-data-note">Скачивание последних исходных копий в JSON без изменения данных.</p>'+btn('conflict-export-local','Скачать прежнюю локальную')+btn('conflict-export-cloud','Скачать прежнюю облачную')):'';if(!comparisonRequired||(!status.initialReview&&!status.dirty&&!(status.hasLocal&&status.revision===null)))return archive;
 const off=status.busy||view?.state==='busy'?'disabled':'';
 if(view?.state==='preview'){
  const count=x=>inflect(x.tasks,['задача','задачи','задач'])+' · '+inflect(x.deadlines,['дедлайн','дедлайна','дедлайнов'])+' · '+inflect(x.events,['событие','события','событий'])+' · '+inflect(x.notes,['заметка','заметки','заметок']);
  const choices=[...(view.canMerge?[['merge','Безопасно объединить независимые изменения']]:[]),['local','Оставить локальную копию'],['cloud','Принять облачную копию']].map(([value,label])=>'<label><input type="radio" name="p-conflict-choice" value="'+value+'"> '+label+'</label>').join('');
  return card(syncTitle('copies','Сравнение копий'),'<p>Локальная ревизия '+esc(view.localRevision??'—')+': '+count(view.local)+'</p><p>Облачная ревизия '+esc(view.cloudRevision)+': '+count(view.cloud)+'</p><p class="service-data-note">'+(view.canMerge?'Независимые изменения можно объединить без потери записей.':'Есть конфликтующие изменения или нет исходной базы. Автоматическое объединение заблокировано.')+'</p><div class="service-form">'+choices+'<label><input id="p-conflict-confirm" type="checkbox"> Принимаю выбранную копию. Сохранить обе исходные версии.</label></div>'+btn('conflict-commit','Принять локальное решение','disabled')+btn('conflict-cancel','Отменить')+'<p class="service-data-note">В облако ничего не записывается до отдельной синхронизации.</p>')+archive
 }
 return card(syncTitle('copies','Разные копии данных'),'<p class="service-data-note">Если облачная и локальная версии разошлись, сначала сравните их. Никакая версия не будет перезаписана автоматически.</p>'+btn('conflict-prepare','Сравнить копии',off)+'<p role="status">'+esc(view?.message||(real?'Проверка копий не изменяет данные.':'Проверка доступна только в тестовом режиме.'))+'</p>')+archive
}
function syncStatus(d,status,context=false,message='',linkEnabled=false,linkView=null,enrollmentEnabled=false,enrollmentView=null,conflictView=null){
 const cap=capabilityContext(context),fixture=cap.mode==='isolated-test',real=cap.mode==='verified-native';if(!cap.service)status=null;
 const ok=status?.authenticated===true&&status?.localOk===true,receipt=cap.link&&linkView?.state==='receipt',hold=!!status?.linkHold||receipt;
 const label=hold?'Привязка требует проверки':!ok?'Не подключено':status.uncertain?'Результат не подтверждён':status.dirty?'Есть локальные изменения':status.initialReview?'Нужна сверка локальной копии':status.hasLocal===false?'Копия ещё не получена':'Локально сохранено';
 const disable=!cap.sync||!ok||status.busy||status.uncertain||hold?'disabled':'';
 const conflictRequired=status?.initialReview===true||typeof message==='string'&&message.startsWith('Копии разошлись.')||!!conflictView;
 const info=hold?'Запись и синхронизация заблокированы до сверки привязки.':!ok?'Аккаунт не подтверждён в этой сборке. Личные данные не отображаются.':status.uncertain?'Результат записи не подтверждён. Повтор заблокирован до проверки.':status.initialReview?'Сначала сравните копии. Запись на сервер не выполняется.':real?'Проверка может синхронизировать подтверждённые изменения.':'Проверка может синхронизировать подтверждённые изменения тестовой копии.';
 const outcome=message&&!hold?'<p role="status">'+esc(message)+'</p>':'';
 const statusCard='<section class="service-card"><div class="service-section-title"><h2>'+syncTitle('status','Состояние')+'</h2><span class="service-status">'+label+'</span></div><p class="service-data-note">'+info+'</p>'+btn('sync-preview','Проверить синхронизацию',disable)+(real?(ok?btn('native-logout','Выйти'):btn('native-login','Войти')):'')+outcome+'</section>';
 const heading='<section class="service-hero"><div class="service-kicker">Мой сервис</div><h1 class="service-title">Синхронизация</h1><div class="service-sub">'+(real?'Синхронизация личных данных аккаунта.':fixture?(cap.sync?'Изолированный тест: используется тестовый аккаунт, настоящие данные не отправляются.':'Изолированный тест: синхронизация отключена, настоящие данные не отправляются.'):'Облачная синхронизация и связь аккаунтов пока не активированы.')+'</div><div class="service-actions">'+btn('home','‹ Мой сервис')+'</div></section>';
 return '<div class="service-page uni-sync-page">'+heading+statusCard+enrollmentCard(status,cap.enrollment&&enrollmentEnabled,enrollmentView,real)+linkCard(status,cap.link&&linkEnabled,linkView,real)+(hold?'':conflictCard(status,cap.sync,conflictView,conflictRequired,real))+'</div>'
}
function reportBody(d,group,proofs=null){
 const p=points(d),items=[['ЖБС',d.hostel.work],['ССО',d.hostel.social]].flatMap(([k,a])=>a.map(x=>({k,x}))).sort((a,b)=>String(a.x.date||'9999').localeCompare(String(b.x.date||'9999'))||String(a.x.id||'').localeCompare(String(b.x.id||'')));
 let included=0,omitted=0;
 const attachment=x=>{const name=esc(x.fileName||''),a=proofs instanceof Map?A?.get(proofs.get(x.id)):null;if(a?.kind==='raster'&&typeof a.data==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(a.data)&&a.data.length<=Math.ceil(A.MAX_OUTPUT/3)*4+32&&included<16){included++;return name+'<br><img src="'+esc(a.data)+'" alt="'+name+'" style="max-width:180px;max-height:180px;width:auto;height:auto;object-fit:contain">'}if(x.fileData||x.fileName)omitted++;return name+(x.fileName||x.fileData?' (содержимое не включено)':'')};
 const rows=items.map(({k,x})=>'<tr>'+[x.date,k,x.title,x.minutes??'',x.points,x.note??''].map(v=>'<td>'+esc(v)+'</td>').join('')+'<td>'+(k==='ССО'?attachment(x):'')+'</td></tr>').join('');
 return '<h1>Отчёт по баллам общежития</h1><p>Группа: '+esc(group)+'</p><p>Всего: '+p.total+' / '+esc(p.goal??'—')+' · ЖБС: '+p.admin+' · ССО: '+p.social+'</p><table border="1"><tr><th>Дата</th><th>Тип</th><th>Название</th><th>Минуты</th><th>Баллы</th><th>Комментарий</th><th>Подтверждение</th></tr>'+rows+'</table><p>Локальный отчёт. '+inflect(included,['проверенное фото','проверенных фото','проверенных фото'])+'; '+inflect(omitted,['вложение','вложения','вложений'])+' только по названию или без содержимого. Проверьте требования общежития.</p>';
}
function report(d,group,proofs=null){return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><title>Отчёт по баллам</title><style>body{font-family:Arial,sans-serif;font-size:11pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px;overflow-wrap:anywhere}h1{font-size:18pt}</style></head><body>'+reportBody(d,group,proofs)+'</body></html>'}

// Approved R11 service summary; only confirmed authorized records provided by caller.
function homeLists(d,today){
 const relative=(date,done)=>{if(done)return '<span class="service-status done">Готово</span>';if(!iso(date)||!iso(today))return '<span class="service-status upcoming">Без срока</span>';const diff=Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000),n=Math.abs(diff),form=n%100>=11&&n%100<=14?'дней':n%10===1?'день':n%10>=2&&n%10<=4?'дня':'дней',rel=diff===0?'Сегодня':diff===1?'Завтра':diff>0?'через '+n+' '+form:'просрочено на '+n+' '+form;return '<details class="uni-relative-date"><summary aria-label="'+esc(rel+', срок '+date)+'"><span>'+esc(rel)+'</span></summary><time datetime="'+esc(date)+'">'+esc(date)+'</time></details>'};
 const row=(x,k)=>'<div class="personal-item personal-home-item '+(x.done?'is-done':'')+'">'+(k==='task'?'<button type="button" class="service-btn" data-p-toggle="task" data-id="'+esc(x.id)+'" aria-label="'+esc((x.done?'Отметить невыполненной: ':'Отметить выполненной: ')+x.title)+'" aria-pressed="'+!!x.done+'">'+(x.done?'✓':'○')+'</button>':'')+'<div class="service-row-main"><div class="service-row-title">'+esc(x.title)+'</div>'+(x.subject?'<div class="service-row-meta">'+esc(x.subject)+'</div>':'')+'</div>'+relative(k==='task'?x.dueDate:x.date,x.done)+'</div>';
 const list=(a,k)=>a.filter(x=>k==='task'||!x.done).slice().sort((x,y)=>Number(!!x.done)-Number(!!y.done)||String((k==='task'?x.dueDate:x.date)||'9999').localeCompare(String((k==='task'?y.dueDate:y.date)||'9999'))||String(x.id).localeCompare(String(y.id))).slice(0,4).map(x=>row(x,k)).join('');
 const section=(k,title,all,body,empty)=>'<section class="service-'+k+'s-section"><div class="service-section-title"><h2>'+title+'</h2><button type="button" class="service-btn" data-service-action="study" data-study-target="'+k+'" aria-label="'+all+'">Все</button></div><div class="personal-separated-list">'+(body||'<div class="service-empty">'+empty+'</div>')+'</div></section>';
 return section('deadline','Ближайшие дедлайны','Все дедлайны',list(d.deadlines,'deadline'),'Дедлайнов пока нет.')+section('task','Задачи','Все задачи',list(d.tasks,'task'),'Добавь первую задачу.');
}
// Clean study view built from the approved R11 layout. The controller owns actions.
const inflect=(n,forms)=>n+' '+forms[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
const subjectKey=x=>String(x||'').trim().toLowerCase().replace(/\s+/g,' ');
function studyStatus(r,k,today){if(r.done)return{key:'done',cls:'done',label:'Готово'};const d=k==='task'?r.dueDate:r.date;if(!iso(d))return{key:'active',cls:'upcoming',label:k==='task'?'Без срока':'Без даты'};if(d<today)return{key:'overdue',cls:'overdue',label:'Просрочено'};if(d===today)return{key:'today',cls:'today',label:'Сегодня'};return{key:'active',cls:'upcoming',label:'До '+d.split('-').reverse().join('.')};}
function study(d,ctx){const {today,subjects,filter='all',query='',subject='',noSubject=false,hasNote}=ctx;const q=query.trim().toLowerCase(),sort=(k,a)=>a.slice().sort((x,y)=>Number(!!x.done)-Number(!!y.done)||String((k==='task'?x.dueDate:x.date)||'9999-12-31').localeCompare(String((k==='task'?y.dueDate:y.date)||'9999-12-31'))||Number(y.createdAt||0)-Number(x.createdAt||0));
 const visible=(r,k)=>{const st=studyStatus(r,k,today);return (!noSubject||!subjectKey(r.subject))&&(!subject||subjectKey(r.subject)===subjectKey(subject))&&(!q||[r.title,r.note,r.subject,r.date,r.dueDate].map(v=>String(v||'').toLowerCase()).join(' ').includes(q))&&(filter==='all'||filter==='active'&&!r.done||filter===st.key)};
 const tasks=sort('task',d.tasks).filter(r=>visible(r,'task')),deadlines=sort('deadline',d.deadlines).filter(r=>visible(r,'deadline'));
 const count=(a,k)=>[a.filter(x=>!x.done).length,a.filter(x=>studyStatus(x,k,today).key==='overdue').length];const [at,ot]=count(d.tasks,'task'),[ad,od]=count(d.deadlines,'deadline');
 const rows=(k,a)=>a.map(r=>{const st=studyStatus(r,k,today);return '<div class="personal-item personal-study-item"><button type="button" class="service-btn" data-p-toggle="'+k+'" data-id="'+esc(r.id)+'" aria-label="'+esc((r.done?'Отметить невыполненным: ':'Отметить выполненным: ')+r.title)+'" aria-pressed="'+!!r.done+'">'+(r.done?'✓':'○')+'</button><div class="service-row-main"><div class="service-row-title">'+esc(r.title)+'</div>'+((r.subject||r.note)?'<div class="service-row-meta">'+esc([r.subject,r.note].filter(Boolean).join(' · '))+'</div>':'')+'</div><span class="service-status '+st.cls+'">'+esc(st.label)+'</span><button type="button" class="service-btn danger" data-p-delete="'+k+'" data-id="'+esc(r.id)+'" aria-label="'+esc('Удалить '+r.title)+'">×</button></div>'}).join('')||'<div class="service-empty">'+(k==='task'?(d.tasks.length?'По текущим фильтрам задач не найдено.':'Задач нет.'):(d.deadlines.length?'По текущим фильтрам дедлайнов не найдено.':'Дедлайнов нет.'))+'</div>';
 const svg=(path)=>'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 const subjectsRows=subjects.map(t=>{const tk=subjectKey(t),tc=d.tasks.filter(x=>!x.done&&subjectKey(x.subject)===tk).length,dc=d.deadlines.filter(x=>!x.done&&subjectKey(x.subject)===tk).length;return '<div class="personal-item personal-subject-item"><button type="button" class="service-btn" data-p-subject="'+esc(t)+'" aria-label="Предмет '+esc(t)+'">'+svg('<path d="m9 6 6 6-6 6"></path>')+'</button><div class="service-row-main"><div class="service-row-title">'+esc(t)+'</div><div class="service-row-meta">'+(hasNote(t)?'Есть заметка':'Заметки нет')+' · '+inflect(tc,['задача','задачи','задач'])+' · '+inflect(dc,['дедлайн','дедлайна','дедлайнов'])+'</div></div><button type="button" class="service-btn" data-p-note="'+esc(t)+'" aria-label="Заметка '+esc(t)+'">'+svg('<path d="M5 4h10l4 4v12H5z"></path><path d="M8.5 12h7M8.5 16h5"></path>')+'</button></div>'}).join('')||'<div class="service-empty">Предметы появятся после загрузки расписания.</div>';
 const options='<option value="all"'+(!subject&&!noSubject?' selected':'')+'>Все предметы</option><option value="none"'+(noSubject?' selected':'')+'>Без предмета</option>'+subjects.map(t=>'<option value="subject:'+esc(t)+'"'+(subjectKey(subject)===subjectKey(t)?' selected':'')+'>'+esc(t)+'</option>').join('');
 const quick=(a,l,c='')=>'<button type="button" class="service-btn '+c+'" data-p-action="'+a+'">'+l+'</button>';
 const section=(k,l,body)=>'<section id="p-study-'+k+'" tabindex="-1"><div class="service-section-title"><h2>'+l+'</h2></div><div class="personal-separated-list">'+body+'</div></section>';
 return '<div class="service-page uni-study-page"><section class="service-hero"><h1 class="service-title">Учёба</h1><div class="uni-study-summary" aria-label="Сводка"><span><b>'+inflect(at,['активная задача','активные задачи','активных задач'])+'</b>'+(ot?' · '+ot+' просрочено':'')+'</span><span aria-hidden="true">·</span><span><b>'+inflect(ad,['активный дедлайн','активных дедлайна','активных дедлайнов'])+'</b>'+(od?' · '+od+' просрочено':'')+'</span><span aria-hidden="true">·</span><span>'+inflect(subjects.length,['предмет','предмета','предметов'])+'</span></div><div class="service-actions uni-study-quick">'+quick('task','+ Задача')+quick('deadline','+ Дедлайн')+quick('reminders','Напоминания')+'</div></section><details class="service-study-tools uni-study-filter-details" '+(q||filter!=='all'||subject||noSubject?'open':'')+'><summary>Поиск и фильтры <span>'+inflect(tasks.length+deadlines.length,['запись','записи','записей'])+'</span></summary><div class="uni-study-filter-inner"><input class="service-study-search" id="p-search" type="search" autocomplete="off" aria-label="Поиск по задачам, дедлайнам и предметам" placeholder="Поиск по задачам, дедлайнам, предметам…" value="'+esc(query)+'"><div class="service-filter-row">'+[['all','Все'],['active','Активные'],['today','Сегодня'],['overdue','Просрочено'],['done','Готово']].map(([k,l])=>'<button type="button" class="service-filter-chip '+(filter===k?'active':'')+'" data-p-filter="'+k+'">'+l+'</button>').join('')+'</div><select class="service-study-select" id="p-subject" aria-label="Фильтр по предмету">'+options+'</select></div></details>'+section('task','Задачи',rows('task',tasks))+section('deadline','Дедлайны',rows('deadline',deadlines))+'<section><div class="service-section-title"><h2>Предметы и заметки</h2></div><div class="personal-separated-list">'+subjectsRows+'</div></section></div>';
}
// Subject detail preserves the authorized scoped personal data and uses only
// already-observed schedule rows; an absent observation is not a confirmed empty day.
function subjectDetail(d,{subject,today,note='',getLessons=()=>[],observedLessons=null,groupId}){
 const key=subjectKey(subject);if(!key||!iso(today))return locked('subject');
 const sort=(k,a)=>a.filter(x=>subjectKey(x.subject)===key).slice().sort((x,y)=>Number(!!x.done)-Number(!!y.done)||String((k==='task'?x.dueDate:x.date)||'9999-12-31').localeCompare(String((k==='task'?y.dueDate:y.date)||'9999-12-31')));
 const rows=(k,a)=>a.map(r=>{const st=studyStatus(r,k,today),dt=k==='task'?r.dueDate:r.date;return '<div class="personal-item personal-study-item"><button type="button" class="service-btn" data-p-toggle="'+k+'" data-id="'+esc(r.id)+'" aria-label="'+esc((r.done?'Отметить невыполненным: ':'Отметить выполненным: ')+r.title)+'" aria-pressed="'+!!r.done+'">'+(r.done?'✓':'○')+'</button><div class="service-row-main"><div class="service-row-title">'+esc(r.title)+'</div><div class="service-row-meta">'+esc([iso(dt)&&st.key!=='active'?dt.split('-').reverse().join('.'):'',r.note].filter(Boolean).join(' · '))+'</div></div><span class="service-status '+st.cls+'">'+esc(st.label)+'</span><button type="button" class="service-btn danger" data-p-delete="'+k+'" data-id="'+esc(r.id)+'" aria-label="'+esc('Удалить '+r.title)+'">×</button></div>'}).join('')||'<div class="service-empty">'+(k==='task'?'Задач по предмету нет.':'Дедлайнов по предмету нет.')+'</div>';
 const seen=new Set(),lessons=[],items=Array.isArray(observedLessons)?observedLessons:Array.from({length:35},(_,i)=>{const day=shift(today,i),rows=getLessons(day);return Array.isArray(rows)?rows.filter(r=>r.date===day):[]}).flat();for(const r of items){if(!iso(r.date)||r.date<today||String(r.groupId)!==String(groupId)||subjectKey(r.subject)!==key||typeof r.start!=='string'||typeof r.end!=='string')continue;const identity=[r.date,r.start,r.end,key,r.teacherId||r.teacher].join('|');if(seen.has(identity))continue;seen.add(identity);lessons.push(r)}
 const upcoming=lessons.sort((x,y)=>x.date.localeCompare(y.date)||x.start.localeCompare(y.start)).slice(0,5).map(r=>'<div class="personal-item personal-home-item"><div class="service-row-main"><div class="service-row-title">'+esc(r.date.split('-').reverse().join('.'))+'</div><div class="service-row-meta">'+esc([r.start+'–'+r.end,r.room].filter(Boolean).join(' · '))+'</div></div></div>').join('')||'<div class="service-empty">Ближайшие пары не подтверждены в уже загруженных данных.</div>';
 return '<div class="service-page uni-subject-page"><section class="service-hero"><div class="service-kicker">Предмет</div><h1 class="service-title">'+esc(subject)+'</h1><p class="service-sub">Заметка, задачи, дедлайны и ближайшие пары.</p><div class="service-actions">'+btn('study','‹ Предметы')+'<button type="button" class="service-btn primary" data-p-note="'+esc(subject)+'">'+(note?'Изменить заметку':'Добавить заметку')+'</button>'+btn('task','+ Задача')+btn('deadline','+ Дедлайн')+'</div></section>'+card('Заметка','<div class="service-subject-card" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(note||'Заметки пока нет.')+'</div>')+card('Задачи','<div class="personal-separated-list">'+rows('task',sort('task',d.tasks))+'</div>')+card('Дедлайны','<div class="personal-separated-list">'+rows('deadline',sort('deadline',d.deadlines))+'</div>')+card('Ближайшие пары','<p class="service-data-note">Только записи, уже полученные для выбранной группы; полнота и актуальность не гарантированы.</p><div class="personal-separated-list">'+upcoming+'</div>')+'</div>';
}
return{capabilityContext,subjectDetail,profileInfo,locked,syncStatus,reminderDefault,study,studyStatus,homeLists,personalItems,upcoming,points,hostel,reminders,calendar,data,report,reportBody,shift};
});

})(ns,document,undefined,undefined,undefined);

// r15/personal-ui.js
(function(window,document,module,exports,require){
(function(){'use strict';
const esc=window.UniRc2Renderer.esc;
function presentationMotionKey(route,hostelPanel,calendarMonth,calendarDate,detailSubject,detailGroup){return JSON.stringify([route,...(route==='hostel'?[hostelPanel]:route==='calendar'?[calendarMonth,calendarDate]:route==='subject'?[detailSubject,detailGroup]:[])])}
window.UNIPersonalUI=function({app,adapter,getGroup,getSubjects,getLessons,getObservedLessons=null,today,refresh,onPresentationChange=()=>{},capabilities,getProfileSelection=()=>null,reminderFixture=false,restoreFixture=false,attachmentFixture=false,linkFixture=false,enrollmentFixture=false,platform}){
 const Routes=window.UNIPersonalRoutes,cap=Routes.capabilityContext(capabilities,{sync:restoreFixture,restore:restoreFixture,attachments:attachmentFixture,reminders:reminderFixture,link:linkFixture,enrollment:enrollmentFixture});
 const real=cap.mode==='verified-native',label=(test,actual)=>real?actual:test;
 if(!cap.service)adapter=null;
 const syncEnabled=cap.sync&&typeof adapter?.sync==='function',profileEnabled=cap.profile&&typeof adapter?.prepareProfilePatch==='function'&&typeof adapter?.commitProfilePatch==='function';
 let profileEpoch=0,profileMessage='',profileBusy=false;let hostelPanel='overview',calendarDate=today(),calendarMonth=calendarDate.slice(0,7);
 let reminderEpoch=0,reminderView=null,restoreEpoch=0,restoreView=null,restoreTicket=null;
 const restoreEnabled=cap.restore&&typeof adapter?.prepareRestore==='function'&&typeof adapter?.exportRestoreFile==='function'&&typeof adapter?.commitRestore==='function';
 let admissionEpoch=null;let reportEpoch=0,reportDialog=null,linkEpoch=0,linkView=null,reconcileTicket=null,conflictEpoch=0,conflictView=null,conflictTicket=null,enrollmentEpoch=0,enrollmentView=null,enrollmentTicket=null;const linkEnabled=cap.link&&typeof adapter?.linkOperation==='function',enrollmentEnabled=cap.enrollment&&typeof adapter?.prepareEnrollment==='function';
 function clearConflict(){conflictEpoch++;if(conflictTicket)adapter?.cancelSyncConflict?.(conflictTicket);conflictTicket=null;conflictView=null}
 function clearReconcile(){if(reconcileTicket)adapter?.cancelLinkReconcile?.(reconcileTicket);reconcileTicket=null}
 function clearEnrollment(){enrollmentEpoch++;if(enrollmentTicket)adapter?.cancelEnrollment?.(enrollmentTicket);enrollmentTicket=null;enrollmentView=null}
 let route='home',filter='all',query='',subject='',detailSubject='',detailGroup='',noSubject=false,message='',form=null,syncMessage='',syncEpoch=0,attachmentEpoch=0,attachmentDraft=null,attachmentState='empty';
 const attachmentEnabled=cap.attachments&&!!window.UNIAttachment;const presentationKey=()=>presentationMotionKey(route,hostelPanel,calendarMonth,calendarDate,detailSubject,detailGroup);
 const button=(action,label)=>'<button type="button" class="service-btn" data-p-action="'+action+'">'+label+'</button>';
 const state=(r,k)=>r.done?'Готово':!(k==='task'?r.dueDate:r.date)?'Без срока':(k==='task'?r.dueDate:r.date)<today()?'Просрочено':(k==='task'?r.dueDate:r.date)===today()?'Сегодня':(k==='task'?r.dueDate:r.date);
 function canRecords(){const status=adapter?.status?.();return !!cap.service&&!!adapter&&(cap.requireBaseline!==true||status?.authenticated===true&&status?.localOk===true&&status?.hasLocal===true)}
 function draw(){
  if(enrollmentEnabled){const current=adapter.status?.().admissionEpoch;if(Number.isSafeInteger(current)){if(admissionEpoch!==null&&current!==admissionEpoch)clearEnrollment();admissionEpoch=current}}
  const s=canRecords()?adapter?.service():null,p=canRecords()?adapter?.personal():null;
  if(route==='profile'){app.innerHTML=Routes.profileInfo({platform,group:getGroup(),status:adapter?.status?.(),capabilities:cap,profile:profileEnabled?adapter?.profileProjection?.():null,message:profileMessage,profileBusy,canSaveGroup:real&&!!getProfileSelection()});return}
  if(route==='sync'){app.innerHTML=Routes.syncStatus(s?.ok?s.data:null,adapter?.status?.(),cap,syncMessage,linkEnabled,linkView,enrollmentEnabled,enrollmentView,conflictView);return}
  if(cap.requireBaseline&&adapter?.status?.().authenticated===true&&adapter?.status?.().localOk===true&&!adapter.status().hasLocal){app.innerHTML='<section class="service-card"><h2>'+label('Синтетическая копия ещё не получена','Личная копия ещё не получена')+'</h2><p>Сначала проверьте синхронизацию. Пустые списки не показаны вместо неизвестных данных.</p>'+button('sync','Синхронизация')+(real?button('native-logout','Выйти'):'')+'</section>';return}
  if(real&&(!s?.ok||!p?.ok)&&route!=='home'){app.innerHTML='<section class="service-card"><h2>Личные данные пока недоступны</h2><p>Подтвердите вход и получите личную копию.</p>'+button('native-login','Войти')+button('sync','Синхронизация')+'</section>';return}
  if((!s?.ok||!p?.ok)&&route!=='home'){invalidateAttachment();app.innerHTML=Routes.locked(route);return}
  if(!s?.ok||!p?.ok){app.innerHTML=window.UniRc2Renderer.renderServiceStart({group:getGroup().name||'Группа не выбрана'})+'<p class="uni-source" role="status">Личные данные недоступны: '+(real?'подтвердите вход.':cap.mode==='isolated-test'?'тестовый вход не подтверждён.':'привязка аккаунта и безопасная синхронизация пока не подключены.')+'</p>';app.querySelectorAll('button').forEach(b=>b.disabled=true);if(real)app.insertAdjacentHTML('beforeend',button('native-login','Войти в аккаунт')+button('sync','Синхронизация'));return}
  const d=s.data,group=getGroup(),bySubject=new Map();for(const t of [...getSubjects(),...d.tasks.map(x=>x.subject),...d.deadlines.map(x=>x.subject)])if(typeof t==='string'&&t.trim()){const key=t.trim().toLowerCase().replace(/\s+/g,' ');if(!bySubject.has(key))bySubject.set(key,t.trim())}const subjects=[...bySubject.values()].sort();
  const notice='<p class="uni-source" role="status">'+esc(message||(real?'Личные записи сохраняются в локальной копии. Отправка выполняется отдельно.':syncEnabled?'Изолированный тест: изменения сохраняются только в синтетической копии; настоящие данные не отправляются.':'Изолированный тест личного сервиса. Синхронизация отключена.'))+'</p>';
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
  if(route==='reminders'){app.innerHTML=Routes.reminders(d,today(),reminderView)+notice;return}
  if(route==='calendar'){app.innerHTML=Routes.calendar(d,calendarMonth,calendarDate,getLessons)+notice;return}
  if(route==='data'){
   const status=adapter.status?.(),restore=restoreEnabled?{enabled:true,archiveCount:adapter.restoreArchiveCount(),...(restoreView||{})}:null;
   // Only the contract's current, exact authenticated snapshot may expose archival notes.
   // Never derive legacy notes from the view's mutable p.data or from the public group.
   const legacy=status?.authenticated===true&&status.localOk===true&&status.hasLocal===true&&Number.isSafeInteger(status.revision)&&status.revision>0&&typeof adapter.legacyNotes==='function'?adapter.legacyNotes(p):null;
   app.innerHTML=Routes.data(d,p.data,restore,legacy)+notice;return
  }
  app.innerHTML=Routes.study(d,{today:today(),subjects,filter,query,subject,noSubject,hasNote:t=>!!adapter.getNote(p,group.id,t)})+notice;
 }
 function invalidateReminder(){reminderEpoch++;reminderView=null}
 function invalidateRestore(){restoreEpoch++;if(restoreTicket)adapter?.cancelRestore?.(restoreTicket);restoreTicket=null;restoreView=null}
 function invalidateAttachment(){attachmentEpoch++;if(attachmentDraft?.proof)window.UNIAttachment?.revoke(attachmentDraft.proof);attachmentDraft=null;attachmentState='empty'}
 function attachmentStatus(text,disabled=false){const el=app.querySelector('#p-social-file-status'),btn=app.querySelector('[data-p-action="hostel-add-social"]');if(el)el.textContent=text;if(btn)btn.disabled=disabled}
 async function captureAttachment(file){invalidateAttachment();if(!file){attachmentStatus('Файл пока не выбран.');return}if(!attachmentEnabled||route!=='hostel'||hostelPanel!=='social'||!adapter?.service().ok)return;const epoch=attachmentEpoch,snapshot=adapter.service(),group=getGroup().id;attachmentState='reading';attachmentStatus('Проверяю файл локально…',true);let r;try{r=await window.UNIAttachment.prepare(file)}catch{r={ok:false,reason:'image'}}if(epoch!==attachmentEpoch||route!=='hostel'||hostelPanel!=='social'||getGroup().id!==group){if(r?.proof)window.UNIAttachment.revoke(r.proof);return}if(!r?.ok){attachmentState='error';attachmentStatus('Файл не принят. Выберите JPG или PNG до 5 МБ либо PDF/Word для сохранения названия; можно убрать вложение.',true);return}attachmentDraft={proof:r.proof,snapshot,group};attachmentState='ready';attachmentStatus(r.name+(r.kind==='raster'?' · фото подготовлено локально':' · сохранится только название'));}
 function closeReport(){reportEpoch++;reportDialog?.remove();reportDialog=null}
 function close(){closeReport();form?.remove();form=null;invalidateReminder();invalidateRestore();invalidateAttachment()}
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
   const dialog=document.createElement('dialog');dialog.className='personal-form uni-report-modal';dialog.setAttribute('aria-label','Предпросмотр Word-отчёта');dialog.innerHTML='<section class="service-page"><h2>Предпросмотр Word-отчёта</h2><div class="service-actions"><button type="button" class="service-btn primary" data-report-download>Скачать .doc</button>'+(platform==='tg'?'<button type="button" class="service-btn" disabled>Отправить в Telegram (пока недоступно)</button>':'')+'<button type="button" class="service-btn" data-report-close>Закрыть</button></div><div class="uni-report-preview">'+body+'</div><p role="status" data-report-status></p></section>';
   reportDialog=dialog;document.body.append(dialog);const focus=document.activeElement;dialog.addEventListener('close',()=>{if(reportDialog===dialog){closeReport();refresh();focus?.focus?.()}},{once:true});dialog.querySelector('[data-report-close]').onclick=()=>{closeReport();refresh();focus?.focus?.()};
   dialog.querySelector('[data-report-download]').onclick=()=>{const out=dialog.querySelector('[data-report-status]');if(!valid()){out.textContent='Данные изменились. Откройте отчёт заново.';return}try{const u=URL.createObjectURL(new Blob([content],{type:'application/msword;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='kgeu-otechet-'+today()+'.doc';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);out.textContent='Локальный файл подготовлен.'}catch{out.textContent='Не удалось сформировать файл.'}};
   message='Предпросмотр подготовлен';const notice=app.querySelector('.uni-source[role=status]');if(notice)notice.textContent=message;dialog.showModal();
  }catch{if(valid()){message='Не удалось подготовить отчёт';refresh()}}
  finally{for(const r of proofs.values())A?.revoke(r)}
 }
 function open(kind,t=''){
  if(!canRecords()||!adapter?.service?.().ok||!adapter?.personal?.().ok)return;close();const s=adapter.service(),p=adapter.personal(),g=getGroup(),fromDetail=route==='subject'&&detailGroup===String(g.id),origin=route;if(!s.ok||!p.ok)return;
  form=document.createElement('dialog');form.className='personal-form personal-edit-form';form.setAttribute('aria-labelledby','p-form-title');
  form.innerHTML='<section class="personal-editor"><h2 id="p-form-title">'+esc(kind==='note'?'Заметка · '+t:({task:'Новая задача',deadline:'Новый дедлайн',event:'Новое событие'}[kind]))+'</h2>'+(kind==='note'?'<label>Заметка<textarea id="p-note" maxlength="4000"></textarea></label>':'<label>Название<input id="p-title" maxlength="500" required></label><label>Дата<input id="p-date" type="date" '+(kind==='task'?'':'required')+'></label>'+(kind==='event'?'<label>Баллы<input id="p-points" type="number" min="0" max="1000000" step="1" value="10"></label>':'<label>Предмет<input id="p-field" maxlength="500"></label><label>Комментарий<textarea id="p-note" maxlength="4000"></textarea></label>'))+'<p role="status" id="p-form-msg"></p><div class="service-actions">'+button('cancel','Отмена')+button('save','Сохранить').replace('class="service-btn"','class="service-btn primary"')+'</div></section>';
  document.body.append(form);const q=id=>form.querySelector(id);if(kind==='note')q('#p-note').value=adapter.getNote(p,g.id,t);else{q('#p-date').value=kind==='task'?'':today();if(q('#p-field')){q('#p-field').value=t;if(fromDetail)q('#p-field').readOnly=true}}
  const opened=form;form.addEventListener('close',()=>{if(form===opened)close()},{once:true});form.addEventListener('click',e=>{const b=e.target.closest('[data-p-action]');if(!b)return;if(b.dataset.pAction==='cancel'){close();return}if(b.dataset.pAction!=='save')return;if(getGroup().id!==g.id){q('#p-form-msg').textContent='Группа изменилась. Откройте форму заново.';return}
   const r=kind==='note'?adapter.setNote(p,g.id,t,q('#p-note').value):adapter.mutate(s,kind,{op:'create',title:q('#p-title').value,date:q('#p-date').value,subject:fromDetail?detailSubject:q('#p-field')?.value,note:q('#p-note')?.value,points:Number(q('#p-points')?.value)});
   if(!r.ok){q('#p-form-msg').textContent='Сохранение не подтверждено. Проверьте поля и откройте форму заново.';return}close();message=label('Сохранено в тестовых данных','Сохранено локально');route=fromDetail&&detailGroup===String(getGroup().id)?'subject':kind==='event'?'home':'study';refresh();if(origin!==route)onPresentationChange();
  });form.showModal();
 }
 function navigate(a,studyTarget=''){if(!['study','home','hostel','reminders','calendar','data','sync','profile'].includes(a))return false;if(route!==a){profileEpoch++;profileMessage='';profileBusy=false;closeReport();clearConflict();clearReconcile();clearEnrollment();invalidateReminder();invalidateRestore();invalidateAttachment();syncEpoch++;syncMessage='';linkEpoch++;if(linkView?.state!=='receipt')linkView=null}route=a;if(a==='hostel')hostelPanel='overview';if(a==='reminders'&&cap.reminders&&typeof adapter?.reminderOperation==='function'&&adapter.service().ok){reminderView={platform,mode:cap.mode,state:'idle',rows:[],pending:false,draft:Routes.reminderDefault()};refresh();void runReminder('list');return true}if(a==='study'&&['task','deadline'].includes(studyTarget)){filter='all';query='';subject='';noSubject=false;refresh();const target=app.querySelector('#p-study-'+studyTarget);target?.focus({preventScroll:true});target?.scrollIntoView({block:'start'});return true}refresh();return true}
 function handle(e){const b=e.target.closest('button');if(!b||b.disabled)return false;
  const a=b.dataset.pAction||b.dataset.serviceAction;
  if(navigate(a,b.dataset.studyTarget))return true;
  if(real&&a==='native-login'){void (async()=>{const r=await adapter?.authenticate?.();if(r?.ok)navigate('sync');else{message='Вход не подтверждён.';navigate('sync')}})();return true}
  if(real&&a==='native-logout'){adapter?.logout?.();route='home';close();refresh();return true}
  if(enrollmentEnabled&&route==='sync'&&['enroll-prepare','enroll-confirm','enroll-cancel','enroll-login'].includes(a)){
   if(a==='enroll-cancel'){clearEnrollment();refresh();return true}
   if(a==='enroll-prepare'){clearEnrollment();const epoch=enrollmentEpoch;enrollmentView={state:'busy',message:label('Проверяю подписанный тестовый вход…','Проверяю вход…')};refresh();
    void (async()=>{let r;try{r=await adapter.prepareEnrollment()}catch{r={ok:false}}if(epoch!==enrollmentEpoch||route!=='sync'){adapter.cancelEnrollment?.(r?.ticket);return}if(r?.ok){enrollmentTicket=r.ticket||null;enrollmentView={state:r.status}}else enrollmentView={state:'error',message:'Не удалось подтвердить вход; аккаунт не создан.'};refresh()})();return true}
   if(a==='enroll-confirm'){if(!enrollmentTicket||!app.querySelector('#p-enroll-confirm')?.checked)return true;const ticket=enrollmentTicket,epoch=enrollmentEpoch;enrollmentTicket=null;enrollmentView={state:'busy',message:label('Создаю тестовую запись…','Создаю аккаунт…')};refresh();
    void (async()=>{let r;try{r=await adapter.commitEnrollment(ticket,{confirmed:true})}catch{r={ok:false,reason:'unknown_outcome'}}if(epoch!==enrollmentEpoch||route!=='sync')return;enrollmentView=r?.ok?{state:'receipt'}:{state:'error',message:r?.reason==='unknown_outcome'?'Результат не подтверждён. Сначала проверьте состояние входа; повтор не выполняется автоматически.':'Создание отклонено. Повторно проверьте вход.'};refresh()})();return true}
   if(a==='enroll-login'){clearEnrollment();void (async()=>{const r=await adapter.authenticate();if(r?.ok)navigate('sync');else if(route==='sync'){enrollmentView={state:'error',message:'Вход не подтверждён.'};refresh()}})();return true}
  }
  if(linkEnabled&&route==='sync'&&['link-reauth','link-reconcile','link-reconcile-confirm','link-reconcile-cancel'].includes(a)){
   if(a==='link-reconcile-cancel'){clearReconcile();linkView=null;linkEpoch++;refresh();return true}
   if(a==='link-reauth'){clearReconcile();linkEpoch++;linkView=null;void (async()=>{const r=await adapter.authenticate();if(r?.ok)navigate('sync');else if(route==='sync'){linkView={state:'error',message:'Вход не подтверждён; старая копия остаётся сохранённой.'};refresh()}})();return true}
   if(a==='link-reconcile'){clearReconcile();const epoch=++linkEpoch;linkView={state:'running',message:'Проверяю квитанцию и объединённую ревизию…'};refresh();
    void (async()=>{let r;try{r=await adapter.prepareLinkReconcile()}catch{r={ok:false}}if(epoch!==linkEpoch||route!=='sync'){adapter.cancelLinkReconcile?.(r?.ticket);return}if(r?.ok){reconcileTicket=r.ticket;linkView={state:'reconcile_preview',before:r.before,after:r.after,revision:r.revision}}else linkView={state:'error',message:'Сверка не подтверждена. Исходная копия и блокировка сохранены.'};refresh()})();return true}
   if(a==='link-reconcile-confirm'){if(!reconcileTicket||!app.querySelector('#p-reconcile-confirm')?.checked)return true;const ticket=reconcileTicket,epoch=++linkEpoch;reconcileTicket=null;linkView={state:'running',message:'Перепроверяю подтверждённую копию…'};refresh();void (async()=>{let r;try{r=await adapter.commitLinkReconcile(ticket,{confirmed:true})}catch{r={ok:false}}if(epoch!==linkEpoch||route!=='sync')return;linkView={state:r?.ok?'done':'error',message:r?.ok?label('Объединённая тестовая копия принята, исходная копия сохранена отдельно.','Объединённая копия принята, исходная копия сохранена отдельно.'):'Копия изменилась или сверка не подтверждена. Повторно проверьте данные.'};refresh()})();return true}
  }
 if(a==='sync-preview'){if(!syncEnabled||route!=='sync'||typeof adapter?.sync!=='function'||adapter.status?.().authenticated!==true||adapter.status?.().localOk!==true||adapter.status?.().busy||adapter.status?.().uncertain||adapter.status?.().linkHold)return true;const epoch=++syncEpoch;syncMessage=label('Проверяю тестовую синхронизацию…','Проверяю синхронизацию…');refresh();void (async()=>{let r;try{r=await adapter.sync()}catch{r={ok:false}}if(epoch!==syncEpoch||route!=='sync')return;syncMessage=r?.ok?({downloaded:label('Подтверждённая синтетическая копия получена.','Подтверждённая копия получена.'),uploaded:label('Изменения сохранены в синтетической копии сервера.','Изменения сохранены в облаке.'),newer_local:'Предыдущие изменения синхронизированы; новые остались локально.',unchanged:label('Синтетические копии совпадают.','Копии совпадают.'),empty:'Сервер подтвердил отсутствие сохранённой копии.'}[r.state]||label('Тестовая синхронизация проверена.','Синхронизация проверена.')):r?.reason==='initial_local_review'?'Локальные изменения сохранены. Нужна отдельная сверка; запись не выполнялась.':r?.reason==='conflict'?'Копии разошлись. Сначала сравни их; запись не выполнялась.':'Синхронизация не подтверждена; данные не следует считать отправленными.';refresh()})();return true}
 if(syncEnabled&&route==='sync'&&adapter?.status?.().authenticated===true&&adapter.status().localOk===true&&typeof adapter.prepareSyncConflict==='function'&&typeof adapter.commitSyncConflict==='function'&&['conflict-prepare','conflict-commit','conflict-cancel'].includes(a)){
   if(a==='conflict-cancel'){clearConflict();refresh();return true}
   if(a==='conflict-prepare'){clearConflict();const epoch=conflictEpoch;conflictView={state:'busy',message:'Сравниваю подтверждённые копии…'};refresh();
    void (async()=>{let r;try{r=await adapter.prepareSyncConflict()}catch{r={ok:false}}if(epoch!==conflictEpoch||route!=='sync'){adapter.cancelSyncConflict?.(r?.ticket);return}if(r?.ok){conflictTicket=r.ticket;conflictView={state:'preview',local:r.local,cloud:r.cloud,localRevision:r.localRevision,cloudRevision:r.cloudRevision,canMerge:r.canMerge,conflicts:r.conflicts}}else conflictView={state:'error',message:'Конфликт не подтверждён или данные требуют отдельной проверки. Изменений нет.'};refresh()})();return true}
   if(a==='conflict-commit'){const choice=app.querySelector('input[name=p-conflict-choice]:checked')?.value;if(!conflictTicket||!app.querySelector('#p-conflict-confirm')?.checked||!choice)return true;const ticket=conflictTicket,epoch=++conflictEpoch;conflictTicket=null;conflictView={state:'busy',message:'Повторно сверяю копии…'};refresh();
    void (async()=>{let r;try{r=await adapter.commitSyncConflict(ticket,{confirmed:true,choice})}catch{r={ok:false}}if(epoch!==conflictEpoch||route!=='sync')return;conflictView=r?.ok?null:{state:'error',message:'Копии изменились или не сохранилась резервная копия. Решение не подтверждено.'};if(r?.ok)syncMessage=r.dirty?label('Обе версии сохранены, новая локальная копия подготовлена. Отдельно запусти синхронизацию, чтобы отправить её внутри стенда.','Обе версии сохранены. Отдельно запустите синхронизацию для отправки выбранной копии.'):'Облачная копия принята локально. Обе исходные версии сохранены.';refresh()})();return true}
  }
  if(!adapter||!adapter.service().ok)return false;
  if((a==='link-issue'||a==='link-redeem')&&linkEnabled&&route==='sync'){const redeem=a==='link-redeem',code=app.querySelector('#p-link-code')?.value?.trim().toUpperCase()||'';if(redeem&&(!app.querySelector('#p-link-confirm')?.checked||!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(code)))return true;
  const epoch=++linkEpoch;linkView={state:'running',message:label('Проверяю тестовый запрос…','Проверяю запрос…')};refresh();
  void (async()=>{let r;try{r=await adapter.linkOperation(redeem?'redeem':'issue',code,{confirmed:true})}catch{r={ok:false,reason:'link_hold'}}if(r?.ok&&r.reauthRequired&&!adapter.status?.().authenticated){linkView={state:'receipt'};if(route==='sync')refresh();return}if(epoch!==linkEpoch||route!=='sync')return;linkView=r?.ok&&!redeem?{state:'issued',code:r.code,expiresAt:r.expiresAt,message:label('Код подготовлен для тестовой привязки.','Код подготовлен для привязки.')}:{state:'error',message:r?.reason==='link_hold'?'Результат не подтверждён. Повтор и запись заблокированы до проверки.':'Запрос отклонён. Проверьте код и подтверждённую синхронизацию.'};refresh()})();return true}
 if(syncEnabled&&route==='sync'&&['conflict-export-local','conflict-export-cloud'].includes(a)){
  const side=a.endsWith('local')?'local':'cloud',r=adapter.exportLatestSyncConflict(side);if(!r.ok){syncMessage='Копия недоступна.';refresh();return true}try{const u=URL.createObjectURL(new Blob([JSON.stringify(r.data,null,2)],{type:'application/json;charset=utf-8'}));const l=document.createElement('a');l.href=u;l.download='uni-conflict-'+side+'-'+today()+'.json';document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);syncMessage='Локальный файл подготовлен.'}catch{syncMessage='Не удалось подготовить файл.'}refresh();return true
 }


  if(a==='profile-theme-save'||real&&a==='profile-group-save'){
   if(!profileEnabled||route!=='profile'||profileBusy||adapter?.status?.().authenticated!==true)return true;
   const groupChoice=a==='profile-group-save'?getProfileSelection():null,theme=app.querySelector('#p-profile-theme')?.value;if(a==='profile-group-save'?!groupChoice:!['auto','light','dark'].includes(theme))return true;
   const ticket=adapter.prepareProfilePatch(groupChoice?{activeGroupId:groupChoice.activeGroupId}:{settings:{theme}},{confirmed:true,selectionProof:groupChoice?.selectionProof||null});if(!ticket?.ok){profileMessage='Изменение не подтверждено. Сначала проверьте синхронизацию.';refresh();return true}
   const e=++profileEpoch;profileBusy=true;profileMessage=label('Проверяю изменение синтетического профиля…','Проверяю изменение профиля…');refresh();
   void (async()=>{let r;try{r=await adapter.commitProfilePatch(ticket.ticket,{confirmed:true})}catch{r={ok:false,reason:'profile_uncertain_hold'}}if(e!==profileEpoch||route!=='profile'||adapter.status?.().authenticated!==true)return;profileBusy=false;profileMessage=r?.ok?(groupChoice?'Группа сохранена в профиле.':label('Тема синтетического профиля сохранена.','Тема профиля сохранена.')):r?.reason==='profile_uncertain_hold'?'Результат не подтверждён. Повтор заблокирован до проверки.':'Изменение профиля не подтверждено. Проверьте копию.';refresh()})();return true
  }
  if(!canRecords()||!adapter?.service?.().ok||!adapter?.personal?.().ok)return !!(a||b.dataset.pSubject||b.dataset.pToggle);
  if(['task','deadline','event'].includes(a)){open(a,route==='subject'?detailSubject:subject);return true}
  if(a==='reminder-refresh'){void runReminder('list');return true}
  if(a==='reminder-create'){if(reminderView?.state==='ready'&&!reminderView.pending)void runReminder('create',reminderDraft());return true}
  if(b.dataset.pReminderDelete){if(reminderView?.state==='ready'&&!reminderView.pending&&reminderView.rows.some(x=>x.id===b.dataset.pReminderDelete)&&window.confirm('Удалить напоминание?'))void runReminder('delete',b.dataset.pReminderDelete);return true}
  if(a&&['hostel-overview','hostel-admin','hostel-social','hostel-history'].includes(a)){invalidateAttachment();hostelPanel=a.slice(7);refresh();return true}
  if(a==='calendar-prev'||a==='calendar-next'){const d=new Date(calendarMonth+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+(a==='calendar-next'?1:-1));calendarMonth=d.toISOString().slice(0,7);calendarDate=calendarMonth+'-01';refresh();return true}
  if(b.dataset.pDate){calendarDate=b.dataset.pDate;calendarMonth=calendarDate.slice(0,7);refresh();return true}
  const get=id=>app.querySelector('#'+id)?.value??'',num=id=>{const x=get(id);return x.trim()!==''?Number(x):NaN};
  const result=r=>{message=r.ok?label('Сохранено в тестовых данных','Сохранено локально'):'Запись не изменена. Проверьте поля и сохранённую версию.';refresh();return true};
  if(a==='hostel-goals')return result(adapter.hostel(adapter.service(),'goals',{admin:num('p-admin-goal'),social:num('p-social-goal')}));
  if(a==='hostel-add-work')return result(adapter.hostel(adapter.service(),'work',{date:get('p-work-date'),minutes:num('p-work-minutes'),title:get('p-work-title')}));
  if(a==='attachment-clear'){invalidateAttachment();const field=app.querySelector('#p-social-file');if(field)field.value='';attachmentStatus('Файл пока не выбран.');return true}
  if(a==='hostel-add-social'){if(attachmentEnabled){if(route!=='hostel'||hostelPanel!=='social'||['reading','error','hold'].includes(attachmentState))return true;const d=attachmentDraft,snap=d?.snapshot||adapter.service();if(d&&d.group!==getGroup().id){invalidateAttachment();attachmentStatus('Группа изменилась. Выберите файл заново.',true);return true}const r=adapter.hostel(snap,'social',{date:get('p-social-date'),points:num('p-social-points'),title:get('p-social-title'),note:get('p-social-note'),...(d?{attachment:d.proof}:{})});if(!r.ok){attachmentState='hold';attachmentStatus('Запись не подтверждена. Проверьте поля и состояние аккаунта; повтор автоматически не выполняется.',true);return true}invalidateAttachment();return result(r)}return result(adapter.hostel(adapter.service(),'social',{date:get('p-social-date'),points:num('p-social-points'),title:get('p-social-title'),note:get('p-social-note'),fileName:get('p-social-filename')}))}
  if(b.dataset.pHdelete){if(!window.confirm('Удалить запись?'))return true;return result(adapter.hostel(adapter.service(),'delete-'+b.dataset.pHdelete,{id:b.dataset.id}))}
  if(a==='restore-select'){if(restoreEnabled&&route==='data')app.querySelector('#p-restore-file')?.click();return true}
  if(a==='restore-cancel'){invalidateRestore();refresh();return true}
  if(a==='restore-export-previous'){void runRestoreExport(true);return true}
  if(a==='restore-commit'){
   if(!restoreEnabled||route!=='data'||restoreView?.state!=='preview'||!restoreTicket||!app.querySelector('#p-restore-confirm')?.checked)return true;
   const ticket=restoreTicket;restoreTicket=null;restoreEpoch++;
   const r=adapter.commitRestore(ticket,{confirmed:true});adapter.cancelRestore(ticket);
   if(r.ok){restoreView={state:'idle',message:'Данные восстановлены локально. Отдельная копия до восстановления сохранена.'};refresh()}
   else setRestoreError(r.reason);
   return true
  }
  if(a==='export-data'&&restoreEnabled){void runRestoreExport();return true}
  if(a==='hostel-report'){void openReport();return true}
  if(a==='export-data'){
   const r=adapter.backup();if(!r.ok)return result(r);
   const content=JSON.stringify(r.data,null,2);try{const u=URL.createObjectURL(new Blob([content],{type:'application/json;charset=utf-8'}));const link=document.createElement('a');link.href=u;link.download='kgeu-student-service-backup-'+today()+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);message=label('Файл тестовых данных подготовлен','Файл данных подготовлен');refresh()}catch{message='Не удалось создать файл';refresh()}return true
  }
  if(b.dataset.pFilter){filter=b.dataset.pFilter;refresh();return true}
  if(b.dataset.pSubject){const group=getGroup(),p=adapter.service();if(!p.ok||!group.id)return true;const known=[...getSubjects(),...p.data.tasks.map(x=>x.subject),...p.data.deadlines.map(x=>x.subject)];const norm=x=>String(x||'').trim().toLowerCase().replace(/\s+/g,' ');if(!known.some(x=>norm(x)===norm(b.dataset.pSubject)))return true;detailSubject=b.dataset.pSubject;detailGroup=String(group.id);route='subject';refresh();return true}
  if(b.dataset.pNote){open('note',b.dataset.pNote);return true}
  const kind=b.dataset.pToggle||b.dataset.pDelete;if(kind){if(b.dataset.pDelete&&!window.confirm('Удалить запись?'))return true;const r=adapter.mutate(adapter.service(),kind,{op:b.dataset.pToggle?'toggle':'delete',id:b.dataset.id});message=r.ok?'Сохранено':'Запись не изменена';refresh();return true}return false;
 }
 function updateLinkButton(){const b=app.querySelector('[data-p-action="link-redeem"]'),f=app.querySelector('#p-link-code'),c=app.querySelector('#p-link-confirm');if(b)b.disabled=!f||f.disabled||!c?.checked||!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{10}$/.test(f.value.trim().toUpperCase())}
 app.addEventListener('change',e=>{if(e.target.id==='p-conflict-confirm'||e.target.name==='p-conflict-choice'){const b=app.querySelector('[data-p-action="conflict-commit"]');if(b)b.disabled=!app.querySelector('#p-conflict-confirm')?.checked||!app.querySelector('input[name=p-conflict-choice]:checked');return}if(e.target.id==='p-reconcile-confirm'){const b=app.querySelector('[data-p-action="link-reconcile-confirm"]');if(b)b.disabled=!e.target.checked;return}if(e.target.id==='p-enroll-confirm'){const b=app.querySelector('[data-p-action="enroll-confirm"]');if(b)b.disabled=!e.target.checked;return}if(e.target.id==='p-link-confirm'){updateLinkButton();return}if(e.target.id==='p-social-file'){void captureAttachment(e.target.files?.[0]);return}if(e.target.id==='p-subject'){const v=e.target.value;noSubject=v==='none';subject=v.startsWith('subject:')?v.slice(8):'';refresh()}else if(e.target.id==='p-restore-file'){const file=e.target.files?.[0];e.target.value='';void runRestoreFile(file)}else if(e.target.id==='p-restore-confirm'){const b=app.querySelector('[data-p-action="restore-commit"]');if(b)b.disabled=!e.target.checked}});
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

})(ns,document,undefined,undefined,undefined);

// owner-ui-harness.js
(function(window,document,module,exports,require){
'use strict';
// Isolated, read-only owner UI canary. Never included by normal UNI HTML.
(function(root,factory){const v=factory(typeof module!=='undefined'?require('./r15/account-bootstrap.js'):root.UNIAccountBootstrap,typeof module!=='undefined'?require('./r15/personal.js'):root.UNIPersonal);if(typeof module!=='undefined')module.exports=v;else root.UNINativeOwnerUIHarness=v})(typeof window!=='undefined'?window:null,function(B,P){
 const FRONT='https://mitrofanovdaniil53-max.github.io',ROOT='/kgeu-telegram-miniapp/',CORE='https://kgeu-telegram-miniapp.2vkv544dmd.workers.dev',BASE='/api/uni-native-ui-canary/v1',GATE='X-UNI-Native-UI-Gate',TG='X-Telegram-Init-Data',VK='X-VK-Launch-Params',BOUND=['X-UNI-Expected-Account','X-UNI-Expected-Provider','X-UNI-Expected-Provider-User','X-UNI-Expected-Binding'],gateRE=/^[A-Za-z0-9_-]{43,128}$/,id=/^[1-9]\d{0,19}$/;
 const fail=reason=>({ok:false,reason}),validEntry=(platform,loc)=>['tg','vk'].includes(platform)&&loc?.origin===FRONT&&[ROOT+(platform==='vk'?'apps/vk/':''),ROOT+(platform==='vk'?'apps/vk/':'')+'index.html'].includes(loc.pathname);
 function fixture(platform){const tg=platform==='tg',provider=tg?'telegram':'vk',uid=tg?'900000000001':'900000000002',label=tg?'TG':'VK';return{ok:true,protocolVersion:2,accountId:platform+':'+uid,provider,providerUserId:uid,bindingVersion:1,found:true,revision:7,updatedAt:1000,linkedProviders:[provider],schemaVersion:4,serviceData:{...P.empty(1000),tasks:[{id:'synthetic-'+label,title:'СИНТЕТИЧЕСКАЯ задача '+label,done:false}]},personalData:{...P.personalEmpty(1000),notes:{'математика':'СИНТЕТИЧЕСКИЙ архив '+label,'group:42::математика':'СИНТЕТИЧЕСКАЯ заметка '+label}},profileData:{settings:{theme:'dark'},fixture:'READ_ONLY'}}}
 const part=x=>{const s=String(x||'').replace(/^[?#]/,'');return s.includes('?')?s.slice(s.indexOf('?')+1):s},bad=/[\x00-\x1f\x7f]/;
 function uniq(raw){if(!raw||raw.length>16384||bad.test(raw)||/%(?![0-9a-f]{2})/i.test(raw))return null;try{decodeURIComponent(raw);const p=new URLSearchParams(raw),seen=new Set();for(const [k,v] of p){if(!k||seen.has(k)||bad.test(k+v))return null;seen.add(k)}return p}catch{return null}}
 function expiry(p,k,now){const v=p.get(k);if(!/^[1-9]\d{0,11}$/.test(v||''))return 0;const t=Number(v)*1000;return Number.isSafeInteger(t)&&t<=now+60000&&t+600000>now?t+600000:0}
 function vkPart(raw,now){const p=new URLSearchParams(raw);if(!p.has('sign')&&![...p.keys()].some(k=>k.startsWith('vk_')))return null;const q=uniq(raw);if(!q||!id.test(q.get('vk_app_id')||'')||!id.test(q.get('vk_user_id')||'')||!/^[A-Za-z0-9_-]{43}$/.test(q.get('sign')||''))return {invalid:true};const expiresAt=expiry(q,'vk_ts',now);if(!expiresAt)return {invalid:true};return{expiresAt,signedLaunch:new URLSearchParams([...q].filter(([k])=>k==='sign'||k.startsWith('vk_')).sort(([a],[b])=>a<b?-1:a>b?1:0)).toString()}}
 // Existing genuine SDK is sampled only after owner action; no SDK init or navigation.
 function currentLaunch(platform,win,now=Date.now){let active=null,revoked=false;function read(){if(revoked||!validEntry(platform,win.location)||win.document.visibilityState!=='visible')return null;try{const search=win.location.search||'',hash=win.location.hash||'';if(search.length>16384||hash.length>16384)return null;const t=win.Telegram?.WebApp?.initData||'',v=[vkPart(part(search),now()),vkPart(part(hash),now())].filter(Boolean);
  if(platform==='tg'){if(v.length||!t||new URLSearchParams(part(search)).has('tgWebAppData'))return null;const fragment=uniq(part(hash)),p=uniq(t);if(!hash.startsWith('#')||fragment?.get('tgWebAppData')!==t||!p||!p.has('user')||!/^[a-f0-9]{64}$/i.test(p.get('hash')||''))return null;const expiresAt=expiry(p,'auth_date',now());return expiresAt?{signedLaunch:t,expiresAt}:null}
  if(t||new URLSearchParams(part(search)).has('tgWebAppData')||new URLSearchParams(part(hash)).has('tgWebAppData')||!v.length||v.some(x=>x.invalid||x.signedLaunch!==v[0].signedLaunch))return null;return v[0]
 }catch{return null}}
 function current(){const x=read();if(!x){active=null;return null}if(!active||active.signedLaunch!==x.signedLaunch||active.expiresAt!==x.expiresAt)active={...x,generation:Object.freeze({})};return active}
 return Object.freeze({acquire({signal}={}){return signal?.aborted?null:current()},current:g=>!!g&&current()?.generation===g,revoke(){revoked=true;active=null}})}
 const te=new TextEncoder(),hex=x=>Array.from(new Uint8Array(x),b=>b.toString(16).padStart(2,'0')).join('');
 function generateGate(win,event){if(event?.isTrusted!==true||typeof win?.crypto?.getRandomValues!=='function')return null;const b=win.crypto.getRandomValues(new Uint8Array(32));return btoa(String.fromCharCode(...b)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_')}
 async function deriveTags({platform,win,gate,event,now=Date.now}={}){if(event?.isTrusted!==true||!validEntry(platform,win?.location)||win.document.visibilityState!=='visible'||!gateRE.test(gate||''))return null;const launch=currentLaunch(platform,win,now);try{const x=launch.acquire();if(!x)return null;const p=uniq(x.signedLaunch);let user;if(platform==='tg'){const u=JSON.parse(p?.get('user')||'null');if(!Number.isSafeInteger(u?.id)||u.id<=0)return null;user=String(u.id)}else user=p?.get('vk_user_id');if(!id.test(user||''))return null;const provider=platform==='tg'?'telegram':'vk',key=await win.crypto.subtle.importKey('raw',te.encode(gate),{name:'HMAC',hash:'SHA-256'},false,['sign']);const ownerTag=hex(await win.crypto.subtle.sign('HMAC',key,te.encode('uni-native-ui-owner-v1\0'+provider+'\n'+user))),gateHash=hex(await win.crypto.subtle.digest('SHA-256',te.encode('uni-native-ui-gate-v1\0'+gate)));return launch.current(x.generation)?Object.freeze({provider,gateHash,ownerTag}):null}catch{return null}finally{launch.revoke()}}
 async function boundedText(r,max=65536){if(r.body&&typeof r.body.getReader==='function'){const reader=r.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let bytes=0,text='';try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>max)throw Error('response too large');text+=decoder.decode(value,{stream:true})}return text+decoder.decode()}catch(e){try{await reader.cancel()}catch{}throw e}finally{reader.releaseLock?.()}}const text=await r.text();if(new TextEncoder().encode(text).length>max)throw Error('response too large');return text}
 function create({mode,platform,win,dispatch,now=Date.now,onChange=()=>{}}={}){
  if(mode!=='sealed-owner-readonly-test'||!validEntry(platform,win?.location)||win.isSecureContext!==true||typeof dispatch!=='function')return Object.freeze({adapter:null,unlock:async()=>fail('locked'),pull:async()=>fail('locked'),lock(){}});
  const expected=fixture(platform),{serviceData,personalData,profileData,schemaVersion,...meta}=expected,key='uni_private_v2:'+platform+':'+expected.providerUserId,storageMap=new Map(),storage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>{if(k!==key||typeof v!=='string'||new TextEncoder().encode(v).length>65536)throw Error('fixture storage denied');const x=JSON.parse(v);if(x.accountId!==expected.accountId||x.providerUserId!==expected.providerUserId||x.dirty!==false||x.pending!==null||x.serverRevision!==expected.revision)throw Error('fixture storage denied');storageMap.set(k,v)}};
  let boot,launch,gate=null,deadline=0,epoch=0,confirmed=false,busy=false,closed=false,timer=null;
  const emit=()=>{try{onChange()}catch{}};
  function alive(){return !closed&&!!gate&&now()<deadline&&win.document.visibilityState==='visible'&&validEntry(platform,win.location)}
  async function request(url,o){if(!alive()||o?.method!=='GET'||o.credentials!=='omit'||o.mode!=='cors'||o.cache!=='no-store'||o.redirect!=='error'||o.referrerPolicy!=='no-referrer'||o.body!==undefined||o.signal?.aborted)throw Error('test request denied');const me=url===CORE+'/api/account/me/v2',sync=url===CORE+'/api/sync/v2';if(!me&&!sync)throw Error('test route denied');const h=new Headers(o.headers),auth=platform==='tg'?TG:VK,allow=new Set(['accept',auth.toLowerCase(),...(sync?BOUND.map(x=>x.toLowerCase()):[])]);if(!h.get(auth)||h.get('accept')!=='application/json'||[...h.keys()].some(k=>!allow.has(k))||sync&&!BOUND.every((k,i)=>h.get(k)===[expected.accountId,expected.provider,expected.providerUserId,String(expected.bindingVersion)][i]))throw Error('test headers denied');h.set(GATE,gate);
   const mapped=CORE+BASE+(me?'/me':'/sync'),e=epoch,r=await dispatch(mapped,{method:'GET',headers:h,credentials:'omit',mode:'cors',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:o.signal});if(!alive()||e!==epoch||o.signal?.aborted||!r||r.redirected===true||r.url&&r.url!==mapped||r.status!==200||!r.ok||!/^application\/json(?:;|$)/i.test(r.headers?.get?.('Content-Type')||''))throw Error('test response denied');const text=await boundedText(r),wanted=JSON.stringify(me?meta:expected);if(!alive()||e!==epoch||o.signal?.aborted||text!==wanted)throw Error('synthetic fixture mismatch');return new Response(wanted,{headers:{'Content-Type':'application/json; charset=utf-8'}})
  }
  function lock(){epoch++;confirmed=false;busy=false;gate=null;deadline=0;if(timer!==null){win.clearTimeout?.(timer);timer=null}launch?.revoke();boot?.lock();storageMap.clear();boot=null;launch=null;emit()}
  const trusted=e=>e?.isTrusted===true&&win.document.visibilityState==='visible'&&!closed;
  async function unlock(event,secret){if(!trusted(event)||busy||boot||!gateRE.test(secret||''))return fail('consent_or_stale');gate=secret;deadline=now()+600000;if(typeof win.setTimeout==='function')timer=win.setTimeout(lock,600000);const e=++epoch;busy=true;launch=currentLaunch(platform,win,now);boot=B.create({mode:'isolated-test',platform,storage,launch,request,now});emit();try{const r=await boot.unlock();if(e!==epoch||!alive()||r?.ok!==true){if(e===epoch)lock();return fail('unverified')}return{ok:true,synthetic:true}}finally{if(e===epoch){busy=false;emit()}}}
  async function pull(event){if(!trusted(event)||busy||!alive()||!boot?.check())return fail('consent_or_stale');const e=epoch;busy=true;emit();try{const r=await boot.adapter.pullInitial();if(e!==epoch||!alive()||!boot?.check()||r?.ok!==true){if(e===epoch)lock();return fail('unverified')}confirmed=true;return{ok:true,state:r.state,synthetic:true}}finally{if(e===epoch){busy=false;emit()}}}
  const active=()=>alive()&&!!boot?.check()&&confirmed,status=()=>{if(!alive()||!boot?.check())return{authenticated:false,busy};const s=boot.adapter.status();return {...s,busy,hasLocal:confirmed&&s.hasLocal,revision:confirmed?s.revision:null,profileAvailable:false}};
  const adapter=Object.freeze({status,service:()=>active()?boot.adapter.service():fail('locked'),personal:()=>active()?boot.adapter.personal():fail('locked'),getNote:(...a)=>active()?boot.adapter.getNote(...a):'',legacyNotes:(...a)=>active()?boot.adapter.legacyNotes(...a):fail('locked'),isServiceSnapshot:p=>active()&&boot.adapter.isServiceSnapshot(p),mutate:()=>fail('readonly'),hostel:()=>fail('readonly'),setNote:()=>fail('readonly'),backup:()=>fail('readonly')});
  const hide=()=>{if(win.document.visibilityState==='hidden')lock()};win.addEventListener?.('pagehide',lock);win.document.addEventListener?.('visibilitychange',hide);
  return Object.freeze({adapter,unlock,pull,lock,status,fixtureCount:()=>storageMap.size,dispose(){lock();closed=true;win.removeEventListener?.('pagehide',lock);win.document.removeEventListener?.('visibilitychange',hide)}})
 }
 return Object.freeze({create,validEntry,currentLaunch,generateGate,deriveTags});
});

})(ns,document,undefined,undefined,undefined);

// owner-ui-overlay.js
(function(window,document,module,exports,require){
'use strict';
// Executed inside a private module namespace by build-bundle.cjs. It is an
// explicit owner-only *entry component*, not a production launcher or route.
(function(ns){
function mount({mode,platform,win,host,dispatch,takeGate=null,clearGate=null}={}){
 if(mode!=='sealed-owner-readonly-test'||!host||host.dataset?.uniOwnerCanary!=='1'||host.childNodes?.length||typeof host.attachShadow!=='function'||!ns.UNINativeOwnerUIHarness.validEntry(platform,win?.location)||typeof dispatch!=='function')return null;
 const doc=win.document,shadow=host.attachShadow({mode:'closed'}),add=(tag,text,parent=shadow)=>{const e=doc.createElement(tag);if(text)e.textContent=text;parent.append(e);return e};
 const style=add('style');style.textContent=':host{display:block;max-width:100%;overflow:auto;color:var(--text,CanvasText);background:var(--bg,Canvas);font:14px/1.4 system-ui}button,input{font:inherit;min-height:44px;max-width:100%;box-sizing:border-box;margin:4px}main{min-width:0;overflow-wrap:anywhere}'+(ns.UNIOwnerPersonalCSS||'');
 const title=add('h2','Диагностика UNI · только синтетические данные'),note=add('p','Вход проверяется на отдельном маршруте. Проверка отправляет только подпись входа и короткий код на специальный маршрут. Реальные учебные и личные записи не отправляются; полученная копия синтетическая и очищается при выходе.'),status=add('p','Готово к явной проверке');status.setAttribute('role','status');
 const gate=add('input');gate.type='password';gate.autocomplete='off';gate.spellcheck=false;gate.placeholder='Одноразовый код владельца';gate.setAttribute('aria-label','Одноразовый код владельца');
 const buttons=add('div');function btn(text,fn){const b=add('button',text,buttons);b.type='button';b.addEventListener('click',fn);return b}
 let ui,h,unlockButton,pullButton,closed=false;
 const app=add('main');app.className='uni-owner-fixture-view';
 const allowed=new Set(['home','study','hostel','calendar','data','profile','sync','reminders','hostel-overview','hostel-admin','hostel-social','hostel-history','calendar-next','calendar-prev']);
 function permitted(b){const d=b?.dataset||{},action=d.pAction||d.serviceAction;return allowed.has(action)||!!d.pSubject||!!d.pDate||!!d.pFilter}
 function render(){if(!h||!ui||closed)return;const s=h.status();ui.draw();for(const b of app.querySelectorAll('button'))if(!permitted(b))b.disabled=true;for(const e of app.querySelectorAll('input,textarea,select'))e.disabled=true;unlockButton.disabled=s.authenticated||s.busy;pullButton.disabled=!s.authenticated||s.busy}
 h=ns.UNINativeOwnerUIHarness.create({mode,platform,win,dispatch,onChange:render});if(!h.adapter){shadow.replaceChildren();return null}
 const cap=ns.UNIPersonalRoutes.capabilityContext({mode:'isolated-test',service:true,sync:false});
 ui=ns.UNIPersonalUI({app,adapter:h.adapter,platform,capabilities:cap,getGroup:()=>({id:'42',name:'СИНТЕТИЧЕСКАЯ ГРУППА'}),getSubjects:()=>['Математика'],getLessons:()=>[],today:()=> '2026-12-31',refresh:render});
 unlockButton=btn('Проверить подписанный вход (GET)',async e=>{if(!e.isTrusted)return;const secret=gate.value||(typeof takeGate==='function'?takeGate():null);gate.value='';status.textContent='Проверяю…';const r=await h.unlock(e,secret);status.textContent=r.ok?'Синтетический аккаунт подтверждён. Получите копию отдельно.':'Вход не подтверждён; не повторяйте без согласования.';render()});
 pullButton=btn('Получить синтетическую копию (GET)',async e=>{if(!e.isTrusted)return;status.textContent='Получаю…';const r=await h.pull(e);status.textContent=r.ok?'Получена только неизменяемая синтетическая копия.':'Копия не подтверждена.';render()});
 for(const [a,t] of [['home','Сервис'],['study','Учёба'],['data','Архив заметок'],['profile','Профиль'],['reminders','Напоминания'],['hostel','Общежитие'],['calendar','Календарь']])btn(t,e=>{if(e.isTrusted)ui.navigate(a)});
 function dispose(){if(closed)return;closed=true;gate.value='';try{clearGate?.()}catch{}h.dispose();ui.reset();shadow.replaceChildren();try{host.close?.()}catch{}host.remove?.();win.removeEventListener('pagehide',dispose);doc.removeEventListener('visibilitychange',hidden)}
 function hidden(){if(doc.visibilityState==='hidden')dispose()}
 btn('Закрыть и очистить',e=>{if(e.isTrusted)dispose()});
 app.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!e.isTrusted||!b||b.disabled||!permitted(b)){e.preventDefault();e.stopPropagation();return}if(ui.handle(e))e.preventDefault()});
 win.addEventListener('pagehide',dispose);doc.addEventListener('visibilitychange',hidden);render();return Object.freeze({dispose})
}
ns.UNINativeOwnerUI=Object.freeze({mount,generateGate:ns.UNINativeOwnerUIHarness.generateGate,deriveTags:ns.UNINativeOwnerUIHarness.deriveTags});
})(window);

})(ns,document,undefined,undefined,undefined);
if(!Object.prototype.hasOwnProperty.call(hostWindow,'UNINativeOwnerUI'))Object.defineProperty(hostWindow,'UNINativeOwnerUI',{value:ns.UNINativeOwnerUI,writable:false,configurable:false});
})(window,document);
