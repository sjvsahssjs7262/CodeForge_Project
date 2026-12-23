// Forge Developer Agent: turns Arabic/English instructions into reviewable file changes. Local templates, no external AI.
import {SFile,FileChange,Proposal,isHtml,textOf,normPath,pickEntry} from './core';
import {analyzeProject} from './analyze';
import {norm} from './ai';
import {evaluateProject} from './quality';
import {buildProjectGraph} from './graph';

const UI='forge-ui.css';
const BASE_CSS=`/* Forge UI — تصميم مشترك قابل للتخصيص من المتغيرات */
:root{--fx-bg:#f6f7f9;--fx-surface:#fff;--fx-ink:#16181d;--fx-muted:#667085;--fx-line:#e4e7ec;--fx-accent:#0f766e;--fx-accent-ink:#fff;--fx-radius:14px}
[class*="fx-"],[class*="fx-"] *{box-sizing:border-box}
.fx-page{margin:0;font-family:system-ui,"Segoe UI",Tahoma,Arial,sans-serif;background:var(--fx-bg);color:var(--fx-ink);line-height:1.7}
.fx-wrap{width:min(1100px,calc(100% - 32px));margin-inline:auto}
.fx-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 20px;border:1px solid transparent;border-radius:10px;background:var(--fx-accent);color:var(--fx-accent-ink);font:inherit;font-weight:600;cursor:pointer;text-decoration:none}
.fx-btn:hover{filter:brightness(1.08)}.fx-btn:focus-visible,.fx-input:focus-visible{outline:3px solid color-mix(in srgb,var(--fx-accent) 40%,transparent);outline-offset:2px}
.fx-btn.ghost{background:transparent;color:var(--fx-ink);border-color:var(--fx-line)}
.fx-card{background:var(--fx-surface);border:1px solid var(--fx-line);border-radius:var(--fx-radius);padding:28px}
.fx-field{display:grid;gap:6px;margin-bottom:16px}.fx-field label{font-size:14px;font-weight:600}
.fx-input{width:100%;min-height:46px;padding:10px 14px;border:1px solid var(--fx-line);border-radius:10px;background:var(--fx-surface);color:var(--fx-ink);font:inherit}
.fx-input.bad{border-color:#d92d20}.fx-err{color:#d92d20;font-size:13px;min-height:18px}.fx-ok{color:var(--fx-accent);font-weight:600}
.fx-section{padding:56px 0}.fx-section h2{font-size:30px;margin:0 0 8px}.lead{color:var(--fx-muted);margin:0 0 24px}
`;
const SECTIONS:Record<string,string>={
auth:`/* forge:auth */
.fx-auth{min-height:100vh;display:grid;place-items:center;padding:24px}.fx-auth .fx-card{width:min(440px,100%)}
.fx-auth h1{margin:0 0 6px;font-size:28px}.fx-auth p.lead{margin:0 0 24px;color:var(--fx-muted)}
.fx-row{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:14px;margin-bottom:18px}.fx-row a{color:var(--fx-accent)}
.fx-pass{position:relative}.fx-pass button{position:absolute;inset-inline-end:8px;top:50%;transform:translateY(-50%);border:0;background:none;color:var(--fx-muted);cursor:pointer;min-width:44px;min-height:36px}
`,
nav:`/* forge:nav */
.fx-nav{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--fx-surface) 92%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--fx-line)}
.fx-nav .fx-wrap{display:flex;align-items:center;justify-content:space-between;min-height:64px;gap:16px}.fx-brand{font-weight:800;font-size:19px;text-decoration:none;color:inherit}
.fx-links{display:flex;gap:6px;align-items:center}.fx-links a{padding:8px 12px;border-radius:8px;text-decoration:none;color:var(--fx-muted)}.fx-links a:hover{background:var(--fx-bg);color:var(--fx-ink)}
.fx-burger{display:none;min-width:44px;min-height:44px;border:1px solid var(--fx-line);border-radius:10px;background:none;color:inherit;font-size:20px;cursor:pointer}
@media(max-width:720px){.fx-burger{display:block}.fx-links{display:none;position:absolute;inset-inline:0;top:100%;flex-direction:column;align-items:stretch;background:var(--fx-surface);border-bottom:1px solid var(--fx-line);padding:8px 16px}.fx-links.open{display:flex}}
`,
hero:`/* forge:hero */
.fx-hero{padding:clamp(56px,10vw,112px) 0;text-align:start}.fx-hero h1{font-size:clamp(32px,6vw,58px);line-height:1.2;margin:0 0 16px;max-width:15em}
.fx-hero p{font-size:18px;color:var(--fx-muted);max-width:36em;margin:0 0 28px}.fx-hero .acts{display:flex;gap:12px;flex-wrap:wrap}
`,
footer:`/* forge:footer */
.fx-footer{border-top:1px solid var(--fx-line);margin-top:64px;padding:32px 0;color:var(--fx-muted);font-size:14px}.fx-footer .fx-wrap{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}.fx-footer a{color:inherit;margin-inline-end:16px}
`,
pricing:`/* forge:pricing */
.fx-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:18px}.fx-plan h3{margin:0}.fx-plan .price{font-size:34px;font-weight:800;margin:10px 0}.fx-plan ul{padding:0;margin:0 0 20px;list-style:none;display:grid;gap:8px;color:var(--fx-muted)}
.fx-plan.pro{border-color:var(--fx-accent);box-shadow:0 0 0 1px var(--fx-accent)}
`,
dark:`/* forge:dark */
[data-theme=dark]{--fx-bg:#0f1115;--fx-surface:#171a20;--fx-ink:#e8eaee;--fx-muted:#98a0ad;--fx-line:#2a2f38;color-scheme:dark}
[data-theme=dark] body{background:var(--fx-bg);color:var(--fx-ink)}
.fx-theme{position:fixed;inset-block-end:18px;inset-inline-start:18px;z-index:60;min-width:44px;min-height:44px;border-radius:50%;border:1px solid var(--fx-line);background:var(--fx-surface);color:var(--fx-ink);font-size:18px;cursor:pointer}
`,
faq:`/* forge:faq */
.fx-faq details{background:var(--fx-surface);border:1px solid var(--fx-line);border-radius:12px;padding:14px 18px;margin-bottom:10px}.fx-faq summary{cursor:pointer;font-weight:700;min-height:28px}.fx-faq p{margin:10px 0 0;color:var(--fx-muted)}
`,
cards:`/* forge:cards */
.fx-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}.fx-cards .fx-card h3{margin:12px 0 6px}.fx-cards .fx-card p{margin:0;color:var(--fx-muted)}.fx-thumb{aspect-ratio:16/10;border-radius:10px;background:linear-gradient(135deg,var(--fx-accent),var(--fx-line))}
`,
backtop:`/* forge:backtop */
.fx-top{position:fixed;inset-block-end:18px;inset-inline-end:18px;z-index:60;min-width:44px;min-height:44px;border-radius:50%;border:1px solid var(--fx-line);background:var(--fx-surface);color:var(--fx-ink);font-size:18px;cursor:pointer;opacity:0;pointer-events:none;transition:opacity .2s}.fx-top.show{opacity:1;pointer-events:auto}
`,
cookie:`/* forge:cookie */
.fx-cookie{position:fixed;inset-inline:12px;inset-block-end:12px;z-index:70;max-width:560px;margin-inline:auto;display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--fx-surface);border:1px solid var(--fx-line);border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.12)}.fx-cookie p{margin:0;flex:1 1 240px;font-size:14px}
`,
responsive:`/* forge:responsive */
img,video{max-width:100%;height:auto}html{-webkit-text-size-adjust:100%}body{overflow-wrap:anywhere}
@media(max-width:720px){.fx-wrap{width:calc(100% - 24px)}.fx-card{padding:20px}.fx-hero .acts .fx-btn{width:100%}table{display:block;overflow-x:auto}}
`};
const THEME_JS=`(function(){var k='forge-theme',r=document.documentElement;function get(){try{return localStorage.getItem(k)}catch(e){return null}}
function set(v){r.setAttribute('data-theme',v);try{localStorage.setItem(k,v)}catch(e){}}
var saved=get();set(saved||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
var b=document.createElement('button');b.className='fx-theme';b.type='button';b.setAttribute('aria-label','تبديل الوضع الداكن');b.textContent='◐';
b.onclick=function(){set(r.getAttribute('data-theme')==='dark'?'light':'dark')};document.body.appendChild(b)})();
`;
const TOP_JS=`(function(){var b=document.createElement('button');b.className='fx-top';b.type='button';b.setAttribute('aria-label','العودة للأعلى');b.textContent='↑';b.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};document.body.appendChild(b);window.addEventListener('scroll',function(){b.classList.toggle('show',window.scrollY>400)})})();`;
const COOKIE_JS=`(function(){var k='forge-cookie';try{if(localStorage.getItem(k))return}catch(e){}var d=document.createElement('div');d.className='fx-cookie';d.setAttribute('role','dialog');d.setAttribute('aria-label','ملفات الارتباط');d.innerHTML='<p>نستخدم ملفات الارتباط لتحسين تجربتك. يمكنك القبول أو الرفض.</p><button class="fx-btn" type="button" data-a="1">قبول</button><button class="fx-btn ghost" type="button" data-a="0">رفض</button>';d.onclick=function(e){var a=e.target.getAttribute&&e.target.getAttribute('data-a');if(a===null)return;try{localStorage.setItem(k,a)}catch(x){}d.remove()};document.body.appendChild(d)})();`;
const NAV_JS=`document.querySelectorAll('.fx-burger').forEach(function(b){b.onclick=function(){var l=document.querySelector('.fx-links');var o=l.classList.toggle('open');b.setAttribute('aria-expanded',String(o))}});`;
const FORM_JS=(kind:string)=>`(function(){var f=document.getElementById('${kind}-form');if(!f)return;var msg=document.getElementById('${kind}-msg');
function bad(el,t){el.classList.add('bad');var e=el.closest('.fx-field').querySelector('.fx-err');if(e)e.textContent=t;return false}
f.addEventListener('submit',function(ev){ev.preventDefault();var ok=true;f.querySelectorAll('.fx-input').forEach(function(i){i.classList.remove('bad');var e=i.closest('.fx-field').querySelector('.fx-err');if(e)e.textContent=''});
f.querySelectorAll('[required]').forEach(function(i){if(!i.value.trim())ok=bad(i,'هذا الحقل مطلوب')});
var em=f.querySelector('[type=email]');if(em&&em.value&&!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(em.value))ok=bad(em,'صيغة البريد غير صحيحة');
var pw=f.querySelector('[type=password]');if(pw&&pw.value&&pw.value.length<8)ok=bad(pw,'كلمة المرور 8 أحرف على الأقل');
var p2=f.querySelector('[name=confirm]');if(p2&&pw&&p2.value!==pw.value)ok=bad(p2,'كلمتا المرور غير متطابقتين');
if(!ok)return;msg.textContent='✓ تم التحقق من البيانات. اربط النموذج بخادمك لإكمال العملية.'});
f.querySelectorAll('.fx-pass button').forEach(function(b){b.onclick=function(){var i=b.parentElement.querySelector('input');var s=i.type==='password';i.type=s?'text':'password';b.textContent=s?'إخفاء':'إظهار'}})})();`;

