// Bounded standalone strict parser from exact reviewed R15 restore-codec.
const MAX_FILE=900000,MAX_NODES=120000,MAX_DEPTH=32;
const size=text=>typeof text==='string'&&text.length<=MAX_FILE?new TextEncoder().encode(text).byteLength:MAX_FILE+1;
const unsafeKey=k=>['__proto__','constructor','prototype'].includes(k);
export function strictJson(text){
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
   num.lastIndex=i;const m=num.exec(text);if(!m)throw Error('json');i=num.lastIndex;const v=Number(m[0]);if(!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER)throw Error('number');return v
  }
  const result=value(0);white();if(i!==text.length)throw Error('json');return result
 }
