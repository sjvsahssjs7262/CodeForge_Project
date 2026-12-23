import Link from 'next/link';
import {ArrowLeft,Code2,FileCode2,Download,Braces,Palette,CodeXml,Atom,FolderArchive,FileJson,ShieldCheck,HardDrive,ExternalLink} from 'lucide-react';
import type {Metadata} from 'next';
import AdsterraAd from '../components/AdsterraAd';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import {faq} from '../lib/faq';

export const metadata:Metadata={title:'محرر ومشغّل مشاريع الويب',description:'ارفع ملفات HTML وCSS وJavaScript أو مشاريع ZIP، حرّرها وعاينها وشغّل مشاريع React وNext.js من المتصفح.',alternates:{canonical:'/'}};

const formats=[
  {icon:CodeXml,name:'HTML',detail:'بنية الصفحة ومحتواها'},
  {icon:Palette,name:'CSS',detail:'التنسيق والمظهر'},
  {icon:Braces,name:'JavaScript',detail:'التفاعل والسلوك'},
  {icon:Atom,name:'React / Next.js',detail:'تشغيل مشاريع npm عبر StackBlitz'},
  {icon:FileJson,name:'TypeScript',detail:'استعراض وتحرير ملفات TS وTSX'},
  {icon:FolderArchive,name:'مشاريع ZIP',detail:'ملفات ومجلدات متعددة في مشروع واحد'}
];

const faqSchema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))};