class Draft{
  orig:Map<string,string|null>=new Map();work:Map<string,string>=new Map();notes:string[]=[];
  constructor(public files:SFile[]){files.forEach(f=>{if(f.kind==='text')this.work.set(f.path,f.data);});}
  has(p:string){return this.files.some(f=>f.path===p)||this.work.has(p);}
  get(p:string){return this.work.get(p)??'';}
  set(p:string,s:string){if(!this.orig.has(p))this.orig.set(p,this.files.some(f=>f.path===p)?textOf(this.files,p):null);this.work.set(p,s);}
  changes(notes:Record<string,string>):FileChange[]{const out:FileChange[]=[];this.orig.forEach((before,path)=>{const after=this.work.get(path)||'';if(after!==before)out.push({path,before,after,note:notes[path]||(before===null?'ملف جديد':'تعديل')});});return out;}
}
const relTo=(from:string,to:string)=>{const a=from.split('/').slice(0,-1),b=to.split('/');while(a.length&&b.length>1&&a[0]===b[0]){a.shift();b.shift();}return '../'.repeat(a.length)+b.join('/');};
const afterBody=(h:string,s:string)=>/<body[^>]*>/i.test(h)?h.replace(/<body[^>]*>/i,m=>m+'\n'+s):s+'\n'+h;
const beforeBodyEnd=(h:string,s:string)=>/<\/body>/i.test(h)?h.replace(/<\/body>/i,()=>s+'\n</body>'):h+'\n'+s;
const beforeHeadEnd=(h:string,s:string)=>/<\/head>/i.test(h)?h.replace(/<\/head>/i,()=>s+'\n</head>'):h;
const titleOf=(h:string)=>((h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'موقعي').trim();
function useSection(d:Draft,key:string){const cur=d.has(UI)?d.get(UI):BASE_CSS;d.set(UI,cur.includes(`/* forge:${key} */`)?cur:cur.trimEnd()+'\n'+SECTIONS[key]);}
function linkUi(d:Draft,page:string){if(!d.has(UI))d.set(UI,BASE_CSS);const h=d.get(page);const href=relTo(page,UI);if(h.includes(href))return;const tag=`<link rel="stylesheet" href="${href}">`;d.set(page,/<\/head>/i.test(h)?beforeHeadEnd(h,'  '+tag):h);if(!/<\/head>/i.test(h))d.notes.push(`تعذّر ربط ${UI} في ${page} لأنه بلا <head>.`);}
function addScript(d:Draft,page:string,src:string){const h=d.get(page);const rel=relTo(page,src);if(!h.includes(rel))d.set(page,beforeBodyEnd(h,`<script src="${rel}"></script>`));}
const shell=(title:string,body:string,js:string,cls='')=>`<!doctype html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>${title}</title>\n  <link rel="stylesheet" href="${UI}">\n</head>\n<body class="fx-page${cls}">\n${body}\n<script>\n${js}\n</script>\n</body>\n</html>\n`;
function addNavLink(d:Draft,entry:string,target:string,label:string){const h=d.get(entry);const href=relTo(entry,target);if(!h||h.includes(`href="${href}"`))return;if(/<\/nav>/i.test(h)){d.set(entry,h.replace(/<\/nav>/i,()=>`  <a href="${href}">${label}</a>\n</nav>`));d.notes.push(`أُضيف رابط «${label}» إلى شريط التنقل في ${entry}.`);}else d.notes.push(`لا يوجد <nav> في ${entry}: أضف رابطاً إلى ${href} يدوياً أو اطلب «أضف شريط تنقل» ثم أعد الأمر.`);}
const field=(id:string,label:string,type='text',extra='')=>`<div class="fx-field"><label for="${id}">${label}</label><input class="fx-input" id="${id}" name="${id}" type="${type}" ${extra} required><span class="fx-err" role="alert"></span></div>`;
const passField=(id:string,label:string)=>`<div class="fx-field"><label for="${id}">${label}</label><div class="fx-pass"><input class="fx-input" id="${id}" name="${id}" type="password" autocomplete="${id==='password'?'current-password':'new-password'}" required><button type="button" aria-label="إظهار كلمة المرور">إظهار</button></div><span class="fx-err" role="alert"></span></div>`;

type Ctx={d:Draft;entry:string;q:string;raw:string;files:SFile[]};
type Intent={id:string;label:string;re:RegExp;run:(c:Ctx)=>void};
const needEntry=(c:Ctx)=>{if(!c.entry||!isHtml(c.entry)){c.d.notes.push('لا توجد صفحة HTML رئيسية في المشروع، لذلك لم يُعدَّل شيء داخل صفحة.');return false;}return true;};
const pageName=(d:Draft,base:string)=>{let n=base,i=2;while(d.has(n+'.html'))n=base+'-'+i++;return n+'.html';};

const INTENTS:Intent[]=[
{id:'login',label:'صفحة تسجيل دخول',re:/(صفح[هة]|نموذج|واجه[هة]).{0,12}(تسجيل (ال)?دخول|لوجين)|login|sign.?in/,run:c=>{
  const p=pageName(c.d,'login');useSection(c.d,'auth');
  c.d.set(p,shell('تسجيل الدخول',`<main class="fx-auth"><section class="fx-card" aria-labelledby="t"><h1 id="t">مرحباً بعودتك</h1><p class="lead">سجّل دخولك للمتابعة إلى حسابك.</p>
<form id="login-form" novalidate>
${field('email','البريد الإلكتروني','email','autocomplete="email"')}
${passField('password','كلمة المرور')}
<div class="fx-row"><label><input type="checkbox" name="remember"> تذكّرني</label><a href="#">نسيت كلمة المرور؟</a></div>
<button class="fx-btn" style="width:100%" type="submit">تسجيل الدخول</button>
<p id="login-msg" class="fx-ok" role="status"></p>
<p class="lead" style="margin:18px 0 0;text-align:center">ليس لديك حساب؟ <a href="signup.html" style="color:var(--fx-accent)">أنشئ حساباً</a></p>
</form></section></main>`,FORM_JS('login')));
  c.d.notes.push('الصفحة واجهة أمامية مع تحقق من الحقول؛ المصادقة الفعلية تحتاج خادماً تربطه بالنموذج.');addNavLink(c.d,c.entry,p,'تسجيل الدخول');}},
{id:'signup',label:'صفحة إنشاء حساب',re:/(انشا|اضف|سو|ابن).{0,10}(حساب|تسجيل جديد)|signup|sign.?up|register/,run:c=>{
  const p=pageName(c.d,'signup');useSection(c.d,'auth');
  c.d.set(p,shell('إنشاء حساب',`<main class="fx-auth"><section class="fx-card" aria-labelledby="t"><h1 id="t">أنشئ حسابك</h1><p class="lead">ابدأ في أقل من دقيقة.</p>
<form id="signup-form" novalidate>
${field('name','الاسم الكامل','text','autocomplete="name"')}
${field('email','البريد الإلكتروني','email','autocomplete="email"')}
${passField('password','كلمة المرور')}
${passField('confirm','تأكيد كلمة المرور')}
<button class="fx-btn" style="width:100%" type="submit">إنشاء الحساب</button><p id="signup-msg" class="fx-ok" role="status"></p>
<p class="lead" style="margin:18px 0 0;text-align:center">لديك حساب؟ <a href="login.html" style="color:var(--fx-accent)">سجّل الدخول</a></p>
</form></section></main>`,FORM_JS('signup')));addNavLink(c.d,c.entry,p,'إنشاء حساب');}},
{id:'nav',label:'شريط تنقل',re:/(شريط|قائم[هة]|بار).{0,8}(تنقل|علوي)|navbar|nav bar|header/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;let h=d.get(entry);if(/<nav\b/i.test(h)){d.notes.push('الصفحة تحتوي <nav> بالفعل؛ لم أضف شريطاً ثانياً.');return;}
  useSection(d,'nav');linkUi(d,entry);
  const pages=c.files.filter(f=>isHtml(f.path)&&f.path!==entry).slice(0,5).map(f=>`<a href="${relTo(entry,f.path)}">${f.path.replace(/\.html?$/i,'').split('/').pop()}</a>`);
  const anchors=[...h.matchAll(/<section[^>]*\bid=["']([^"']+)["']/gi)].slice(0,4).map(m=>`<a href="#${m[1]}">${m[1]}</a>`);
  h=d.get(entry);d.set(entry,afterBody(h,`<nav class="fx-nav" aria-label="التنقل الرئيسي"><div class="fx-wrap"><a class="fx-brand" href="#">${titleOf(h)}</a><button class="fx-burger" type="button" aria-label="القائمة" aria-expanded="false">☰</button><div class="fx-links">${[...anchors,...pages].join('')||'<a href="#">الرئيسية</a>'}</div></div></nav>`));
  d.set('forge-nav.js',NAV_JS);addScript(d,entry,'forge-nav.js');}},
{id:'hero',label:'قسم رئيسي (Hero)',re:/hero|هيرو|بانر|(قسم|واجه[هة]) (رئيسي|ترحيب)/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'hero');linkUi(d,entry);const t=titleOf(d.get(entry));
  const block=`<header class="fx-hero"><div class="fx-wrap"><h1>${t}: ابدأ بفكرتك اليوم</h1><p>وصف قصير يشرح القيمة التي تقدمها في جملتين على الأكثر.</p><div class="acts"><a class="fx-btn" href="#">ابدأ الآن</a><a class="fx-btn ghost" href="#">اعرف المزيد</a></div></div></header>`;
  const h=d.get(entry);d.set(entry,/<\/nav>/i.test(h)?h.replace(/<\/nav>/i,m=>m+'\n'+block):afterBody(h,block));}},
{id:'contact',label:'نموذج تواصل',re:/(نموذج|فورم|صفح[هة]|قسم).{0,10}(تواصل|اتصال|اتصل)|contact/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;linkUi(d,entry);
  const block=`<section class="fx-section" id="contact"><div class="fx-wrap" style="max-width:640px"><h2>تواصل معنا</h2><p class="lead">اكتب رسالتك وسنرد عليك قريباً.</p><form class="fx-card" id="contact-form" novalidate>${field('name','الاسم')}${field('email','البريد الإلكتروني','email')}<div class="fx-field"><label for="message">الرسالة</label><textarea class="fx-input" id="message" name="message" rows="5" required></textarea><span class="fx-err" role="alert"></span></div><button class="fx-btn" type="submit">إرسال</button><p id="contact-msg" class="fx-ok" role="status"></p></form></div></section>`;
  d.set(entry,beforeBodyEnd(d.get(entry),block));d.set('forge-contact.js',FORM_JS('contact'));addScript(d,entry,'forge-contact.js');d.notes.push('النموذج يتحقق من الحقول فقط؛ اربطه بخدمة بريد أو خادم (مثل Netlify Forms) للإرسال الفعلي.');}},
{id:'pricing',label:'قسم الأسعار',re:/اسعار|باقات|pricing|plans/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'pricing');linkUi(d,entry);
  const plan=(n:string,p:string,f:string[],pro=false)=>`<article class="fx-card fx-plan${pro?' pro':''}"><h3>${n}</h3><div class="price">${p}</div><ul>${f.map(x=>`<li>✓ ${x}</li>`).join('')}</ul><a class="fx-btn${pro?'':' ghost'}" href="#">اختر ${n}</a></article>`;
  d.set(entry,beforeBodyEnd(d.get(entry),`<section class="fx-section" id="pricing"><div class="fx-wrap"><h2>الباقات</h2><p class="lead">اختر ما يناسبك وغيّره متى شئت.</p><div class="fx-plans">${plan('مجانية','0$',['مشروع واحد','دعم المجتمع'])}${plan('احترافية','12$',['مشاريع غير محدودة','دعم بالبريد','نطاق مخصص'],true)}${plan('فريق','39$',['5 مستخدمين','صلاحيات متقدمة'])}</div></div></section>`));}},
{id:'footer',label:'تذييل الصفحة',re:/تذييل|فوتر|footer/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;if(/<footer\b/i.test(d.get(entry))){d.notes.push('الصفحة تحتوي <footer> بالفعل.');return;}
  useSection(d,'footer');linkUi(d,entry);d.set(entry,beforeBodyEnd(d.get(entry),`<footer class="fx-footer"><div class="fx-wrap"><span>© ${new Date().getFullYear()} ${titleOf(d.get(entry))}. جميع الحقوق محفوظة.</span><nav aria-label="روابط التذييل"><a href="#">الخصوصية</a><a href="#">الشروط</a><a href="#">تواصل</a></nav></div></footer>`));}},
{id:'dark',label:'وضع داكن',re:/(وضع|ثيم|مظهر).{0,6}(داكن|ليلي|غامق)|dark/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'dark');linkUi(d,entry);d.set('forge-theme.js',THEME_JS);addScript(d,entry,'forge-theme.js');d.notes.push('يتذكر الزر اختيار المستخدم، ويبدأ بحسب إعداد جهازه. الألوان المكتوبة يدوياً في صفحتك لا تتغير؛ استبدلها بمتغيرات --fx-*.');}},
{id:'responsive',label:'تجاوب مع الجوال',re:/متجاوب|تجاوب|responsive|موبايل|جوال|mobile/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'responsive');linkUi(d,entry);let h=d.get(entry);
  if(!/name=["']viewport/i.test(h)&&/<head[^>]*>/i.test(h))d.set(entry,h.replace(/<head([^>]*)>/i,(_m,a)=>`<head${a}>\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">`));}},
{id:'split',label:'فصل CSS وJS إلى ملفات',re:/(افصل|انقل|فصل|استخرج).{0,25}(css|انماط|ستايل|سكربت|script|js|جافا)/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;let h=d.get(entry);const wantJs=/سكربت|script|js|جافا/.test(c.q),wantCss=/css|انماط|ستايل/.test(c.q)||!wantJs;const dir=entry.includes('/')?entry.replace(/[^/]*$/,''):'';let n=0;
  if(wantCss){const blocks=[...h.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)];if(blocks.length){const css=blocks.map(b=>b[1].trim()).join('\n\n');const p=dir+'style.css';d.set(p,(d.has(p)?d.get(p)+'\n\n':'')+css+'\n');let first=true;h=h.replace(/<style[^>]*>[\s\S]*?<\/style>\s*/gi,()=>{if(first){first=false;return `<link rel="stylesheet" href="style.css">\n`;}return '';});n++;}}
  if(wantJs||!wantCss){const blocks=[...h.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type=["'](?:module|application\/(?:ld\+)?json))[^>]*>([\s\S]*?)<\/script>/gi)];if(blocks.length){const js=blocks.map(b=>b[1].trim()).join('\n\n');const p=dir+'app.js';d.set(p,(d.has(p)?d.get(p)+'\n\n':'')+js+'\n');let first=true;h=h.replace(/<script(?![^>]*\bsrc=)(?![^>]*type=["'](?:module|application\/(?:ld\+)?json))[^>]*>[\s\S]*?<\/script>\s*/gi,()=>{if(first){first=false;return '<script src="app.js"></script>\n';}return '';});n++;}}
  if(!n)d.notes.push('لم أجد أنماطاً أو سكربتاً مدمجاً لنقله.');d.set(entry,h);}},
{id:'color',label:'تغيير اللون الأساسي',re:/(غير|بدل|عدل).{0,10}(اللون|لون).{0,12}(اساسي|رئيسي)|primary color|accent/,run:c=>{
  const names:Record<string,string>={احمر:'#dc2626',ازرق:'#2563eb',اخضر:'#16a34a',بنفسجي:'#7c3aed',برتقالي:'#ea580c',وردي:'#db2777',اسود:'#111827',تيل:'#0f766e'};
  const hex=c.q.match(/#[0-9a-fA-F]{3,8}\b/)?.[0]||names[Object.keys(names).find(k=>c.q.includes(k))||''];
  if(!hex){c.d.notes.push('لم أفهم اللون. اكتب مثلاً: غيّر اللون الأساسي إلى #2563eb أو إلى أزرق.');return;}
  const css=c.d.has(UI)?c.d.get(UI):BASE_CSS;c.d.set(UI,css.replace(/--fx-accent:[^;}]+/,`--fx-accent:${hex}`));if(needEntry(c))linkUi(c.d,c.entry);}},
{id:'title',label:'تغيير عنوان الصفحة',re:/(غير|بدل|عدل).{0,8}عنوان.{0,8}(الصفح[هة]|الموقع)?.{0,4}(الى|إلى|ل|:)/,run:c=>{
  if(!needEntry(c))return;const t=c.raw.match(/(?:^|\s)(?:الى|إلى|الي|:)\s*[«"']?([^«»"'\n]+?)[»"']?\s*$/)?.[1]?.trim();if(!t){c.d.notes.push('اكتب العنوان الجديد، مثل: غيّر عنوان الصفحة إلى متجري.');return;}
  c.d.set(c.entry,c.d.get(c.entry).replace(/<title[^>]*>[\s\S]*?<\/title>/i,()=>`<title>${t.replace(/[<>]/g,'')}</title>`));}},
{id:'fix',label:'إصلاح المشاكل تلقائياً',re:/(اصلح|صحح|علج|fix).{0,15}(مشاكل|اخطاء|كل|المشاكل|الاخطاء)?|^(fix|اصلح)/,run:c=>{
  const issues=analyzeProject(c.files).filter(i=>i.auto);if(!issues.length){c.d.notes.push('لا توجد مشاكل قابلة للإصلاح التلقائي. الأخطاء المتبقية تحتاج تدخلاً يدوياً (انظر كاشف الأخطاء).');return;}
  const seen=new Set<string>();for(const i of issues){const key=i.file+i.auto!.label;if(seen.has(key))continue;seen.add(key);c.d.set(i.file,i.auto!.apply(c.d.get(i.file)));c.d.notes.push(`${i.file}: ${i.auto!.label}`);}}},
{id:'faq',label:'قسم أسئلة شائعة',re:/اسئل[هة] شائع|faq/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'faq');linkUi(d,entry);const q=(a:string,b:string)=>`<details><summary>${a}</summary><p>${b}</p></details>`;
  d.set(entry,beforeBodyEnd(d.get(entry),`<section class="fx-section" id="faq"><div class="fx-wrap fx-faq" style="max-width:720px"><h2>أسئلة شائعة</h2>${q('كيف أبدأ؟','أنشئ حساباً ثم اتبع الخطوات الأولى.')}${q('هل يوجد دعم؟','نعم، عبر البريد خلال يوم عمل.')}${q('هل يمكنني الإلغاء؟','يمكنك الإلغاء في أي وقت دون رسوم.')}</div></section>`));}},
{id:'cards',label:'شبكة بطاقات / معرض',re:/(شبك[هة]|معرض|قسم).{0,8}(بطاق|اعمال|صور|خدمات)|بطاقات|gallery|cards/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'cards');linkUi(d,entry);const card=(t:string)=>`<article class="fx-card"><div class="fx-thumb" role="img" aria-label="${t}"></div><h3>${t}</h3><p>وصف قصير للعنصر في سطر أو اثنين.</p></article>`;
  d.set(entry,beforeBodyEnd(d.get(entry),`<section class="fx-section" id="work"><div class="fx-wrap"><h2>أعمالنا</h2><p class="lead">نماذج مختارة.</p><div class="fx-cards">${['المشروع الأول','المشروع الثاني','المشروع الثالث','المشروع الرابع'].map(card).join('')}</div></div></section>`));}},
{id:'backtop',label:'زر العودة للأعلى',re:/للاعلي|الاعلي|back.?to.?top|scroll.?top/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'backtop');linkUi(d,entry);d.set('forge-top.js',TOP_JS);addScript(d,entry,'forge-top.js');}},
{id:'cookie',label:'شريط موافقة ملفات الارتباط',re:/كوكي|cookie|ملفات الارتباط/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;useSection(d,'cookie');linkUi(d,entry);d.set('forge-cookie.js',COOKIE_JS);addScript(d,entry,'forge-cookie.js');d.notes.push('الشريط يحفظ الاختيار فقط؛ لحجب أدوات التتبع فعلياً اربطه بمنطق تحميل السكربتات لديك.');}},
{id:'newsletter',label:'اشتراك في النشرة',re:/نشر[هة]|اشتراك|newsletter|subscribe/,run:c=>{
  if(!needEntry(c))return;const {d,entry}=c;linkUi(d,entry);
  d.set(entry,beforeBodyEnd(d.get(entry),`<section class="fx-section" id="subscribe"><div class="fx-wrap" style="max-width:560px"><form class="fx-card" id="subscribe-form" novalidate><h2>اشترك في نشرتنا</h2><p class="lead">رسالة واحدة أسبوعياً، يمكنك الإلغاء متى شئت.</p>${field('email','البريد الإلكتروني','email','autocomplete="email"')}<button class="fx-btn" type="submit">اشتراك</button><p id="subscribe-msg" class="fx-ok" role="status"></p></form></div></section>`));
  d.set('forge-subscribe.js',FORM_JS('subscribe'));addScript(d,entry,'forge-subscribe.js');d.notes.push('التحقق من البريد يتم في المتصفح فقط؛ اربط النموذج بخدمة نشرات بريدية للاشتراك الفعلي.');}},
{id:'page',label:'صفحة جديدة',re:/(صفح[هة]|page)\s+(?!تسجيل|دخول|اتصال)/,run:c=>{
  const known:[RegExp,string,string][]=[[/من نحن|about/,'about','من نحن'],[/خدمات|services/,'services','خدماتنا'],[/مدون[هة]|blog/,'blog','المدونة'],[/اعمال|معرض|portfolio/,'portfolio','أعمالنا'],[/اسئل[هة]|faq/,'faq','الأسئلة الشائعة']];
  const hit=known.find(k=>k[0].test(c.q));const slug=hit?hit[1]:(c.q.match(/page\s+([a-z0-9-]+)/i)?.[1]||'page');const title=hit?hit[2]:'صفحة جديدة';const p=pageName(c.d,normPath(slug).toLowerCase());
  useSection(c.d,'nav');useSection(c.d,'footer');
  c.d.set(p,shell(title,`<nav class="fx-nav"><div class="fx-wrap"><a class="fx-brand" href="${isHtml(c.entry)?c.entry:'index.html'}">الرئيسية</a></div></nav>\n<main class="fx-wrap fx-section"><h1>${title}</h1><p class="lead">اكتب محتوى هذه الصفحة هنا.</p></main>\n<footer class="fx-footer"><div class="fx-wrap"><span>© ${new Date().getFullYear()}</span></div></footer>`,''));addNavLink(c.d,c.entry,p,title);}}
];
export const AGENT_EXAMPLES=['أضف صفحة تسجيل دخول بتصميم حديث','أضف شريط تنقل وقسم رئيسي وتذييل','أضف وضعاً داكناً','أضف نموذج تواصل','اجعل الصفحة متجاوبة مع الجوال','افصل CSS وJS إلى ملفات','أضف أسئلة شائعة','أضف شبكة بطاقات','أضف نموذج اشتراك في النشرة','أضف زر العودة للأعلى','أضف شريط موافقة الكوكيز','أصلح كل المشاكل','غيّر اللون الأساسي إلى أزرق'];
export function runAgent(query:string,files:SFile[],entry:string):Proposal|{error:string}{
  const q=norm(query);if(!q.trim())return {error:'اكتب ما تريد تنفيذه على المشروع.'};
  const picked=INTENTS.filter(i=>i.re.test(q));
  // a specific page request wins over the generic "page" and "nav" intents
  const specific=picked.filter(i=>!['page'].includes(i.id));const use=(specific.length?specific:picked);
  if(!use.length)return {error:'لم أجد قالباً مطابقاً لطلبك. أستطيع حالياً: '+INTENTS.map(i=>i.label).join('، ')+'. جرّب صياغة أقرب مثل: «أضف صفحة تسجيل دخول» أو «أضف شريط تنقل».'};
  const d=new Draft(files);const ent=entry||pickEntry(files);
  for(const i of use)i.run({d,entry:ent,q,raw:query,files});
  const changes=d.changes({[UI]:'أنماط مشتركة (متغيرات الألوان والمكوّنات)'});
  if(!changes.length)return {error:d.notes.join(' ')||'لم يتغير شيء: الطلب منفَّذ بالفعل أو لا ينطبق على هذا المشروع.'};
  const next=files.map(f=>f);for(const c of changes){const i=next.findIndex(f=>f.path===c.path);const nf={path:c.path,kind:'text' as const,data:c.after};if(i<0)next.push(nf);else next[i]=nf;}
  const quality=evaluateProject(next,ent),graph=buildProjectGraph(next,ent);
  return {title:use.map(i=>i.label).join(' + '),summary:[`سأنفّذ: ${use.map(i=>i.label).join('، ')}.`,`${changes.filter(c=>c.before===null).length} ملفات جديدة، ${changes.filter(c=>c.before!==null).length} تعديلات.`,`تقييم الجودة الاسترشادي بعد التعديل: ${quality.score}/100 (${quality.grade})؛ المراجع المفقودة: ${graph.missing.length}.`, 'سيتم فحص التغييرات مرة أخرى عند الاعتماد؛ هذا ليس بديلاً عن تشغيل build والاختبارات.',...d.notes],changes};
}
