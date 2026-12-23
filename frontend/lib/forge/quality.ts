// Forge Quality Gate: explainable heuristics and safe proposal validation; no claim of executing a build.
import {SFile,FileChange,SENSITIVE_RE} from './core';
import {analyzeProject} from './analyze';
import {buildProjectGraph} from './graph';
export type QualityMetric={id:string;label:string;score:number;weight:number;detail:string};
export type QualityReport={score:number;grade:'ممتاز'|'جيد'|'يحتاج تحسيناً'|'حرج';metrics:QualityMetric[];issueCounts:{error:number;warn:number;info:number};missingReferences:number;orphanFiles:number};
const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n)));
export function evaluateProject(files:SFile[],entry=''):QualityReport{
 const issues=analyzeProject(files),graph=buildProjectGraph(files,entry);const error=issues.filter(x=>x.sev==='error').length,warn=issues.filter(x=>x.sev==='warn').length,info=issues.filter(x=>x.sev==='info').length;
 const metrics:QualityMetric[]=[
  {id:'correctness',label:'السلامة البنيوية',weight:35,score:clamp(100-error*18-warn*3),detail:`${error} أخطاء و${warn} تحذيرات من المحلل الساكن`},
  {id:'links',label:'ترابط الملفات',weight:20,score:clamp(100-graph.missing.length*22),detail:`${graph.missing.length} مراجع محلية غير محلولة`},
  {id:'accessibility',label:'إمكانية الوصول',weight:15,score:clamp(100-issues.filter(x=>/تسمية|alt|اسم قابل|تسلسل العناوين/.test(x.title)).length*12),detail:'مؤشرات HTML المتاحة محلياً فقط'},
  {id:'maintainability',label:'قابلية الصيانة',weight:15,score:clamp(100-info*2-Math.max(0,graph.orphans.length-2)*4),detail:`${graph.orphans.length} ملفات غير مرتبطة ظاهرياً؛ ليست بالضرورة مشكلة`},
  {id:'size',label:'حجم المشروع',weight:15,score:clamp(100-Math.max(0,files.reduce((n,f)=>n+(f.kind==='bin'?f.data.length*.75:f.data.length),0)-2_000_000)/100_000),detail:'مؤشر حجم تقريبي، وليس قياساً لسرعة التشغيل'}
 ];
 const score=Math.round(metrics.reduce((n,m)=>n+m.score*m.weight,0)/metrics.reduce((n,m)=>n+m.weight,0));
 return {score,grade:score>=90?'ممتاز':score>=75?'جيد':score>=50?'يحتاج تحسيناً':'حرج',metrics,issueCounts:{error,warn,info},missingReferences:graph.missing.length,orphanFiles:graph.orphans.length};
}
export type ChangeValidation={ok:boolean;blocked:string[];warnings:string[];beforeErrors:number;afterErrors:number;newErrors:string[]};
export function validateChanges(files:SFile[],changes:FileChange[]):ChangeValidation{
 const current=new Map(files.map(f=>[f.path,f]));const blocked:string[]=[],warnings:string[]=[],seen=new Set<string>();
 for(const c of changes){const f=current.get(c.path);if(seen.has(c.path))blocked.push(`${c.path}: الاقتراح يحتوي أكثر من تغيير للمسار نفسه.`);seen.add(c.path);if(f?.kind==='bin')blocked.push(`${c.path}: لا يمكن استبدال ملف ثنائي بتغيير نصي من بوابة الاعتماد.`);if((f?.kind==='text'?f.data:null)!==c.before)blocked.push(`${c.path}: الملف تغيّر منذ إنشاء الاقتراح.`);
  if(SENSITIVE_RE.test(c.path))blocked.push(`${c.path}: ملف حساس؛ لا يُسمح بتعديله من بوابة الاعتماد العامة.`);
  if(c.path.split('/').some(p=>p==='..')||c.path.startsWith('/'))blocked.push(`${c.path}: مسار غير آمن.`);
 }
 const selected=changes.filter(c=>!blocked.some(b=>b.startsWith(c.path+':')));const next=current;
 for(const c of selected)next.set(c.path,{path:c.path,kind:'text',data:c.after});
 const beforeErrors=analyzeProject(files).filter(i=>i.sev==='error').length;
 const afterFiles=[...next.values()];const afterErrors=analyzeProject(afterFiles).filter(i=>i.sev==='error').length;
 const baseline=new Set(analyzeProject(files).filter(i=>i.sev==='error').map(i=>`${i.file}|${i.title}`));
 const newErrors=analyzeProject(afterFiles).filter(i=>i.sev==='error'&&!baseline.has(`${i.file}|${i.title}`)).map(i=>`${i.file}:${i.line} — ${i.title}`);
 if(newErrors.length)blocked.push(...newErrors.map(x=>'خطأ جديد بعد التعديل: '+x));
 if(afterErrors>beforeErrors)blocked.push(`زاد عدد الأخطاء من ${beforeErrors} إلى ${afterErrors}.`);
 if(afterErrors>0&&afterErrors<=beforeErrors)warnings.push(`بقي ${afterErrors} خطأ موجوداً؛ لم يزد عدد الأخطاء.`);
 if(changes.some(c=>c.after.length>1_000_000))warnings.push('هناك ملف يتجاوز مليون حرف؛ راجع أثره على الذاكرة والأداء.');
 return {ok:blocked.length===0,blocked,warnings,beforeErrors,afterErrors,newErrors};
}
