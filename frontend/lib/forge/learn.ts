// Forge Learn content: lessons, starter templates and mini projects. Each item opens as a real project in Forge Studio.
export type LearnItem={id:string;kind:'lesson'|'template'|'mini';title:string;level:'مبتدئ'|'متوسط';desc:string;steps?:string[];files:Record<string,string>};
const doc=(title:string,head:string,body:string)=>`<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${title}</title>\n${head}</head>\n<body>\n${body}</body>\n</html>\n`;
const css=`:root{--bg:#f6f7f9;--ink:#16181d;--muted:#667085;--line:#e4e7ec;--accent:#0f766e}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,Tahoma,sans-serif;background:var(--bg);color:var(--ink);line-height:1.7}
.wrap{width:min(720px,calc(100% - 32px));margin:0 auto;padding:40px 0}
.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:24px}
button{min-height:44px;padding:0 18px;border:0;border-radius:10px;background:var(--accent);color:#fff;font:inherit;font-weight:600;cursor:pointer}
input{min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;font:inherit;width:100%}
`;
const link='  <link rel="stylesheet" href="style.css">\n';
export const LEARN:LearnItem[]=[
{id:'l-html',kind:'lesson',title:'بنية صفحة HTML',level:'مبتدئ',desc:'العناوين والفقرات والروابط والصور والقوائم في صفحة واحدة.',steps:['غيّر نص العنوان h1 وشاهد المعاينة فوراً.','أضف عنصراً جديداً في القائمة.','ضع صورة بالوسم img مع نص alt.'],files:{'index.html':doc('درس HTML','',`<!-- كل صفحة تبدأ بـ doctype وتضع محتواها المرئي داخل body -->\n<main>\n  <h1>عنوان رئيسي واحد في الصفحة</h1>\n  <p>الفقرة تُكتب بالوسم p، وهذا <a href="https://example.com">رابط</a>.</p>\n  <h2>قائمة</h2>\n  <ul>\n    <li>عنصر أول</li>\n    <li>عنصر ثانٍ</li>\n  </ul>\n  <img src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60'%3E%3Crect width='120' height='60' fill='%230f766e'/%3E%3C/svg%3E" alt="مستطيل أخضر" width="120" height="60">\n</main>\n`)}},
{id:'l-css',kind:'lesson',title:'Flexbox: ترتيب العناصر',level:'مبتدئ',desc:'توزيع البطاقات في صف يتحول إلى عمود على الجوال.',steps:['جرّب justify-content: space-between.','غيّر gap إلى 4px ثم 32px.','صغّر المعاينة إلى «جوال» وراقب flex-wrap.'],files:{'index.html':doc('درس Flexbox',link,`<div class="wrap"><div class="row"><div class="box">1</div><div class="box">2</div><div class="box">3</div></div></div>\n`),'style.css':css+`/* flex يرتب الأبناء في صف، وgap يضع مسافة بينهم */\n.row{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}\n.box{flex:1 1 160px;min-height:120px;display:grid;place-items:center;background:#fff;border:1px solid var(--line);border-radius:14px;font-size:32px}\n`}},
{id:'l-js',kind:'lesson',title:'JavaScript: الأحداث وتعديل الصفحة',level:'مبتدئ',desc:'اقرأ مدخلاً، استمع لنقرة، وحدّث النص.',steps:['أضف زراً يصفّر العداد.','اجعل الخطوة (+1) قابلة للتغيير.','افتح الأخطاء وانظر كيف يلتقط كاشف Forge خطأ في اسم id.'],files:{'index.html':doc('درس JavaScript',link,`<div class="wrap"><div class="card"><h1 id="n">0</h1><button id="inc">زِد</button></div></div>\n<script src="app.js"></script>\n`),'style.css':css,'app.js':`// 1) نجلب العناصر بالـ id\nconst out=document.getElementById('n');\nconst btn=document.getElementById('inc');\nlet count=0;\n// 2) نستمع للنقر ونحدّث النص\nbtn.addEventListener('click',()=>{\n  count++;\n  out.textContent=count;\n});\n`}},
{id:'l-form',kind:'lesson',title:'نموذج مع تحقق',level:'متوسط',desc:'التحقق من البريد وإظهار رسالة خطأ واضحة.',steps:['أضف حقل هاتف بشرط 10 أرقام.','اجعل الرسالة تختفي عند الكتابة.'],files:{'index.html':doc('درس النماذج',link,`<div class="wrap"><form id="f" class="card" novalidate><label for="e">البريد</label><input id="e" type="email"><p id="m" role="alert"></p><button>إرسال</button></form></div>\n<script src="app.js"></script>\n`),'style.css':css+`#m{color:#d92d20;min-height:24px}\n`,'app.js':`const f=document.getElementById('f');\nconst m=document.getElementById('m');\nf.addEventListener('submit',e=>{\n  e.preventDefault(); // نمنع إعادة تحميل الصفحة\n  const ok=/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(document.getElementById('e').value);\n  m.textContent=ok?'':'صيغة البريد غير صحيحة';\n});\n`}},
{id:'t-todo',kind:'mini',title:'مشروع: قائمة مهام',level:'متوسط',desc:'إضافة وحذف وإنجاز مهام مع حفظ في المتصفح.',steps:['أضف زر «حذف المنجزة».','رتّب المهام بحسب الأحدث.'],files:{'index.html':doc('قائمة مهام',link,`<div class="wrap"><div class="card"><h1>مهامي</h1><form id="f" style="display:flex;gap:8px"><input id="t" placeholder="مهمة جديدة" aria-label="مهمة جديدة"><button>إضافة</button></form><ul id="list"></ul></div></div>\n<script src="app.js"></script>\n`),'style.css':css+`ul{list-style:none;padding:0}li{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}li.done span{text-decoration:line-through;color:var(--muted)}li button{margin-inline-start:auto;background:none;color:#d92d20;min-height:36px}\n`,'app.js':`let tasks=[];\ntry{tasks=JSON.parse(localStorage.getItem('tasks')||'[]');}catch(e){}\nconst list=document.getElementById('list');\nfunction save(){try{localStorage.setItem('tasks',JSON.stringify(tasks));}catch(e){}}\nfunction render(){\n  list.innerHTML='';\n  tasks.forEach((t,i)=>{\n    const li=document.createElement('li');if(t.done)li.className='done';\n    const cb=document.createElement('input');cb.type='checkbox';cb.checked=t.done;cb.style.width='auto';\n    cb.onchange=()=>{t.done=cb.checked;save();render();};\n    const s=document.createElement('span');s.textContent=t.text; // textContent يمنع حقن HTML\n    const d=document.createElement('button');d.textContent='حذف';d.onclick=()=>{tasks.splice(i,1);save();render();};\n    li.append(cb,s,d);list.append(li);\n  });\n}\ndocument.getElementById('f').addEventListener('submit',e=>{\n  e.preventDefault();\n  const v=document.getElementById('t').value.trim();\n  if(!v)return;\n  tasks.push({text:v,done:false});save();render();e.target.reset();\n});\nrender();\n`}},
{id:'t-tip',kind:'mini',title:'مشروع: حاسبة البقشيش',level:'مبتدئ',desc:'مدخلات ونتائج فورية مع تحقق من القيم.',steps:['أضف خياراً لتقسيم الفاتورة على أشخاص.'],files:{'index.html':doc('حاسبة البقشيش',link,`<div class="wrap"><div class="card"><h1>حاسبة البقشيش</h1><label for="b">قيمة الفاتورة</label><input id="b" type="number" min="0" step="0.01"><label for="p">النسبة %</label><input id="p" type="number" value="10" min="0"><h2 id="r">—</h2></div></div>\n<script src="app.js"></script>\n`),'style.css':css+`label{display:block;margin:14px 0 6px;font-weight:600}\n`,'app.js':`const b=document.getElementById('b'),p=document.getElementById('p'),r=document.getElementById('r');\nfunction calc(){\n  const bill=parseFloat(b.value),pct=parseFloat(p.value);\n  if(!(bill>=0)||!(pct>=0)){r.textContent='—';return;}\n  const tip=bill*pct/100;\n  r.textContent='البقشيش: '+tip.toFixed(2)+' — الإجمالي: '+(bill+tip).toFixed(2);\n}\n[b,p].forEach(x=>x.addEventListener('input',calc));\n`}},
{id:'t-landing',kind:'template',title:'قالب: صفحة هبوط',level:'مبتدئ',desc:'قسم رئيسي ومزايا وتذييل — جاهز للتعديل. جرّب عليه أوامر «مطوّر المشروع».',files:{'index.html':doc('منتجي',link,`<header class="hero"><div class="wrap"><h1>منتج يوفّر وقتك كل يوم</h1><p>وصف قصير يشرح الفائدة بوضوح.</p><button>ابدأ مجاناً</button></div></header>\n<main class="wrap"><section id="features" class="grid"><article class="card"><h2>سريع</h2><p>يعمل فوراً دون إعداد.</p></article><article class="card"><h2>آمن</h2><p>بياناتك تبقى معك.</p></article><article class="card"><h2>مرن</h2><p>يتكيف مع احتياجك.</p></article></section></main>\n<footer class="wrap"><p>© منتجي</p></footer>\n`),'style.css':css+`.hero{padding:72px 0;text-align:center}.hero h1{font-size:clamp(30px,6vw,52px);margin:0 0 12px}.hero p{color:var(--muted)}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}\n@media(max-width:600px){.hero{padding:40px 0}}\n`}},
{id:'t-login',kind:'template',title:'قالب: مشروع فارغ منظم',level:'مبتدئ',desc:'ملفات HTML وCSS وJS منفصلة لبدء مشروعك الخاص.',files:{'index.html':doc('مشروعي',link,`<div class="wrap"><div class="card"><h1>مرحباً 👋</h1><p>ابدأ من هنا، ثم اطلب من «مطوّر المشروع» إضافة صفحة تسجيل دخول أو شريط تنقل.</p></div></div>\n<script src="app.js"></script>\n`),'style.css':css,'app.js':`// أضف كودك هنا\nconsole.log('جاهز');\n`}},
{id:'l-grid',kind:'lesson',title:'CSS Grid: تخطيط الصفحة',level:'متوسط',desc:'شبكة متجاوبة بلا media queries باستخدام auto-fit وminmax.',steps:['غيّر 180px إلى 260px وراقب عدد الأعمدة.','اجعل أول عنصر يمتد على عمودين بـ grid-column: span 2.'],files:{'index.html':doc('درس Grid',link,`<div class="wrap"><div class="g"><div>1</div><div>2</div><div>3</div><div>4</div><div>5</div></div></div>\n`),'style.css':css+`/* auto-fit يضع أكبر عدد من الأعمدة يتسع لها العرض */\n.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}\n.g div{min-height:100px;display:grid;place-items:center;background:#fff;border:1px solid var(--line);border-radius:12px;font-size:28px}\n`}},
{id:'l-fetch',kind:'lesson',title:'جلب البيانات بـ fetch',level:'متوسط',desc:'طلب شبكة غير متزامن مع معالجة الخطأ وعرض النتيجة.',steps:['غيّر الرابط إلى عنوان خاطئ وشاهد رسالة الخطأ.','اعرض عدد العناصر المستلمة.'],files:{'index.html':doc('درس fetch',link,`<div class="wrap"><div class="card"><button id="go">اجلب بيانات</button><pre id="out">—</pre></div></div>\n<script src="app.js"></script>\n`),'style.css':css,'app.js':`const out=document.getElementById('out');\ndocument.getElementById('go').addEventListener('click',async()=>{\n  out.textContent='جارٍ التحميل…';\n  try{\n    const res=await fetch('data:application/json,'+encodeURIComponent(JSON.stringify({ok:true,items:[1,2,3]})));\n    if(!res.ok)throw new Error('فشل الطلب: '+res.status);\n    const data=await res.json();\n    out.textContent=JSON.stringify(data,null,2);\n  }catch(err){\n    out.textContent='حدث خطأ: '+err.message;\n  }\n});\n`}},
{id:'l-anim',kind:'lesson',title:'حركة CSS: transition وkeyframes',level:'متوسط',desc:'تأثيرات تتفاعل مع المستخدم وتحترم تفضيل تقليل الحركة.',steps:['زد مدة transition إلى 1s.','عطّل الحركة بتفعيل «تقليل الحركة» في نظامك.'],files:{'index.html':doc('درس الحركة',link,`<div class="wrap"><div class="card box">مرّر الفأرة هنا</div><div class="pulse"></div></div>\n`),'style.css':css+`.box{transition:transform .25s,box-shadow .25s}.box:hover{transform:translateY(-4px);box-shadow:0 12px 30px rgba(0,0,0,.12)}\n.pulse{width:20px;height:20px;border-radius:50%;background:var(--accent);margin:24px auto;animation:p 1.4s ease-in-out infinite}\n@keyframes p{50%{transform:scale(1.8);opacity:.4}}\n@media(prefers-reduced-motion:reduce){.box,.pulse{transition:none;animation:none}}\n`}},
{id:'l-storage',kind:'lesson',title:'حفظ البيانات في المتصفح',level:'متوسط',desc:'localStorage مع JSON ومعالجة حالات الفشل.',steps:['احفظ اسم المستخدم وحيّه عند فتح الصفحة.'],files:{'index.html':doc('درس التخزين',link,`<div class="wrap"><div class="card"><input id="n" placeholder="اسمك" aria-label="اسمك"><p id="hi"></p></div></div>\n<script src="app.js"></script>\n`),'style.css':css,'app.js':`const n=document.getElementById('n'),hi=document.getElementById('hi');\nfunction load(){try{return localStorage.getItem('name')||'';}catch(e){return '';}} // قد يفشل التخزين في بعض البيئات\nn.value=load();show();\nn.addEventListener('input',()=>{try{localStorage.setItem('name',n.value);}catch(e){}show();});\nfunction show(){hi.textContent=n.value?'أهلاً '+n.value+'!':'';}\n`}},
{id:'t-portfolio',kind:'template',title:'قالب: ملف شخصي',level:'مبتدئ',desc:'تعريف قصير ومشاريع وروابط تواصل.',files:{'index.html':doc('ملفي الشخصي',link,`<main class="wrap"><header><h1>أنا سارة، مطوّرة ويب</h1><p>أبني واجهات سريعة وسهلة الاستخدام.</p></header><section class="grid"><article class="card"><h2>مشروع 1</h2><p>وصف مختصر.</p></article><article class="card"><h2>مشروع 2</h2><p>وصف مختصر.</p></article></section><footer><a href="mailto:you@example.com">راسلني</a></footer></main>\n`),'style.css':css+`header{padding:32px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}footer{padding:32px 0}a{color:var(--accent)}\n`}},
{id:'t-dash',kind:'template',title:'قالب: لوحة مؤشرات',level:'متوسط',desc:'بطاقات أرقام وجدول بسيط مع تمرير أفقي آمن على الجوال.',files:{'index.html':doc('لوحة المؤشرات',link,`<main class="wrap" style="width:min(960px,calc(100% - 32px))"><h1>لوحة المؤشرات</h1><section class="kpis"><div class="card"><small>الزوار</small><b>12,480</b></div><div class="card"><small>الطلبات</small><b>342</b></div><div class="card"><small>التحويل</small><b>2.7%</b></div></section><div class="card" style="overflow-x:auto"><table><thead><tr><th>الطلب</th><th>العميل</th><th>المبلغ</th></tr></thead><tbody><tr><td>#1001</td><td>أحمد</td><td>120$</td></tr><tr><td>#1002</td><td>ليلى</td><td>85$</td></tr></tbody></table></div></main>\n`),'style.css':css+`.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin:16px 0}.kpis small{color:var(--muted);display:block}.kpis b{font-size:28px}table{width:100%;border-collapse:collapse}th,td{text-align:start;padding:10px;border-bottom:1px solid var(--line)}\n`}},
{id:'l-responsive',kind:'lesson',title:'التصميم المتجاوب: Media Queries',level:'مبتدئ',desc:'اجعل الشبكة تتحول من ثلاثة أعمدة إلى عمود واحد على الجوال.',steps:['غيّر 600px في media query إلى 900px وراقب متى يتغير التخطيط.','أضف عمداً رابعاً وشاهد كيف يعيد grid ترتيب البطاقات.','صغّر المعاينة إلى «جوال» ثم «حاسوب» وقارن.'],files:{'index.html':doc('درس التصميم المتجاوب',link,`<div class="wrap"><h1>بطاقاتي</h1><div class="cols"><div class="card">الأولى</div><div class="card">الثانية</div><div class="card">الثالثة</div></div></div>
`),'style.css':css+`/* الافتراضي: ثلاثة أعمدة متساوية */
.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
/* على الشاشات الأضيق من 600px نجعلها عموداً واحداً */
@media (max-width:600px){.cols{grid-template-columns:1fr}}
`}},
{id:'l-a11y',kind:'lesson',title:'إمكانية الوصول: أساسيات لا غنى عنها',level:'مبتدئ',desc:'تسميات الحقول، نص بديل للصور، وتمييز واضح للعنصر المحدد بلوحة المفاتيح.',steps:['اضغط Tab في المعاينة وراقب إطار التركيز حول كل عنصر.','احذف label وراقب كيف يحذّرك كاشف الأخطاء.','غيّر لون الإطار في :focus-visible.'],files:{'index.html':doc('درس إمكانية الوصول',link,`<main class="wrap"><h1>اشترك في النشرة</h1>
<form class="card"><label for="mail">البريد الإلكتروني</label><input id="mail" type="email" autocomplete="email"><p><button type="submit">اشتراك</button></p></form>
<img src="https://placehold.co/160x90" width="160" height="90" alt="صورة توضيحية للنشرة"></main>
`),'style.css':css+`/* لا تُخفِ إطار التركيز؛ حسّنه بدل ذلك */
:focus-visible{outline:3px solid #2563eb;outline-offset:2px}
label{display:block;margin-bottom:6px;font-weight:600}
`}},
{id:'l-vars',kind:'lesson',title:'متغيرات CSS والوضع الداكن',level:'متوسط',desc:'غيّر ألوان الصفحة كلها من مكان واحد وبدّل بين الوضعين بزر.',steps:['غيّر قيمة --accent في وضع dark.','أضف متغيراً جديداً للون حدود البطاقة.','فكّر: كيف تجعل الوضع يتبع إعداد الجهاز عبر prefers-color-scheme؟'],files:{'index.html':doc('درس المتغيرات والوضع الداكن',link,`<div class="wrap"><div class="card"><h1>مرحباً بك</h1><p>اضغط الزر لتبديل المظهر.</p><button id="t" type="button">تبديل المظهر</button></div></div>
<script src="app.js"></script>
`),'style.css':css+`/* كل الألوان تأتي من متغيرات، فتغييرها يغيّر الصفحة كاملة */
[data-theme="dark"]{--bg:#17191e;--ink:#f2f4f7;--line:#343a46;--muted:#98a2b3;--card:#232730}
.card{background:var(--card,#fff)}
`,'app.js':`const root=document.documentElement;
document.getElementById('t').addEventListener('click',()=>{
  // نبدّل قيمة data-theme فتتغير المتغيرات المعرّفة في CSS
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
});
`}},
{id:'t-faq',kind:'template',title:'قالب: أسئلة شائعة',level:'مبتدئ',desc:'قائمة أسئلة قابلة للطي بدون أي جافاسكربت، باستخدام details وsummary.',files:{'index.html':doc('الأسئلة الشائعة',link,`<main class="wrap"><h1>الأسئلة الشائعة</h1>
<details class="card"><summary>هل الخدمة مجانية؟</summary><p>نعم، يمكنك البدء مجاناً دون تسجيل.</p></details>
<details class="card"><summary>أين تُحفظ بياناتي؟</summary><p>في متصفحك فقط، ولا تُرسل إلى أي خادم.</p></details>
<details class="card"><summary>كيف أتواصل معكم؟</summary><p>عبر صفحة التواصل في الموقع.</p></details></main>
`),'style.css':css+`details{margin-bottom:12px}summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}details p{margin:8px 0 0;color:var(--muted)}
`}},
{id:'t-pricing',kind:'template',title:'قالب: بطاقات الأسعار',level:'مبتدئ',desc:'ثلاث باقات متجاوبة مع إبراز الباقة الموصى بها.',files:{'index.html':doc('الأسعار',link,`<main class="wrap" style="width:min(960px,calc(100% - 32px))"><h1>اختر باقتك</h1><section class="plans">
<article class="card"><h2>أساسية</h2><p class="price">0$</p><ul><li>مشروع واحد</li><li>دعم مجتمعي</li></ul><button type="button">ابدأ</button></article>
<article class="card best"><h2>احترافية</h2><p class="price">9$</p><ul><li>مشاريع غير محدودة</li><li>دعم سريع</li></ul><button type="button">اشترك</button></article>
<article class="card"><h2>فريق</h2><p class="price">29$</p><ul><li>5 مستخدمين</li><li>تقارير شهرية</li></ul><button type="button">تواصل معنا</button></article></section></main>
`),'style.css':css+`.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.best{border-color:var(--accent);box-shadow:0 8px 24px rgba(15,118,110,.18)}.price{font-size:32px;font-weight:700;margin:8px 0}ul{padding-inline-start:20px}button{width:100%}
`}},
{id:'m-quiz',kind:'mini',title:'مشروع صغير: اختبار سريع',level:'متوسط',desc:'أسئلة اختيار من متعدد مع حساب النتيجة، تُبنى عناصرها بـ createElement.',steps:['أضف سؤالاً رابعاً إلى مصفوفة Q.','اعرض رسالة مختلفة حسب النتيجة.','أضف زر «أعد المحاولة» في النهاية.'],files:{'index.html':doc('اختبار سريع',link,`<div class="wrap"><div class="card"><div id="quiz"></div><p id="result" role="status"></p></div></div>
<script src="app.js"></script>
`),'style.css':css+`button{display:block;width:100%;margin:8px 0}#result{font-weight:700}
`,'app.js':`// c = رقم الإجابة الصحيحة داخل المصفوفة a
const Q=[
  {q:'أي وسم يُنشئ رابطاً؟',a:['a','link','href'],c:0},
  {q:'أي خاصية CSS تغيّر لون النص؟',a:['background','color','font-style'],c:1},
  {q:'أي دالة تضيف مستمع حدث؟',a:['addEventListener','appendChild','querySelector'],c:0}
];
const box=document.getElementById('quiz');
const out=document.getElementById('result');
let i=0,score=0;
function show(){
  box.textContent='';
  const h=document.createElement('h2');
  h.textContent=Q[i].q;
  box.appendChild(h);
  Q[i].a.forEach((txt,idx)=>{
    const b=document.createElement('button');
    b.type='button';
    b.textContent=txt;
    b.addEventListener('click',()=>pick(idx));
    box.appendChild(b);
  });
}
function pick(idx){
  if(idx===Q[i].c)score++;
  i++;
  if(i<Q.length){show();}
  else{box.textContent='';out.textContent='نتيجتك: '+score+' من '+Q.length;}
}
show();
`}},
{id:'m-timer',kind:'mini',title:'مشروع صغير: مؤقت تركيز',level:'متوسط',desc:'عدّاد تنازلي 25 دقيقة بزر بدء وإيقاف، باستخدام setInterval.',steps:['اجعل المدة 5 دقائق للتجربة السريعة.','أضف زر «إعادة ضبط».','غيّر عنوان الصفحة document.title ليعرض الوقت المتبقي.'],files:{'index.html':doc('مؤقت تركيز',link,`<div class="wrap"><div class="card" style="text-align:center"><h1 id="time" dir="ltr">25:00</h1><button id="toggle" type="button">ابدأ</button></div></div>
<script src="app.js"></script>
`),'style.css':css+`#time{font-size:56px;margin:0 0 16px;font-variant-numeric:tabular-nums}
`,'app.js':`const out=document.getElementById('time');
const btn=document.getElementById('toggle');
const TOTAL=25*60;
let left=TOTAL,timer=null;
function draw(){
  const m=String(Math.floor(left/60)).padStart(2,'0');
  const s=String(left%60).padStart(2,'0');
  out.textContent=m+':'+s;
}
function stop(){clearInterval(timer);timer=null;btn.textContent='ابدأ';}
btn.addEventListener('click',()=>{
  if(timer){stop();return;}
  btn.textContent='إيقاف';
  timer=setInterval(()=>{
    left--;
    draw();
    if(left<=0){stop();left=TOTAL;out.textContent='انتهى الوقت';}
  },1000);
});
draw();
`}}
];
