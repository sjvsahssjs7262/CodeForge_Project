// Forge Smart Error Detector: static analysis for HTML, CSS, JS and JSON. Runs locally in the browser.
import {SFile,ext,isHtml,lineIndex,resolvePath} from './core';
export type Issue={id:string;file:string;line:number;sev:'error'|'warn'|'info';title:string;cause:string;fix:string;auto?:{label:string;apply:(src:string)=>string}};

type Scan={line:number;msg:string}|null;
// Bracket matcher that is aware of strings and comments; used to locate the line of a syntax problem.
export function bracketScan(src:string,mode:'js'|'css'):Scan{
  const st:{c:string;line:number}[]=[];const pairs:Record<string,string>={')':'(',']':'[','}':'{'};let line=1,i=0;
  while(i<src.length){const c=src[i],n=src[i+1];
    if(c==='\n'){line++;i++;continue;}
    if(c==='/'&&n==='*'){const e=src.indexOf('*/',i+2);if(e===-1)return {line,msg:'تعليق /* لم يُغلق'};line+=src.slice(i,e).split('\n').length-1;i=e+2;continue;}
    if(mode==='js'&&c==='/'&&n==='/'){const e=src.indexOf('\n',i);i=e===-1?src.length:e;continue;}
    if(c==='"'||c==="'"||(mode==='js'&&c==='`')){const q=c,start=line;i++;while(i<src.length&&src[i]!==q){if(src[i]==='\\')i++;if(src[i]==='\n'){line++;if(q!=='`')return {line:start,msg:'نص بين علامات اقتباس لم يُغلق'};}i++;}if(i>=src.length)return {line:start,msg:'نص بين علامات اقتباس لم يُغلق'};i++;continue;}
    if('([{'.includes(c))st.push({c,line});
    else if(')]}'.includes(c)){const t=st.pop();if(!t)return {line,msg:`قوس إغلاق «${c}» زائد`};if(t.c!==pairs[c])return {line,msg:`القوس «${c}» لا يطابق «${t.c}» المفتوح في السطر ${t.line}`};}
    i++;}
  const t=st[st.length-1];return t?{line:t.line,msg:`القوس «${t.c}» المفتوح هنا لم يُغلق`}:null;
}
const JS_MSG:[RegExp,string,string][]=[
  [/Unexpected end of input/i,'انتهى الكود قبل إغلاق قوس أو كتلة.','أضف القوس أو } الناقص (راجع موضع القوس غير المغلق).'],
  [/Invalid or unexpected token/i,'رمز غير صالح، غالباً علامة اقتباس غير مغلقة أو حرف غريب منسوخ.','أغلق علامة الاقتباس أو احذف الحرف الغريب.'],
  [/Unexpected identifier/i,'اسم ظهر في مكان غير متوقع، غالباً فاصلة أو فاصلة منقوطة ناقصة قبله.','أضف الفاصلة أو ; في السطر السابق.'],
  [/missing \) after argument list/i,'قوس ) أو فاصلة ناقصة داخل استدعاء دالة.','راجع الاستدعاء وأغلق القوس أو افصل المعاملات بفاصلة.'],
  [/Unexpected token/i,'رمز غير متوقع في هذا الموضع.','راجع السطر المحدد: قد يكون قوساً زائداً أو عاملاً ناقصاً.'],
  [/Unexpected string/i,'نص ظهر في مكان غير متوقع، غالباً فاصلة ناقصة بين عنصرين.','أضف الفاصلة أو العامل المفقود.'],
  [/Identifier .* has already been declared/i,'تم تعريف المتغير نفسه مرتين بـ let/const.','أعد تسمية أحد المتغيرين أو احذف التعريف المكرر.']];
