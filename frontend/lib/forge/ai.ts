// Forge AI: a local, rule-based project assistant. It reads the real project (no external AI service) to explain, diagnose and suggest.
import {SFile,ext,isHtml,lineIndex} from './core';
import {Issue,analyzeProject} from './analyze';
import {buildProjectGraph,describeProjectGraph} from './graph';
import {evaluateProject} from './quality';

export const norm=(s:string)=>s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const uniq=<T,>(a:T[])=>[...new Set(a)];
const kb=(n:number)=>n<1024?`${n}B`:`${(n/1024).toFixed(1)}KB`;

export function detectKind(files:SFile[]){
  const pkg=files.find(f=>f.path==='package.json');
  if(pkg){try{const j=JSON.parse(pkg.data);const d={...j.dependencies,...j.devDependencies};return d.next?'Next.js':d.vite?'Vite':d.react?'React':d.vue?'Vue':'Node.js / npm';}catch{return 'package.json غير صالح';}}
  if(files.some(f=>ext(f.path)==='py'))return 'Python';
  return files.some(f=>isHtml(f.path))?'HTML / CSS / JavaScript':'مشروع ملفات عام';
}
export function jsFunctions(src:string){
  const names=[...src.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(m=>m[1]);
  return uniq([...names,...[...src.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/g)].map(m=>m[1])]);
}
export function explainFile(f:SFile):string[]{
  if(f.kind!=='text')return [`«${f.path}» ملف ثنائي (${kb(f.data.length*0.75)}). يُستخدم كأصل ثابت كصورة أو خط ويُحمَّل عبر مسار نسبي.`];
  const s=f.data,e=ext(f.path),lines=s.split('\n').length,out:string[]=[`«${f.path}» — ${lines} سطراً، ${kb(s.length)}.`];
  if(isHtml(f.path)){
    const title=(s.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1];const hs=[...s.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi)].map(m=>m[2].replace(/<[^>]+>/g,'').trim()).filter(Boolean);
    const cnt=(t:string)=>(s.match(new RegExp('<'+t+'\\b','gi'))||[]).length;
    out.push(`صفحة HTML${title?` بعنوان «${title.trim()}»`:' بدون عنوان'}.`);
    if(hs.length)out.push('أبرز العناوين: '+hs.slice(0,6).join(' · '));
    out.push(`تحتوي ${cnt('form')} نموذجاً، ${cnt('img')} صورة، ${cnt('a')} رابطاً، ${cnt('button')} زراً، ${cnt('section')} قسماً.`);
    const css=[...s.matchAll(/<link[^>]*href=["']([^"']+\.css)["']/gi)].map(m=>m[1]),js=[...s.matchAll(/<script[^>]*src=["']([^"']+)["']/gi)].map(m=>m[1]);
    if(css.length||js.length)out.push('تعتمد على: '+[...css,...js].join('، ')+'.');
    if(/<style/i.test(s))out.push('تحوي أنماط CSS مدمجة؛ انقلها إلى ملف مستقل إذا كبرت.');
    if(/<script(?![^>]*src)/i.test(s))out.push('تحوي سكربتاً مدمجاً يعمل عند تحميل الصفحة.');
  }else if(e==='css'){
    const rules=(s.match(/\{/g)||[]).length,vars=uniq([...s.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1])),mq=(s.match(/@media/g)||[]).length,cols=uniq(s.match(/#[0-9a-fA-F]{3,8}\b/g)||[]);
    out.push(`ورقة أنماط بـ ${rules} كتلة، ${mq} استعلام media${mq?'':' (لا يوجد تجاوب مع الشاشات)'}.`);
    if(vars.length)out.push('متغيرات: '+vars.slice(0,8).join('، '));
    if(cols.length)out.push(`${cols.length} لوناً مستخدماً، أبرزها ${cols.slice(0,5).join(' ')}.`);
    if(/display\s*:\s*(grid|flex)/.test(s))out.push('تستخدم Flexbox/Grid للتخطيط.');
  }else if(['js','mjs','cjs','jsx','ts','tsx'].includes(e)){
    const fns=jsFunctions(s),ev=uniq([...s.matchAll(/addEventListener\(\s*["'](\w+)["']/g)].map(m=>m[1])),ids=uniq([...s.matchAll(/getElementById\(\s*["']([^"']+)["']/g)].map(m=>m[1])),qs=(s.match(/querySelector(All)?\(/g)||[]).length;
    out.push(fns.length?`تعرّف ${fns.length} دالة: ${fns.slice(0,8).join('، ')}.`:'لا توجد دوال مسمّاة؛ الكود يُنفَّذ مباشرة.');
    if(ev.length)out.push('تستمع للأحداث: '+ev.join('، ')+'.');
    if(ids.length||qs)out.push(`تتحكم بعناصر الصفحة (${ids.length?'ids: '+ids.slice(0,6).join('، '):''}${qs?` ، ${qs} استعلام selector`:''}).`);
    if(/\bfetch\(/.test(s))out.push('تُجري طلبات شبكة عبر fetch.');
    if(/localStorage|sessionStorage/.test(s))out.push('تحفظ بيانات في تخزين المتصفح.');
  }else if(e==='json'){try{const j=JSON.parse(s);out.push(Array.isArray(j)?`مصفوفة من ${j.length} عنصراً.`:`كائن مفاتيحه: ${Object.keys(j).slice(0,10).join('، ')}.`);}catch{out.push('JSON غير صالح — افتح كاشف الأخطاء.');}}
  return out;
}
export function explainProject(files:SFile[],entry:string):string[]{
  const by:Record<string,number>={};files.forEach(f=>{const e=ext(f.path)||'أخرى';by[e]=(by[e]||0)+1;});
  const total=files.reduce((n,f)=>n+(f.kind==='text'?f.data.length:f.data.length*0.75),0);const issues=analyzeProject(files);
  const folders=uniq(files.filter(f=>f.path.includes('/')).map(f=>f.path.split('/')[0]));
  const out=[`النوع: ${detectKind(files)} — ${files.length} ملفاً بحجم ${kb(total)}، ملف البداية «${entry||'غير محدد'}».`,'التوزيع: '+Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${v}×${k}`).join('، ')+'.'];
  if(folders.length)out.push('المجلدات: '+folders.join('، ')+'.');
  const pages=files.filter(f=>isHtml(f.path));if(pages.length>1)out.push('الصفحات: '+pages.map(p=>p.path).join('، ')+'.');
  const er=issues.filter(i=>i.sev==='error').length,wr=issues.filter(i=>i.sev==='warn').length;
  out.push(er?`⚠️ يوجد ${er} خطأ و${wr} تحذير — افتح «كاشف الأخطاء».`:wr?`لا أخطاء حرجة، و${wr} تحذيراً قابلاً للتحسين.`:'✅ لم أجد أخطاء أو تحذيرات.');
  return out;
}
export function suggest(files:SFile[],issues:Issue[]=analyzeProject(files)):string[]{
  const out:string[]=[];const all=files.filter(f=>f.kind==='text').map(f=>f.data).join('\n');const html=files.filter(f=>isHtml(f.path));
  if(issues.some(i=>i.auto))out.push(`يوجد ${issues.filter(i=>i.auto).length} مشكلة قابلة للإصلاح تلقائياً: اكتب في «مطوّر المشروع» ← أصلح كل المشاكل.`);
  if(html.length&&!/@media/.test(all))out.push('لا توجد استعلامات @media: أضف نقاط كسر للجوال (مثلاً 768px) أو اطلب «اجعل الصفحة متجاوبة».');
  if(html.length&&!/prefers-color-scheme|data-theme|dark/i.test(all))out.push('لا يوجد وضع داكن: اطلب «أضف وضعاً داكناً».');
  if(html.some(h=>/<style[\s\S]{2500,}<\/style>/i.test(h.data)))out.push('أنماط CSS المدمجة كبيرة: انقلها إلى ملف style.css لسهولة الصيانة والتخزين المؤقت.');
  if(html.some(h=>/<script(?![^>]*src)[^>]*>[\s\S]{2500,}<\/script>/i.test(h.data)))out.push('السكربت المدمج كبير: انقله إلى ملف app.js.');
  if(html.some(h=>!/<(nav|header)\b/i.test(h.data)))out.push('بعض الصفحات بلا شريط تنقل (nav/header) واضح.');
  if(html.some(h=>!/<main\b/i.test(h.data)))out.push('استخدم <main> و<header> و<footer> لبنية دلالية أفضل لقارئات الشاشة والسيو.');
  if(/!important/.test(all)&&(all.match(/!important/g)||[]).length>5)out.push('استخدام كثير لـ !important يدل على تعارض في الأولويات؛ بسّط المحددات.');
  if(/\bvar\s+\w/.test(all))out.push('استبدل var بـ let/const لتفادي أخطاء النطاق.');
  if(/<button(?![^>]*\btype=)/i.test(all)&&/<form/i.test(all))out.push('الأزرار داخل النماذج بلا type؛ حدّد type="button" أو "submit" صراحة.');
  const big=files.filter(f=>f.kind==='bin'&&f.data.length*0.75>500*1024);if(big.length)out.push(`${big.length} ملفات ثنائية أكبر من 500KB (${big[0].path}…) — اضغط الصور قبل النشر.`);
  if(!files.some(f=>/(^|\/)README/i.test(f.path)))out.push('أضف README.md يشرح المشروع وطريقة تشغيله.');
  return out.length?out:['المشروع بحالة جيدة — لا توجد اقتراحات عاجلة.'];
}
// Free-text routing for the "Forge AI" tab.
export function ask(q:string,files:SFile[],current:string,entry:string):string[]{
  const n=norm(q.trim());if(!n)return ['اكتب سؤالاً، مثل: اشرح المشروع، اشرح الملف، ما المشاكل؟، اقترح تحسينات، ماذا تفعل الدالة save؟'];
  const issues=analyzeProject(files);const cur=files.find(f=>f.path===current);
  const fn=n.match(/(?:دال[هة]|function|وظيف[هة])\s+([a-z_$][\w$]*)/i)||q.match(/\b([A-Za-z_$][\w$]*)\s*\(\s*\)/);
  if(fn){const name=fn[1];for(const f of files){if(f.kind!=='text')continue;const m=new RegExp('(?:function\\s+'+name+'\\s*\\(|(?:const|let|var)\\s+'+name+'\\s*=)').exec(f.data);if(m){const L=lineIndex(f.data)(m.index);const body=f.data.split('\n').slice(L-1,L+11).join('\n');const calls=files.reduce((c,x)=>c+(x.kind==='text'?(x.data.match(new RegExp('\\b'+name+'\\s*\\(','g'))||[]).length-1:0),0);
    const ops=[/fetch\(/.test(body)&&'تجلب بيانات من الشبكة',/innerHTML|textContent|appendChild|createElement/.test(body)&&'تعدّل محتوى الصفحة',/localStorage/.test(body)&&'تقرأ/تكتب في التخزين المحلي',/addEventListener/.test(body)&&'تربط أحداثاً',/return\b/.test(body)&&'تُرجع قيمة'].filter(Boolean);
    return [`«${name}» معرّفة في ${f.path} السطر ${L}، وتُستدعى ${Math.max(0,calls)} مرة في المشروع.`,ops.length?'ما تفعله ظاهرياً: '+ops.join('، ')+'.':'لم أستنتج أثراً واضحاً من أول أسطرها.','أول أسطرها:\n'+body];}}return [`لم أجد دالة باسم «${name}» في المشروع.`];}
  if(/(خريط|علاق|ارتباط).*(مشروع|ملف)|project graph|dependencies map/.test(n))return describeProjectGraph(buildProjectGraph(files,entry));
  if(/(جود|تقييم|قيم|quality|score|نقاط).*(مشروع|الكود|الكود|quality)?|^(تقييم الجودة|quality)$/.test(n)){const r=evaluateProject(files,entry);return [`تقييم Forge المحلي: ${r.score}/100 — ${r.grade}.`,`الأخطاء: ${r.issueCounts.error} · التحذيرات: ${r.issueCounts.warn} · الملاحظات: ${r.issueCounts.info}.`,...r.metrics.map(m=>`${m.label}: ${m.score}/100 (وزن ${m.weight}%) — ${m.detail}.`),'هذا تقييم استرشادي مبني على قواعد ساكنة؛ لا يشغّل البناء أو اختبارات المتصفح.'];}
  if(/(اشرح|وضح|ماذا يفعل|ما هذا|explain).*(مشروع|project|كل)|^(اشرح|وضح) (المشروع|لي المشروع)/.test(n)||/^(مشروع|project)$/.test(n))return [...explainProject(files,entry),...describeProjectGraph(buildProjectGraph(files,entry))];
  if(/(اشرح|وضح|ماذا يفعل|explain|ما هذا)/.test(n)&&cur)return explainFile(cur);
  if(/(مشاكل|مشكله|اخطاء|خطا|bug|error|issues|فحص)/.test(n)){if(!issues.length)return ['✅ لا توجد أخطاء أو تحذيرات.'];return [`وجدت ${issues.length} ملاحظة (${issues.filter(i=>i.sev==='error').length} أخطاء):`,...issues.slice(0,8).map(i=>`• ${i.file}:${i.line} — ${i.title}`),issues.length>8?'… والبقية في تبويب كاشف الأخطاء.':'للتفاصيل والإصلاح افتح تبويب «كاشف الأخطاء».'];}
  if(/(اقترح|تحسين|حسن|حسّن|نصيح|improve|suggest|optimi)/.test(n))return suggest(files,issues);
  if(/(اين|وين|ابحث|find|search)/.test(n)){const term=q.replace(/.*?(?:أين|اين|وين|ابحث عن|ابحث|find|search)\s*/i,'').trim();if(term.length>1){const hits:string[]=[];for(const f of files){if(f.kind!=='text')continue;f.data.split('\n').forEach((l,i)=>{if(hits.length<10&&l.toLowerCase().includes(term.toLowerCase()))hits.push(`${f.path}:${i+1}  ${l.trim().slice(0,80)}`);});}return hits.length?[`نتائج «${term}»:`,...hits]:[`لا توجد نتائج لـ «${term}».`];}}
  return ['لم أفهم السؤال تماماً. أستطيع: شرح المشروع أو الملف الحالي، شرح دالة («ماذا تفعل الدالة save؟»)، سرد المشاكل، اقتراح تحسينات، أو البحث («أين login»).','ولتعديل الملفات استخدم تبويب «مطوّر المشروع».'];
}