export default function Home(){
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>
    <SiteHeader/>

    <main id="main">
      <section className="hero container">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="kicker-dot"/> محرر ومعاينة مشاريع الويب</div>
          <h1>حوّل ملفات الويب ومشاريعها إلى <span>معاينة جاهزة</span></h1>
          <p className="hero-lead">بيئة عربية متكاملة لفهم مشاريع الويب وتحريرها وفحصها. ابدأ بملف بسيط أو افتح مشروع ZIP متعدد الملفات، ثم عاين النتيجة وطوّرها خطوة بخطوة.</p>
          <div className="hero-actions"><Link href="/studio" className="button button-dark hero-button">ابدأ الآن <ArrowLeft size={17} aria-hidden="true"/></Link><Link href="/guide" className="button button-light hero-button">كيف يعمل؟</Link></div>
          <div className="hero-proof"><span><ShieldCheck size={15} aria-hidden="true"/> بدون حساب</span><i/><span><HardDrive size={15} aria-hidden="true"/> حفظ تلقائي على جهازك</span><i/><span><Download size={15} aria-hidden="true"/> تنزيل مباشر</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-window">
            <div className="art-window-top"><div className="window-dots"><i/><i/><i/></div><span>index.html</span><Code2 size={15}/></div>
            <div className="art-code">
              <div><b>01</b><span className="code-purple">&lt;main&gt;</span></div>
              <div><b>02</b><span className="code-blue">&nbsp;&nbsp;&lt;h1&gt;</span><span>مرحباً بالعالم</span><span className="code-blue">&lt;/h1&gt;</span></div>
              <div><b>03</b><span className="code-purple">&lt;/main&gt;</span></div>
              <div><b>04</b><span className="code-muted">&lt;style&gt;</span></div>
              <div><b>05</b><span className="code-green">{`  body { font-family: sans-serif; }`}</span></div>
              <div><b>06</b><span className="code-muted">&lt;/style&gt;</span></div>
            </div>
            <div className="art-result"><div className="result-label"><span/> معاينة الصفحة</div><div className="result-page"><div className="result-line wide"/><div className="result-line short"/><div className="result-block"/></div></div>
          </div>
          <div className="art-float"><span><Download size={16}/></span><div><b>index.html</b><small>جاهز للتنزيل</small></div></div>
        </div>
      </section>

      <div className="container adsterra-home-wrap"><AdsterraAd unit="banner728"/></div>

      <section className="format-section container" aria-label="تقنيات الويب المدعومة">
        <div className="section-heading"><span className="eyebrow">الملفات والتقنيات</span><h2>ابدأ صغيراً، وتوسّع مع مشروعك</h2></div>
        <div className="format-grid">
          {formats.map(({icon:Icon,name,detail})=><article className="format-card" key={name}><span className="format-icon"><Icon size={21}/></span><div><h3>{name}</h3><p>{detail}</p></div></article>)}
        </div>
      </section>

      <section className="container format-section" aria-labelledby="forge-title">
        <div className="section-heading"><span className="eyebrow">منظومة Forge</span><h2 id="forge-title">سير عمل مترابط من الفكرة إلى الفحص</h2></div>
        <div className="format-grid">
          {[['Forge Studio','محرر ملفات متعددة، معاينة فورية، مشاريع محفوظة واستيراد ZIP.','/studio'],['Forge AI','مساعد محلي يقرأ مشروعك: يشرح، يكشف المشاكل ويقترح التحسينات.','/studio'],['Forge Tools','JSON وHTML وCSS وJavaScript: تنسيق وضغط وتنظيف وتحويلات.','/studio'],['Forge Preview','اختبر الجوال واللوحي والحاسوب واكتشف مشاكل التخطيط.','/studio'],['Forge Learn','دروس وقوالب ومشاريع صغيرة تُفتح كمشاريع حقيقية.','/learn'],['الطرفية الذكية','اكتب «أضف صفحة تسجيل دخول» وراجع التغييرات قبل اعتمادها.','/studio']].map(([t,d,h])=><Link key={t} href={h} className="format-card"><span className="format-icon"><Code2 size={21}/></span><div><b>{t}</b><small>{d}</small></div></Link>)}
        </div>
      </section>

      <section className="how-section">
        <div className="container how-inner">
          <div><span className="eyebrow">سير العمل</span><h2>من الكود إلى ملفك</h2><p>ارفع ملفاً منفرداً أو مشروع ZIP، افتح الملفات وعدّلها، ثم افحص المعاينة ونزّل الناتج.</p></div>
          <ol className="steps">
            <li><span>01</span><div><b>أدخل الكود</b><p>ارفع ملف HTML أو CSS أو JavaScript، أو مشروع ZIP يحتوي على ملفات ومجلدات متعددة.</p></div></li>
            <li><span>02</span><div><b>عاين أو شغّل مشروعك</b><p>عاين صفحات HTML، أو افتح مشاريع React وNext.js في بيئة تشغيل StackBlitz.</p></div></li>
            <li><span>03</span><div><b>نزّل مشروعك</b><p>احفظ صفحة HTML أو نزّل ملفات المشروع كاملة بصيغة ZIP.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="container trust-section" aria-label="الخصوصية والأمان">
        <article><ShieldCheck size={22} aria-hidden="true"/><h3>تعمل في متصفحك</h3><p>تُعالج ملفاتك محلياً ولا تُرفع إلى خادم CODEFORGE.</p></article>
        <article><HardDrive size={22} aria-hidden="true"/><h3>حفظ تلقائي محلي</h3><p>تعود إلى مشروعك كما تركته على الجهاز نفسه، ويمكنك تنزيل نسخة ZIP في أي وقت.</p></article>
        <article><ExternalLink size={22} aria-hidden="true"/><h3>التشغيل الخارجي بموافقتك</h3><p>لا يُرسل أي مشروع إلى StackBlitz إلا بعد تأكيدك الصريح.</p></article>
      </section>

      <section className="container faq-section" aria-labelledby="faq-title">
        <div className="section-heading"><span className="eyebrow">أسئلة شائعة</span><h2 id="faq-title">كل ما تريد معرفته قبل أن تبدأ</h2></div>
        <div className="faq-list">{faq.map(f=><details key={f.q} className="faq-item"><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </section>

      <section className="container bottom-cta"><div><span className="eyebrow">CODEFORGE</span><h2>مساحة واحدة لأفكارك البرمجية.</h2><p>افهم بنية مشروعك، حرّر ملفاته، راجع الجودة، ثم اختبر النتيجة قبل تنزيلها.</p></div><Link href="/workspace" className="button button-dark">افتح المحرر <ArrowLeft size={16} aria-hidden="true"/></Link></section>
    </main>

    <SiteFooter/>
  </>;
}