function jsSyntax(src:string):{msg:string;cause:string;fix:string;line:number}|null{
  const blank=(m:string)=>m.replace(/[^\n]/g,' ');
  const code=src.replace(/^\s*import\s[^;'"]*?from\s*['"][^'"]+['"];?/gm,blank).replace(/^\s*import\s*['"][^'"]+['"];?/gm,blank).replace(/^(\s*)export\s+default\s+/gm,'$1void ').replace(/^(\s*)export\s+/gm,'$1');
  try{new Function(code);return null;}catch(e){const msg=e instanceof Error?e.message:String(e);if(/await|import\.meta/.test(msg))return null;
    const hit=JS_MSG.find(x=>x[0].test(msg));const b=bracketScan(code,'js');
    return {msg,cause:(b?b.msg+'. ':'')+(hit?hit[1]:'خطأ في بنية الجافاسكربت.'),fix:hit?hit[2]:'راجع الأسطر قرب الموضع المحدد.',line:b?b.line:1};}
}
const VOID=new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const OPTIONAL=new Set('p li td th tr dt dd option thead tbody tfoot head body html colgroup'.split(' '));

function htmlIssues(f:SFile,all:SFile[],out:Issue[]){
  const src=f.data,L=lineIndex(src),push=(i:Partial<Issue>&{title:string;cause:string;fix:string})=>out.push({id:f.path+':'+out.length,file:f.path,line:1,sev:'warn',...i});
  const hasArabic=/[\u0600-\u06FF]/.test(src);const headInsert=(tag:string)=>(s:string)=>/<head[^>]*>/i.test(s)?s.replace(/<head([^>]*)>/i,(_m,a)=>`<head${a}>\n  ${tag}`):s;
  if(!/^\s*<!doctype\s+html/i.test(src))push({title:'لا يوجد <!doctype html>',cause:'بدون إعلان نوع المستند يعمل المتصفح بوضع التوافق (Quirks) وقد تتغير القياسات والتنسيق.',fix:'أضف <!doctype html> في أول الملف.',auto:{label:'إضافة doctype',apply:s=>'<!doctype html>\n'+s}});
  if(/<html\b/i.test(src)&&!/<html[^>]*\blang=/i.test(src))push({line:L(src.search(/<html\b/i)),title:'الوسم html بلا lang',cause:'قارئات الشاشة ومحركات البحث تحتاج لغة الصفحة.',fix:`أضف lang="${hasArabic?'ar':'en'}".`,auto:{label:'إضافة lang',apply:s=>s.replace(/<html\b/i,`<html lang="${hasArabic?'ar':'en'}"`)}});
  if(/<head/i.test(src)){
    if(!/<meta[^>]*charset/i.test(src))push({sev:'error',title:'ترميز الأحرف غير معرّف',cause:'بدون charset قد تظهر الحروف العربية رموزاً مشوهة.',fix:'أضف <meta charset="UTF-8"> داخل head.',auto:{label:'إضافة charset',apply:headInsert('<meta charset="UTF-8">')}});
    if(!/<meta[^>]*name=["']viewport/i.test(src))push({title:'لا يوجد meta viewport',cause:'على الجوال تُعرض الصفحة بعرض سطح المكتب مصغّرة.',fix:'أضف meta viewport.',auto:{label:'إضافة viewport',apply:headInsert('<meta name="viewport" content="width=device-width, initial-scale=1.0">')}});
    if(!/<title\b/i.test(src))push({title:'الصفحة بلا <title>',cause:'العنوان يظهر في التبويب ونتائج البحث.',fix:'أضف عنواناً وصفياً.',auto:{label:'إضافة title',apply:headInsert('<title>صفحة جديدة</title>')}});
    if(!/<meta[^>]*name=["']description/i.test(src))push({sev:'info',title:'لا يوجد meta description',cause:'يحسّن وصف الصفحة ظهورها في محركات البحث.',fix:'أضف وصفاً من 120–160 حرفاً.',auto:{label:'إضافة وصف',apply:headInsert('<meta name="description" content="وصف مختصر للصفحة">')}});
  }
  // tag balance
  const stack:{t:string;line:number}[]=[];const re=/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;let m:RegExpExecArray|null;let reported=0;
  while((m=re.exec(src))){
    if(m[1]){const body=m[0].replace(/^<[^>]*>/,'').replace(/<\/(script|style)\s*>$/i,'');const at=L(m.index);
      if(m[1].toLowerCase()==='script'&&!/\bsrc=|type=["'](?!module|text\/javascript)/i.test(m[0].slice(0,m[0].indexOf('>')))){const e=jsSyntax(body);if(e)push({sev:'error',line:at+e.line-1,title:'خطأ في جافاسكربت داخل الصفحة',cause:e.cause,fix:e.fix});}
      if(m[1].toLowerCase()==='style'){const b=bracketScan(body,'css');if(b)push({sev:'error',line:at+b.line-1,title:'خطأ في CSS داخل الصفحة',cause:b.msg,fix:'أغلق القوس أو الاقتباس الناقص.'});}
      continue;}
    if(!m[3])continue;const tag=m[3].toLowerCase();
    if(m[2]){let k=stack.length-1;while(k>=0&&stack[k].t!==tag)k--;
      if(k<0){if(reported++<8)push({sev:'error',line:L(m.index),title:`وسم إغلاق زائد </${tag}>`,cause:'لا يوجد وسم مفتوح مطابق له.',fix:'احذف هذا الوسم أو أضف وسم الفتح المناسب.'});continue;}
      for(let j=stack.length-1;j>k;j--)if(!OPTIONAL.has(stack[j].t)&&reported++<8)push({sev:'error',line:stack[j].line,title:`وسم <${stack[j].t}> غير مُغلق`,cause:`وُجد </${tag}> قبل إغلاق <${stack[j].t}>.`,fix:`أضف </${stack[j].t}> قبل </${tag}>.`});
      stack.length=k;}
    else if(!VOID.has(tag)&&!/\/\s*$/.test(m[4]))stack.push({t:tag,line:L(m.index)});
  }
  for(const s of stack)if(!OPTIONAL.has(s.t)&&reported++<8)push({sev:'error',line:s.line,title:`وسم <${s.t}> غير مُغلق`,cause:'وصل الملف إلى نهايته دون إغلاقه، فيبتلع المحتوى التالي ويكسر التخطيط.',fix:`أضف </${s.t}> في المكان المناسب.`});
  // duplicate ids
  const ids=new Map<string,number>();for(const x of src.matchAll(/<[a-z][^>]*\sid=["']([^"']+)["']/gi)){const id=x[1];if(ids.has(id))push({sev:'error',line:L(x.index||0),title:`المعرّف id="${id}" مكرر`,cause:'يجب أن يكون id فريداً؛ التكرار يجعل getElementById وروابط # تستهدف العنصر الأول فقط.',fix:'أعد تسمية أحد العناصر أو استخدم class.'});else ids.set(id,L(x.index||0));}
  // images without alt
  const noAlt=[...src.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/gi)];
  if(noAlt.length)push({line:L(noAlt[0].index||0),title:`${noAlt.length} صور بدون alt`,cause:'قارئات الشاشة لا تستطيع وصف الصورة، ويُضعف ذلك السيو.',fix:'أضف alt وصفياً، أو alt="" للصور الزخرفية.',auto:{label:'إضافة alt فارغ',apply:s=>s.replace(/<img\b(?![^>]*\balt=)([^>]*?)(\/?)>/gi,'<img$1 alt=""$2>')}});
  // iframes without a title
  const noFrameTitle=[...src.matchAll(/<iframe\b(?![^>]*\btitle=)[^>]*>/gi)];
  if(noFrameTitle.length)push({line:L(noFrameTitle[0].index||0),title:`${noFrameTitle.length} إطار iframe بدون title`,cause:'قارئات الشاشة تحتاج عنواناً يصف محتوى الإطار.',fix:'أضف title وصفياً لكل iframe.'});
  // placeholder links
  const hashLinks=[...src.matchAll(/<a\b[^>]*\bhref=["']#["'][^>]*>/gi)];
  if(hashLinks.length)push({sev:'info',line:L(hashLinks[0].index||0),title:`${hashLinks.length} روابط وجهتها # فارغة`,cause:'الرابط # يعيد المستخدم لأعلى الصفحة ولا يؤدي وظيفة حقيقية، وغالباً هو بقايا نموذج أولي.',fix:'ضع الوجهة الحقيقية، أو استخدم button إذا كان المطلوب تنفيذ إجراء.'});
  // mixed content (insecure http resources)
  const mixed=[...src.matchAll(/<(?:img|script|iframe|source|video|audio|link)\b[^>]*\b(?:src|href)=["']http:\/\/(?!localhost|127\.0\.0\.1)[^"']*["']/gi)];
  if(mixed.length)push({line:L(mixed[0].index||0),title:`${mixed.length} مورد يُحمَّل عبر http غير آمن`,cause:'المتصفحات تحجب غالباً الموارد غير المشفّرة داخل الصفحات المنشورة على https، فيختفي جزء من الصفحة.',fix:'غيّر الرابط إلى https:// إن كان المصدر يدعمه.'});
  // images without any size hint (layout shift)
  const noDim=[...src.matchAll(/<img\b(?![^>]*\bwidth=)(?![^>]*\bheight=)[^>]*>/gi)].filter(x=>!/\bstyle=["'][^"']*(?:width|height|aspect-ratio)/i.test(x[0]));
  if(noDim.length)push({sev:'info',line:L(noDim[0].index||0),title:`${noDim.length} صور بلا width/height`,cause:'عند عدم تحديد الأبعاد (في HTML أو CSS) قد تقفز الصفحة أثناء تحميل الصورة (Layout Shift).',fix:'أضف width وheight للصورة أو حدّد الأبعاد في CSS (مثل aspect-ratio). تجاهل هذا التنبيه إن كانت الأبعاد محددة في ملف CSS.'});
  // Accessible names for interactive controls.
  const labels=new Set([...src.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["']/gi)].map(x=>x[1]));
  for(const x of src.matchAll(/<input\b([^>]*)>/gi)){
    const a=x[1],type=(a.match(/\btype=["']([^"']+)["']/i)||[])[1]?.toLowerCase()||'text';
    if(['hidden','submit','reset','button','image'].includes(type))continue;
    const id=(a.match(/\bid=["']([^"']+)["']/i)||[])[1];
    if(!/\baria-label(?:ledby)?=|\btitle=/.test(a)&&!(id&&labels.has(id))&&!/<label\b[^>]*>[\s\S]*?<input\b/i.test(src))
      push({line:L(x.index||0),title:'حقل إدخال بلا تسمية واضحة',cause:'قارئات الشاشة تحتاج اسماً يحدد وظيفة الحقل، ولا يكفي الاعتماد على placeholder.',fix:'أضف label مرتبطاً بـ for/id أو aria-label مناسباً.'});
  }
  for(const x of src.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button\s*>/gi)){
    const attrs=x[1],body=x[2].replace(/<[^>]+>/g,'').replace(/&nbsp;|&#160;/gi,' ').trim();
    if(!body&&!/\baria-label=|\btitle=/.test(attrs)&&!/<img\b[^>]*\balt=["'][^"']+/.test(x[2]))
      push({line:L(x.index||0),title:'زر بلا اسم قابل للقراءة',cause:'قد يظهر الزر فارغاً لقارئات الشاشة أو عند استخدام التنقل الصوتي.',fix:'أضف نصاً واضحاً أو aria-label يصف الإجراء.'});
  }
  for(const x of src.matchAll(/<a\b([^>]*\bhref=[^>]*)>([\s\S]*?)<\/a\s*>/gi)){
    const attrs=x[1],body=x[2].replace(/<[^>]+>/g,'').trim();
    if(!body&&!/\baria-label=|\btitle=/.test(attrs)&&!/<img\b[^>]*\balt=["'][^"']+/.test(x[2]))
      push({line:L(x.index||0),title:'رابط بلا اسم واضح',cause:'الرابط الفارغ لا يوضح وجهته لمستخدمي قارئات الشاشة.',fix:'أضف نصاً وصفياً أو aria-label، مع alt للصورة إن وجدت.'});
  }
  for(const x of src.matchAll(/<a\b([^>]*\btarget=["']_blank["'][^>]*)>/gi)){
    if(!/\brel=["'][^"']*\bnoopener\b/i.test(x[1]))push({line:L(x.index||0),title:'رابط نافذة جديدة بلا noopener',cause:'فتح نافذة جديدة دون noopener قد يسمح للصفحة المقصودة بالوصول إلى window.opener.',fix:'أضف rel="noopener noreferrer" إلى الرابط.'});
  }
  const headings=[...src.matchAll(/<h([1-6])\b[^>]*>/gi)];let lastHeading=0;
  for(const h of headings){const level=Number(h[1]);if(lastHeading&&level>lastHeading+1){push({line:L(h.index||0),title:'تسلسل العناوين يقفز مستوى',cause:`انتقل التسلسل من H${lastHeading} إلى H${level}، ما يصعّب فهم بنية الصفحة.`,fix:'حافظ على تسلسل هرمي للعناوين دون تخطي مستوى.'});break;}lastHeading=level;}
  // missing local references
  const paths=new Set(all.map(x=>x.path));
  for(const x of src.matchAll(/<(link|script|img|source|video|audio)\b[^>]*?\b(href|src)=(["'])(.*?)\3/gi)){const p=resolvePath(f.path,x[4]);if(p&&!paths.has(p)&&ext(p)!==''&&!(x[1].toLowerCase()==='link'&&!/stylesheet|icon/i.test(x[0])))push({sev:'error',line:L(x.index||0),title:`الملف غير موجود: ${x[4]}`,cause:`المسار يشير إلى «${p}» وهو غير موجود في المشروع (انتبه لحالة الأحرف والمجلدات).`,fix:'صحّح المسار أو أنشئ الملف أو ارفعه.'});}
  for(const x of src.matchAll(/<a\b[^>]*\bhref=(["'])(.*?)\1/gi)){const p=resolvePath(f.path,x[2]);if(p&&isHtml(p)&&!paths.has(p))push({line:L(x.index||0),title:`رابط لصفحة غير موجودة: ${x[2]}`,cause:`الصفحة «${p}» غير موجودة في المشروع.`,fix:'أنشئ الصفحة أو صحّح الرابط.'});}
}
function cssIssues(f:SFile,all:SFile[],out:Issue[]){
  const b=bracketScan(f.data,'css');if(b)out.push({id:f.path+':css',file:f.path,line:b.line,sev:'error',title:'خطأ في بنية CSS',cause:b.msg+'. الأقواس غير المتوازنة تُلغي كل القواعد بعد الموضع.',fix:'أضف } أو أغلق الاقتباس الناقص.'});
  const L=lineIndex(f.data);const paths=new Set(all.map(x=>x.path));
  for(const x of f.data.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gi)){const p=resolvePath(f.path,x[2]);if(p&&!paths.has(p))out.push({id:f.path+':u'+x.index,file:f.path,line:L(x.index||0),sev:'warn',title:`ملف غير موجود: ${x[2]}`,cause:`الخلفية أو الخط يشير إلى «${p}».`,fix:'صحّح المسار نسبةً إلى ملف CSS.'});}
  const bad=[...f.data.matchAll(/:[ \t]*[^;{}\n,]+\n\s*[a-z-]+\s*:\s*[^;{}\n]+;/gi)];
  if(bad.length&&!b)out.push({id:f.path+':semi',file:f.path,line:L(bad[0].index||0),sev:'warn',title:'فاصلة منقوطة ناقصة على الأرجح',cause:'خاصية انتهت بلا ; قبل الخاصية التالية فيُتجاهل التصريحان معاً.',fix:'أضف ; في نهاية السطر.'});
}
function jsonIssues(f:SFile,out:Issue[]){
  try{JSON.parse(f.data);}catch(e){const msg=e instanceof Error?e.message:'';const pos=Number((msg.match(/position (\d+)/)||[])[1]);const lm=msg.match(/line (\d+)/);const line=lm?Number(lm[1]):Number.isFinite(pos)?lineIndex(f.data)(pos):1;
    const trailing=/,\s*[}\]]/.test(f.data);const single=/'[^']*'\s*:/.test(f.data);const comments=/^\s*\/\//m.test(f.data);
    out.push({id:f.path+':json',file:f.path,line,sev:'error',title:'JSON غير صالح',cause:(trailing?'توجد فاصلة زائدة قبل } أو ]. ':'')+(single?'JSON يتطلب علامات اقتباس مزدوجة "" للمفاتيح والنصوص. ':'')+(comments?'JSON لا يدعم التعليقات. ':'')+`رسالة المحلل: ${msg}`,fix:trailing?'احذف الفاصلة الزائدة (يوجد إصلاح تلقائي).':'راجع السطر المحدد وصحّح الصياغة.',auto:trailing?{label:'حذف الفواصل الزائدة',apply:s=>s.replace(/,(\s*[}\]])/g,'$1')}:undefined});}
}
function jsIssues(f:SFile,all:SFile[],out:Issue[]){
  const e=jsSyntax(f.data);if(e)out.push({id:f.path+':syn',file:f.path,line:e.line,sev:'error',title:'خطأ في بنية جافاسكربت',cause:e.cause+` (${e.msg})`,fix:e.fix});
  const L=lineIndex(f.data);const htmlIds=new Set(all.filter(x=>isHtml(x.path)).flatMap(x=>[...x.data.matchAll(/\sid=["']([^"']+)["']/gi)].map(y=>y[1])));
  if(htmlIds.size)for(const x of f.data.matchAll(/getElementById\(\s*["']([^"']+)["']\s*\)/g))if(!htmlIds.has(x[1]))out.push({id:f.path+':id'+x.index,file:f.path,line:L(x.index||0),sev:'warn',title:`العنصر #${x[1]} غير موجود في أي صفحة`,cause:'getElementById سيعيد null وأي استخدام له يرمي TypeError وقت التشغيل.',fix:`أضف id="${x[1]}" لعنصر في HTML أو صحّح الاسم.`});
  const ev=f.data.match(/\beval\s*\(/);if(ev)out.push({id:f.path+':eval',file:f.path,line:L(ev.index||0),sev:'warn',title:'استخدام eval',cause:'eval ينفّذ نصوصاً كأكواد ويفتح باب حقن الأكواد.',fix:'استبدله بـ JSON.parse أو دوال صريحة.'});
  const dw=f.data.match(/\bdocument\.write(?:ln)?\s*\(/);if(dw)out.push({id:f.path+':dw',file:f.path,line:L(dw.index||0),sev:'warn',title:'استخدام document.write',cause:'document.write قد يمسح الصفحة إذا نُفّذ بعد اكتمال تحميلها، ويبطّئ العرض، ويحجبه المتصفح في بعض الحالات.',fix:'استبدله بـ createElement وappendChild أو textContent.'});
  const ih=[...f.data.matchAll(/\.innerHTML\s*\+?=\s*[^;\n]*(?:\+|\$\{)/g)];if(ih.length)out.push({id:f.path+':ih',file:f.path,line:L(ih[0].index||0),sev:'warn',title:`${ih.length} إسناد innerHTML يدمج متغيرات`,cause:'دمج نص غير موثوق (مدخلات المستخدم مثلاً) داخل innerHTML يفتح باب حقن أكواد (XSS).',fix:'استخدم textContent للنصوص، أو createElement لبناء العناصر.'});
  const cl=[...f.data.matchAll(/^\s*console\.log\(/gm)];if(cl.length>3)out.push({id:f.path+':log',file:f.path,line:L(cl[0].index||0),sev:'info',title:`${cl.length} استدعاءات console.log`,cause:'طباعة التصحيح تبقى في النسخة النهائية.',fix:'احذفها قبل النشر (أداة «تنظيف JS» تفعل ذلك).'});
}
export function analyzeProject(files:SFile[]):Issue[]{
  const out:Issue[]=[];
  for(const f of files){if(f.kind!=='text')continue;const e=ext(f.path);
    if(isHtml(f.path))htmlIssues(f,files,out);else if(e==='css')cssIssues(f,files,out);else if(e==='json'||e==='webmanifest')jsonIssues(f,out);else if(['js','mjs','cjs'].includes(e))jsIssues(f,files,out);}
  const rank={error:0,warn:1,info:2};return out.sort((a,b)=>rank[a.sev]-rank[b.sev]||a.file.localeCompare(b.file)||a.line-b.line);
}
