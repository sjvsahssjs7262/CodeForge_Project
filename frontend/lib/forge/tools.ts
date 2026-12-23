// Forge Tools: formatters, minifiers, converters and project cleaning. All local and deterministic.
import {SFile,FileChange,isHtml,ext} from './core';
export type Tool={id:string;group:'JSON'|'HTML'|'CSS'|'JavaScript'|'تحويلات';label:string;hint?:string;run:(s:string)=>string};
const fail=(m:string)=>{throw new Error(m);};
// Removes comments while respecting strings/templates (JS) so URLs like "http://x" survive.
function regexMayStart(previous:string){
  return !previous || new Set(['(','{','[',',',':',';','=','!','?','&','|','+','*','%','~','^','<','>','-','=>','return','throw','case','delete','void','typeof','instanceof','in','of','yield','await']).has(previous);
}
function readJsLiteral(src:string,start:number):number{
  const quote=src[start];let i=start+1;
  if(quote==='/' ){
    let cls=false;
    while(i<src.length){const c=src[i++];if(c==='\\'){i++;continue;}if(c==='[')cls=true;else if(c===']')cls=false;else if(c==='/'&&!cls)break;else if(c==='\n')return start+1;}
    while(i<src.length&&/[a-z]/i.test(src[i]))i++;
    return i;
  }
  if(quote==='`'){
    while(i<src.length){const c=src[i++];if(c==='\\'){i++;continue;}if(c==='`')break;}
    return i;
  }
  while(i<src.length){const c=src[i++];if(c==='\\'){i++;continue;}if(c===quote)break;if(c==='\n')break;}
  return i;
}
// Removes comments without changing strings, template literals, regular expressions or line positions.
export function stripJsComments(src:string){
  let out='',i=0,previous='';
  while(i<src.length){
    const c=src[i],n=src[i+1];
    if(c==='"'||c==="'"||c==='`'){
      const end=readJsLiteral(src,i);out+=src.slice(i,end);previous='value';i=end;continue;
    }
    if(c==='/'&&n==='*'){
      const end=src.indexOf('*/',i+2),stop=end<0?src.length:end+2,part=src.slice(i,stop);
      out+=part.replace(/[^\n]/g,' ');i=stop;continue;
    }
    if(c==='/'&&n==='/'){
      while(i<src.length&&src[i]!=='\n')i++;
      continue;
    }
    if(c==='/'&&n!=='/'&&n!=='*'&&regexMayStart(previous)){
      const end=readJsLiteral(src,i);if(end>i+1){out+=src.slice(i,end);previous='value';i=end;continue;}
    }
    out+=c;i++;
    if(!/\s/.test(c)){
      if(/[A-Za-z0-9_$]/.test(c)){let j=i;while(j<src.length&&/[A-Za-z0-9_$]/.test(src[j]))j++;previous=src.slice(i-1,j);out+=src.slice(i,j);i=j;}
      else previous=c;
    }
  }
  return out;
}
// Mask complete literals before indentation so formatting never changes literal contents.
function maskJsLiterals(src:string){
  const values:string[]=[];let out='',i=0,previous='';
  while(i<src.length){const c=src[i],n=src[i+1];
    if(c==='"'||c==="'"||c==='`'||(c==='/'&&n!=='/'&&n!=='*'&&regexMayStart(previous))){
      const end=readJsLiteral(src,i);if(end>i+1){const token=`__FORGE_LITERAL_${values.length}__`;values.push(src.slice(i,end));out+=token;i=end;previous='value';continue;}
    }
    out+=c;i++;if(!/\s/.test(c)){if(/[A-Za-z0-9_$]/.test(c)){let j=i;while(j<src.length&&/[A-Za-z0-9_$]/.test(src[j]))j++;previous=src.slice(i-1,j);out+=src.slice(i,j);i=j;}else previous=c;}
  }
  return {code:out,restore:(s:string)=>s.replace(/__FORGE_LITERAL_(\d+)__/g,(_m,n)=>values[Number(n)]??_m)};
}
function maskCssStrings(src:string){
  const values:string[]=[];let out='',i=0;
  while(i<src.length){const q=src[i];if(q==='"'||q==="'"){let j=i+1;while(j<src.length){if(src[j]==='\\'){j+=2;continue;}if(src[j++]===q)break;}const token=`__FORGE_CSS_${values.length}__`;values.push(src.slice(i,j));out+=token;i=j;}else out+=src[i++];}
  return {code:out,restore:(v:string)=>v.replace(/__FORGE_CSS_(\d+)__/g,(_m,n)=>values[Number(n)]??_m)};
}
export function minifyCss(s:string){
  const masked=maskCssStrings(s),src=masked.code;let out='',i=0,space=false,paren=0;
  while(i<src.length){const c=src[i],n=src[i+1];
    if(c==='/'&&n==='*'){const end=src.indexOf('*/',i+2);i=end<0?src.length:end+2;space=true;continue;}
    if(/\s/.test(c)){space=true;i++;continue;}
    if(space&&out&&!/[{;,>~]$/.test(out)&&!/[{;,>~]/.test(c))out+=' ';
    space=false;
    if(c==='(')paren++;else if(c===')')paren=Math.max(0,paren-1);
    if(paren===0&&/[{;,>~]/.test(c))out=out.replace(/\s+$/,'');
    out+=c;i++;
  }
  return masked.restore(out.trim());
}
export function formatCss(s:string){
  const masked=maskCssStrings(s),c=minifyCss(masked.code);let d=0,o='',paren=0;
  for(const ch of c){if(ch==='(')paren++;else if(ch===')')paren=Math.max(0,paren-1);
    if(paren===0&&ch==='{'){o+=' {\n'+'  '.repeat(++d);}else if(paren===0&&ch===';'){o+=';\n'+'  '.repeat(d);}else if(paren===0&&ch==='}'){d=Math.max(0,d-1);o=o.replace(/\s+$/,'')+'\n'+'  '.repeat(d)+'}\n'+'  '.repeat(d);}else o+=ch;}
  return masked.restore(o.replace(/\n\s*\n/g,'\n').replace(/[ \t]+$/gm,'').trim()+'\n');
}
export function minifyHtml(s:string){const keep:string[]=[];let t=s.replace(/<(script|style|pre|textarea)\b[\s\S]*?<\/\1>/gi,m=>{keep.push(m);return `\u0000${keep.length-1}\u0000`;});
  t=t.replace(/<!--(?!\[if)[\s\S]*?-->/g,'').replace(/>\s+</g,'><').replace(/\s{2,}/g,' ').trim();
  return t.replace(/\u0000(\d+)\u0000/g,(_m,i)=>{const b=keep[Number(i)];return /^<style/i.test(b)?b.replace(/<style([^>]*)>([\s\S]*?)<\/style>/i,(_x,a,c)=>`<style${a}>${minifyCss(c)}</style>`):/^<script/i.test(b)&&!/src=/i.test(b)?b.replace(/(<script[^>]*>)([\s\S]*?)(<\/script>)/i,(_x,a,c,e)=>a+minifyJs(c)+e):b;});}
export function formatHtml(s:string){const VOID=/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i;const raw:string[]=[];
  const t=s.replace(/<(script|style|pre|textarea)\b[\s\S]*?<\/\1>/gi,m=>{raw.push(m);return `<!--RAW${raw.length-1}-->`;}).replace(/>\s*</g,'>\n<');let d=0;
  const out=t.split('\n').map(l=>{l=l.trim();if(!l)return '';const close=/^<\//.test(l);if(close)d=Math.max(0,d-1);const line='  '.repeat(d)+l;
    const opens=(l.match(/<([a-z][\w-]*)\b[^>]*>/gi)||[]).filter(x=>!/\/>$/.test(x)&&!VOID.test((x.match(/<([a-z][\w-]*)/i)||[])[1]||'')).length;const closes=(l.match(/<\/[a-z]/gi)||[]).length;
    if(!close)d=Math.max(0,d+opens-closes);else d=Math.max(0,d+opens-(closes-1));return line;}).filter((x,i,a)=>x||a[i-1]).join('\n');
  return out.replace(/<!--RAW(\d+)-->/g,(_m,i)=>raw[Number(i)]).trim()+'\n';}
export function minifyJs(s:string){return stripJsComments(s);} // Conservative: preserves whitespace and ASI-sensitive line breaks.
export function formatJs(s:string){const masked=maskJsLiterals(stripJsComments(s));const c=masked.code.split('\n').map(l=>l.trim()).filter(Boolean);let d=0;
  const formatted=c.map(l=>{const lead=(l.match(/^[}\])]+/)||[''])[0].length;const dd=Math.max(0,d-(lead?1:0));let delta=0;for(const ch of l){if('{(['.includes(ch))delta++;else if('})]'.includes(ch))delta--;}d=Math.max(0,d+delta);return '  '.repeat(dd)+l;}).join('\n')+'\n';return masked.restore(formatted);}
const csvRows=(s:string)=>{const rows:string[][]=[];let row:string[]=[],cur='',q=false;for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c==='"'&&s[i+1]==='"'){cur+='"';i++;}else if(c==='"')q=false;else cur+=c;}else if(c==='"')q=true;else if(c===','){row.push(cur);cur='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur='';}else cur+=c;}if(cur||row.length){row.push(cur);rows.push(row);}return rows;};
const sortKeys=(v:unknown):unknown=>Array.isArray(v)?v.map(sortKeys):v&&typeof v==='object'?Object.fromEntries(Object.keys(v as object).sort().map(k=>[k,sortKeys((v as Record<string,unknown>)[k])])):v;
const hexRgb=(h:string)=>{let x=h.replace('#','');if(x.length===3)x=x.split('').map(c=>c+c).join('');const n=parseInt(x,16);return [(n>>16)&255,(n>>8)&255,n&255];};
const rgbHsl=([r,g,b]:number[])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return [Math.round(h),Math.round(s*100),Math.round(l*100)];};
export const TOOLS:Tool[]=[
{id:'json-fmt',group:'JSON',label:'تنسيق',run:s=>JSON.stringify(JSON.parse(s),null,2)+'\n'},
{id:'json-min',group:'JSON',label:'ضغط',run:s=>JSON.stringify(JSON.parse(s))},
{id:'json-sort',group:'JSON',label:'ترتيب المفاتيح',run:s=>JSON.stringify(sortKeys(JSON.parse(s)),null,2)+'\n'},
{id:'json-csv',group:'JSON',label:'JSON ← CSV',hint:'مصفوفة كائنات',run:s=>{const a=JSON.parse(s);if(!Array.isArray(a)||a.some((o:unknown)=>!o||typeof o!=='object'||Array.isArray(o)))return fail('يجب أن يكون JSON مصفوفة من الكائنات غير الفارغة.');const keys=[...new Set(a.flatMap((o:Record<string,unknown>)=>Object.keys(o)))];const q=(v:unknown)=>{const t=v==null?'':typeof v==='object'?JSON.stringify(v):String(v);return /[",\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t;};return [keys.join(','),...a.map((o:Record<string,unknown>)=>keys.map(k=>q(o[k])).join(','))].join('\n');}},
{id:'csv-json',group:'JSON',label:'CSV ← JSON',hint:'السطر الأول عناوين',run:s=>{const r=csvRows(s.trim());if(r.length<2)return fail('يلزم سطر عناوين وسطر بيانات على الأقل.');return JSON.stringify(r.slice(1).map(x=>Object.fromEntries(r[0].map((h,i)=>[h,x[i]??'']))),null,2);}},
{id:'html-fmt',group:'HTML',label:'تنسيق',run:formatHtml},
{id:'html-min',group:'HTML',label:'ضغط',run:minifyHtml},
{id:'html-clean',group:'HTML',label:'تنظيف',hint:'حذف التعليقات والمسافات الزائدة',run:s=>s.replace(/<!--(?!\[if)[\s\S]*?-->/g,'').replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n').trim()+'\n'},
{id:'html-text',group:'HTML',label:'استخراج النص',run:s=>s.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim()},
{id:'css-fmt',group:'CSS',label:'تنسيق',run:formatCss},
{id:'css-min',group:'CSS',label:'ضغط',run:minifyCss},
{id:'css-colors',group:'CSS',label:'استخراج الألوان',run:s=>{const c=[...new Set(s.match(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g)||[])];return c.length?c.join('\n'):'لا توجد ألوان.';}},
{id:'js-fmt',group:'JavaScript',label:'تنسيق محافظ',hint:'يعيد الإزاحة مع حماية النصوص والقوالب والتعابير النمطية',run:formatJs},
{id:'js-min',group:'JavaScript',label:'إزالة التعليقات',hint:'يحذف التعليقات مع الحفاظ على المسافات وفواصل الأسطر لتجنب تغيير السلوك',run:minifyJs},
{id:'js-clean',group:'JavaScript',label:'حذف console.log',run:s=>s.replace(/^[ \t]*console\.(log|debug)\([^;\n]*\);?[ \t]*\n?/gm,'')},
{id:'b64-enc',group:'تحويلات',label:'Base64 ترميز',run:s=>{const bytes=new TextEncoder().encode(s);let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary);}},
{id:'b64-dec',group:'تحويلات',label:'Base64 فك',run:s=>{try{return new TextDecoder().decode(Uint8Array.from(atob(s.trim()),c=>c.charCodeAt(0)));}catch{return fail('نص Base64 غير صالح.');}}},
{id:'url-enc',group:'تحويلات',label:'URL ترميز',run:encodeURIComponent},
{id:'url-dec',group:'تحويلات',label:'URL فك',run:s=>{try{return decodeURIComponent(s);}catch{return fail('ترميز URL غير صالح.');}}},
{id:'ent-enc',group:'تحويلات',label:'HTML Entities ترميز',run:s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')},
{id:'color',group:'تحويلات',label:'لون HEX ← RGB/HSL',hint:'مثال: #0f766e',run:s=>{const h=s.trim();if(!/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(h))return fail('أدخل لوناً بصيغة HEX مثل #0f766e.');const rgb=hexRgb(h.startsWith('#')?h:'#'+h),[H,S,L]=rgbHsl(rgb);return `rgb(${rgb.join(', ')})\nhsl(${H}, ${S}%, ${L}%)`;}}
];
export const toolsFor=(path:string)=>{const e=ext(path);return TOOLS.filter(t=>t.group==='تحويلات'||(isHtml(path)?t.group==='HTML':e==='css'?t.group==='CSS':e==='json'?t.group==='JSON':['js','mjs','cjs'].includes(e)?t.group==='JavaScript':true));};
// Project-wide compression: writes minified copies into dist/ and leaves sources untouched.
export function buildDist(files:SFile[]):{changes:FileChange[];before:number;after:number}{
  const changes:FileChange[]=[];let before=0,after=0;
  for(const f of files){if(f.kind!=='text'||f.path.startsWith('dist/'))continue;const e=ext(f.path);let out:string|null=null;
    try{out=isHtml(f.path)?minifyHtml(f.data):e==='css'?minifyCss(f.data):['js','mjs'].includes(e)?minifyJs(f.data):e==='json'?JSON.stringify(JSON.parse(f.data)):null;}catch{out=null;}
    if(out===null)continue;before+=f.data.length;after+=out.length;changes.push({path:'dist/'+f.path,before:null,after:out,note:`${f.data.length} → ${out.length} حرفاً`});}
  return {changes,before,after};
}
