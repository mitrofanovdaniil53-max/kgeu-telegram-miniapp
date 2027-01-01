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
