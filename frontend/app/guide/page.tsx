import type {Metadata} from 'next';
import Link from 'next/link';
import AdsterraAd from '../../components/AdsterraAd';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import {faq} from '../../lib/faq';
export const metadata:Metadata={title:'دليل استخدام CODEFORGE',description:'دليل عملي: ارفع ملفات HTML وCSS وJavaScript أو مشروع ZIP، حرّر ملفاتك، عاين النتيجة، شغّل مشاريع React وNext.js ونزّل مشروعك.',alternates:{canonical:'/guide'}};

const faqSchema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:faq.map(f=>({'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}}))};

export default function Guide(){
 return <><SiteHeader current="/guide"/>
 <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqSchema)}}/>
 <main id="main" className="container content-page"><span className="eyebrow">مركز المساعدة</span><h1>دليل استخدام CODEFORGE</h1><p className="content-intro">من رفع الملفات إلى تنزيل النتيجة: كل ما تحتاجه لتبدأ في دقائق.</p>
 <section className="prose-section"><h2>1. ارفع ملفاتك أو الصق كودك</h2><p>افتح <Link href="/workspace">المحرر</Link> واختر «رفع ملف منفرد أو مشروع ZIP»، أو الصق الكود مباشرة في المحرر. حدود الأرشيف: 100 ميجابايت إجمالاً، و25 ميجابايت للملف الواحد، و500 ملف. يمكنك لصق مستند HTML كاملاً أو جزءاً منه، أو CSS أو JavaScript منفرداً، وتتولى المنصة تجهيزه في صفحة صالحة.</p><pre className="guide-code">{`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>صفحتي الأولى</title>
</head>
<body>
  <h1>مرحباً بالعالم</h1>
  <p>هذه أول صفحة ويب لي.</p>
</body>
</html>`}</pre></section>
 <AdsterraAd unit="rectangle300"/>
 <section className="prose-section"><h2>2. تصفّح مشروعك وحرّره</h2><p>عند رفع ZIP تظهر شجرة الملفات مع بحث سريع. اختر ملفاً لتحريره، وأنشئ ملفات جديدة، وأعد تسمية الملف أو احذفه، وعيّن ملف البداية. تُحفظ التعديلات تلقائياً على جهازك، ويظهر مؤشر الحفظ بجانب ملخص المشروع.</p><p>اختصارات المحرر: <b>Tab</b> للمسافة البادئة، و<b>Shift + Tab</b> لإزالتها، و<b>Ctrl/⌘ + Enter</b> للمعاينة أو التشغيل، و<b>Ctrl/⌘ + S</b> للتنزيل. للخروج من المحرر بلوحة المفاتيح اضغط <b>Esc</b> ثم <b>Tab</b>.</p></section>
 <section className="prose-section"><h2>3. عاين أو شغّل المشروع</h2><p>تُعاين مشاريع HTML داخل CODEFORGE بعد دمج ملفات CSS وJavaScript والصور المحلية تلقائياً. أما مشاريع React وVite وNext.js وnpm فتُفتح في StackBlitz بعد تأكيدك، وتحتاج إلى سكربت <code dir="ltr">dev</code> أو <code dir="ltr">start</code> في ملف package.json. مشاريع Python تُحلَّل دون تنفيذ، وغيرها من الأرشيفات يُستعرض ويُنزَّل فقط.</p></section>
 <section className="prose-section"><h2>4. استخدم الطرفية والأدوات</h2><p>في <Link href="/studio">Forge Studio</Link> افتح الطرفية: اكتب في «مطوّر المشروع» مثلاً «أضف صفحة تسجيل دخول» وراجع الفروقات قبل الاعتماد، واسأل Forge AI «اشرح المشروع» أو «ما المشاكل؟»، وافتح «كاشف الأخطاء» للانتقال إلى السطر وإصلاح ما يمكن تلقائياً. من اللوحة الجانبية استخدم Forge Preview لفحص الجوال واللوحي، وForge Tools لتنسيق وضغط JSON وHTML وCSS وJavaScript. اختصارات: Ctrl+Enter لتحديث المعاينة وCtrl+S للحفظ. وللتعلّم ابدأ من <Link href="/learn">دروس وقوالب Forge Learn</Link>.</p></section>
 <section className="prose-section"><h2>5. نزّل النتيجة</h2><p>للصفحات المنفردة اضغط «تنزيل HTML» لحفظ index.html. أما المشاريع فنزّلها بصيغة ZIP تحتوي تعديلاتك، وانشرها لاحقاً على أي استضافة مناسبة.</p></section>
 <section className="prose-section"><h2>أسئلة شائعة</h2>
  {faq.map(f=><div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}
  <p><Link href="/workspace">افتح المحرر</Link> وابدأ الآن.</p></section>
 </main><SiteFooter/></>;
}
