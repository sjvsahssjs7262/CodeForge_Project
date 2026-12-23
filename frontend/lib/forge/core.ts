// Forge core: shared types, path helpers, preview bundler and line diff. Pure TypeScript, no network.
export type SFile={path:string;kind:'text'|'bin';data:string}; // data = text, or base64 for binary files
export type Project={id:string;name:string;files:SFile[];entry:string;updatedAt:number};
export type FileChange={path:string;before:string|null;after:string;note:string};
export type Proposal={title:string;summary:string[];changes:FileChange[]};
export type DiffRow={t:'+'|'-'|' '|'…';s:string};

export const TEXT_RE=/\.(html?|xhtml|css|scss|js|mjs|cjs|jsx|ts|tsx|json|txt|md|xml|svg|yml|yaml|toml|ini|csv|sh|py|java|c|cpp|h|php|sql|env|gitignore|config|webmanifest)$/i;
export const SENSITIVE_RE=/(^|\/)(\.env(\..*)?|\.npmrc|id_rsa|id_ed25519)$|\.(pem|key|p12|pfx)$/i;
const MIME:Record<string,string>={html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',ico:'image/x-icon',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg'};
export const ext=(p:string)=>(p.split('.').pop()||'').toLowerCase();
export const mime=(p:string)=>MIME[ext(p)]||'application/octet-stream';
export const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3);
export function normPath(p:string){const out:string[]=[];for(const s of p.replace(/\\/g,'/').split('/')){if(!s||s==='.')continue;if(s==='..')out.pop();else out.push(s);}return out.join('/');}
export function resolvePath(from:string,rel:string){const clean=rel.split(/[?#]/)[0];if(!clean||/^(data:|blob:|https?:|mailto:|tel:|javascript:|#|\/\/)/i.test(rel))return '';return normPath(clean.startsWith('/')?clean.slice(1):from.split('/').slice(0,-1).concat(clean).join('/'));}
export const isHtml=(p:string)=>/\.(html?|xhtml)$/i.test(p);
export const textOf=(files:SFile[],path:string)=>{const f=files.find(x=>x.path===path);return f&&f.kind==='text'?f.data:'';};
export function mkFile(path:string,data:string):SFile{return {path,kind:'text',data};}
export function upsert(files:SFile[],path:string,data:string):SFile[]{return files.some(f=>f.path===path)?files.map(f=>f.path===path?{...f,kind:'text' as const,data}:f):[...files,mkFile(path,data)];}
export function applyChanges(files:SFile[],changes:FileChange[]){return changes.reduce((acc,c)=>upsert(acc,c.path,c.after),files);}
export function lineIndex(src:string){const nl:number[]=[];for(let i=0;i<src.length;i++)if(src.charCodeAt(i)===10)nl.push(i);return (idx:number)=>{let lo=0,hi=nl.length;while(lo<hi){const m=(lo+hi)>>1;if(nl[m]<idx)lo=m+1;else hi=m;}return lo+1;};}
export function pickEntry(files:SFile[]){const h=files.filter(f=>isHtml(f.path));return (h.find(f=>f.path.toLowerCase()==='index.html')||h.find(f=>/(^|\/)index\.html$/i.test(f.path))||h[0]||files.find(f=>f.kind==='text')||files[0])?.path||'';}
const dataUrl=(f:SFile)=>f.kind==='bin'?`data:${mime(f.path)};base64,${f.data}`:`data:${mime(f.path)};charset=utf-8,${encodeURIComponent(f.data)}`;
const safeInline=(s:string,tag:'style'|'script')=>s.replace(new RegExp('</'+tag,'gi'),'<\\/'+tag);

// Inline local CSS/JS/assets so the sandboxed preview is self-contained. Function replacers avoid "$&" corruption.
export function bundlePreview(files:SFile[],entry:string,probe=''):string{
  const map=new Map(files.map(f=>[f.path,f] as const));const base=entry;let out=textOf(files,entry);
  if(!out.trim())return '';
  out=out.replace(/<link\b([^>]*?)href=(["'])(.*?)\2([^>]*)>/gi,(m,a,_q,href,b)=>{
    const p=resolvePath(base,href);const f=p?map.get(p):undefined;if(!f||f.kind!=='text'||!/stylesheet/i.test(a+b))return m;
    const css=f.data.replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi,(u,_q2,ref)=>{const ap=resolvePath(p,ref);const af=ap?map.get(ap):undefined;return af?`url("${dataUrl(af)}")`:u;});
    return `<style>\n${safeInline(css,'style')}\n</style>`;});
  out=out.replace(/<script\b([^>]*?)src=(["'])(.*?)\2([^>]*)>\s*<\/script>/gi,(m,a,_q,src,b)=>{
    const p=resolvePath(base,src);const f=p?map.get(p):undefined;if(!f||f.kind!=='text')return m;
    return `<script${a}${b}>\n${safeInline(f.data,'script')}\n</script>`;});
  out=out.replace(/\b(src|href|poster)=(["'])(.*?)\2/gi,(m,attr,q,ref)=>{const p=resolvePath(base,ref);const f=p?map.get(p):undefined;return f&&!isHtml(f.path)?`${attr}=${q}${dataUrl(f)}${q}`:m;});
  if(probe)out=/<\/body>/i.test(out)?out.replace(/<\/body>/i,()=>`<script>${probe}<\/script></body>`):out+`<script>${probe}<\/script>`;
  return out;
}
// Runs inside the sandboxed preview and reports runtime errors and layout findings to the parent window.
export const probeScript=(id:string)=>`(function(){var ID=${JSON.stringify(id)};function s(d){d.forge=ID;try{parent.postMessage(d,'*')}catch(e){}}
window.addEventListener('error',function(e){s({k:'err',m:String(e.message),l:e.lineno||0,f:String(e.filename||'')})});
window.addEventListener('unhandledrejection',function(e){s({k:'err',m:'Promise: '+String(e.reason&&e.reason.message||e.reason),l:0,f:''})});
var ce=console.error;console.error=function(){try{s({k:'err',m:Array.prototype.join.call(arguments,' '),l:0,f:''})}catch(x){}return ce.apply(console,arguments)};
function nm(el){return el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.className&&typeof el.className==='string'?'.'+el.className.trim().split(/\\s+/)[0]:'')}
function scan(){var de=document.documentElement,vw=de.clientWidth,it=[],i,el,r;
if(de.scrollWidth>vw+1)it.push({sev:'error',title:'تمرير أفقي في الصفحة',detail:'عرض المحتوى '+de.scrollWidth+'px أكبر من الشاشة '+vw+'px.'});
var wide=[],all=document.body?document.body.querySelectorAll('*'):[];for(i=0;i<all.length&&wide.length<5;i++){el=all[i];r=el.getBoundingClientRect();if(r.width>0&&(r.right>vw+1||r.left<-1)&&getComputedStyle(el).position!=='fixed')wide.push(nm(el))}
if(wide.length)it.push({sev:'warn',title:'عناصر تتجاوز حدود الشاشة',detail:wide.join('، ')});
var imgs=document.images,nosz=0,big=0;for(i=0;i<imgs.length;i++){if(!imgs[i].getAttribute('width')&&!imgs[i].getAttribute('height')&&!imgs[i].style.width)nosz++;if(imgs[i].naturalWidth>vw*3&&imgs[i].naturalWidth>1500)big++}
if(nosz)it.push({sev:'info',title:nosz+' صور بلا عرض/ارتفاع',detail:'تحديد الأبعاد يمنع قفزة التخطيط أثناء التحميل.'});
if(big)it.push({sev:'info',title:big+' صور أكبر بكثير من الشاشة',detail:'صغّر الصور لتسريع التحميل.'});
if(vw<=480){var tt=document.querySelectorAll('a,button,input,select,textarea'),small=[];for(i=0;i<tt.length&&small.length<4;i++){r=tt[i].getBoundingClientRect();if(r.width>0&&(r.width<32||r.height<32))small.push(nm(tt[i]))}
if(small.length)it.push({sev:'warn',title:'أزرار/روابط صغيرة للمس',detail:small.join('، ')+' — الحد المريح 44×44px.'})}
var tiny=0,tw=document.createTreeWalker(document.body||de,NodeFilter.SHOW_TEXT),n;while((n=tw.nextNode())&&tiny<50){if(n.nodeValue&&n.nodeValue.trim()&&n.parentElement&&parseFloat(getComputedStyle(n.parentElement).fontSize)<12)tiny++}
if(tiny)it.push({sev:'info',title:'نص أصغر من 12px',detail:'قد يصعب قراءته على الجوال.'});
s({k:'scan',w:vw,items:it})}
window.addEventListener('load',function(){setTimeout(scan,350)})})();`;

export function lineDiff(a:string,b:string,ctx=2):DiffRow[]{
  const A=a.split('\n'),B=b.split('\n');let p=0;while(p<A.length&&p<B.length&&A[p]===B[p])p++;
  let ea=A.length,eb=B.length;while(ea>p&&eb>p&&A[ea-1]===B[eb-1]){ea--;eb--;}
  const x=A.slice(p,ea),y=B.slice(p,eb);const rows:DiffRow[]=[];
  for(let i=Math.max(0,p-ctx);i<p;i++)rows.push({t:' ',s:A[i]});
  if(x.length*y.length>2.5e6){x.forEach(s=>rows.push({t:'-',s}));y.forEach(s=>rows.push({t:'+',s}));}
  else{const n=x.length,m=y.length,w=m+1,L=new Uint32Array((n+1)*w);
    for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i*w+j]=x[i]===y[j]?L[(i+1)*w+j+1]+1:Math.max(L[(i+1)*w+j],L[i*w+j+1]);
    let i=0,j=0;while(i<n&&j<m){if(x[i]===y[j]){rows.push({t:' ',s:x[i]});i++;j++;}else if(L[(i+1)*w+j]>=L[i*w+j+1])rows.push({t:'-',s:x[i++]});else rows.push({t:'+',s:y[j++]});}
    while(i<n)rows.push({t:'-',s:x[i++]});while(j<m)rows.push({t:'+',s:y[j++]});}
  for(let i=ea;i<Math.min(A.length,ea+ctx);i++)rows.push({t:' ',s:A[i]});
  // collapse long unchanged runs
  const res:DiffRow[]=[];let run:DiffRow[]=[];const flush=()=>{if(run.length>ctx*2+1){res.push(...run.slice(0,ctx),{t:'…',s:`… ${run.length-ctx*2} أسطر دون تغيير`},...run.slice(-ctx));}else res.push(...run);run=[];};
  for(const r of rows){if(r.t===' ')run.push(r);else{flush();res.push(r);}}flush();return res;
}
export const diffStats=(rows:DiffRow[])=>({add:rows.filter(r=>r.t==='+').length,del:rows.filter(r=>r.t==='-').length});
