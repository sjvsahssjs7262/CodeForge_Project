// Forge Project Graph: deterministic, local relationship index for source files.
import {SFile,ext,isHtml,resolvePath} from './core';

export type EdgeKind='html-asset'|'css-asset'|'js-import'|'js-require'|'html-link';
export type ProjectEdge={from:string;to:string;kind:EdgeKind;resolved:boolean;specifier:string};
export type ProjectGraph={files:number;textFiles:number;binaryFiles:number;edges:ProjectEdge[];orphans:string[];missing:ProjectEdge[];entryCandidates:string[];byExtension:Record<string,number>};
const uniq=(a:string[])=>[...new Set(a)];
const local=(s:string)=>!!s&&!/^(?:[a-z]+:|\/\/|#|data:|blob:|mailto:|tel:)/i.test(s);
export function buildProjectGraph(files:SFile[],entry=''):ProjectGraph{
 const paths=new Set(files.map(f=>f.path));const edges:ProjectEdge[]=[];const add=(from:string,specifier:string,kind:EdgeKind)=>{
  if(!local(specifier))return;const raw=resolvePath(from,specifier);if(!raw)return;
  const candidates=[raw,...(!/\.[a-z0-9]+$/i.test(raw)?['.ts','.tsx','.js','.jsx','.mjs','.cjs','.json','.css','.html'].map(x=>raw+x):[]),...['index.ts','index.tsx','index.js','index.jsx','index.html'].map(x=>raw.replace(/\/$/,'')+'/'+x)];
  const to=candidates.find(p=>paths.has(p))||raw;
  edges.push({from,to,kind,resolved:paths.has(to),specifier});
 } 
 for(const f of files){if(f.kind!=='text')continue;const s=f.data;
  if(isHtml(f.path)){
   for(const m of s.matchAll(/<(?:script|img|source|video|audio|iframe)\b[^>]*?\bsrc\s*=\s*(["'])(.*?)\1/gi))add(f.path,m[2],'html-asset');
   for(const m of s.matchAll(/<link\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1/gi))add(f.path,m[2],'html-asset');
   for(const m of s.matchAll(/<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1/gi))if(/\.html?(?:[?#]|$)/i.test(m[2]))add(f.path,m[2],'html-link');
  }
  if(ext(f.path)==='css')for(const m of s.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gi))add(f.path,m[2],'css-asset');
  if(['js','mjs','cjs','jsx','ts','tsx'].includes(ext(f.path))){
   for(const m of s.matchAll(/\b(?:import|export)\s+(?:[^'";]*?\s+from\s*)?(["'])(\.\.?\/[^"']+)\1/g))add(f.path,m[2],'js-import');
   for(const m of s.matchAll(/\bimport\(\s*(["'])(\.\.?\/[^"']+)\1\s*\)/g))add(f.path,m[2],'js-import');
   for(const m of s.matchAll(/\brequire\(\s*(["'])(\.\.?\/[^"']+)\1\s*\)/g))add(f.path,m[2],'js-require');
  }
 }
 const referenced=new Set(edges.filter(e=>e.resolved).map(e=>e.to));
 const roots=new Set([entry,...files.filter(f=>/(^|\/)(index|main|app)\.(html?|[cm]?[jt]sx?)$/i.test(f.path)).map(f=>f.path)].filter(Boolean));
 const orphans=files.filter(f=>!roots.has(f.path)&&!referenced.has(f.path)).map(f=>f.path);
 const byExtension:Record<string,number>={};for(const f of files){const e=ext(f.path)||'(بدون امتداد)';byExtension[e]=(byExtension[e]||0)+1;}
 return {files:files.length,textFiles:files.filter(f=>f.kind==='text').length,binaryFiles:files.filter(f=>f.kind==='bin').length,edges,orphans,missing:edges.filter(e=>!e.resolved),entryCandidates:uniq([entry,...files.filter(f=>isHtml(f.path)).map(f=>f.path)].filter(Boolean)),byExtension};
}
export function describeProjectGraph(g:ProjectGraph):string[]{
 const by=g.edges.reduce((a,e)=>{a[e.kind]=(a[e.kind]||0)+1;return a;},{} as Record<string,number>);
 return [`خريطة المشروع: ${g.files} ملفاً (${g.textFiles} نصي، ${g.binaryFiles} ثنائي)، و${g.edges.length} علاقة محلية بين الملفات.`,
  `العلاقات: ${Object.entries(by).map(([k,v])=>`${k}: ${v}`).join('، ')||'لا توجد علاقات مكتشفة'}.`,
  g.missing.length?`مراجع مفقودة: ${g.missing.slice(0,8).map(e=>`${e.from} → ${e.specifier}`).join('؛ ')}${g.missing.length>8?'…':''}.`:'لا توجد مراجع محلية مفقودة في الأنماط المدعومة.',
  g.orphans.length?`ملفات غير مرتبطة ظاهرياً (قد تكون مقصودة): ${g.orphans.slice(0,8).join('، ')}${g.orphans.length>8?'…':''}.`:'لم تُكتشف ملفات يتيمة وفق قواعد الرسم الحالية.'];
}
