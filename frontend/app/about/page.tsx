import type {Metadata} from 'next';
import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
export const metadata:Metadata={title:'عن CODEFORGE',description:'CODEFORGE مساحة عمل عربية لرفع مشاريع الويب وتحريرها ومعاينتها وتنزيلها من المتصفح، مع تشغيل مشاريع React وNext.js عبر StackBlitz.',alternates:{canonical:'/about'}};
export default function About(){
 return <><SiteHeader current="/about"/>
 <main id="main" className="container content-page"><span className="eyebrow">عن المنصة</span><h1>عن CODEFORGE</h1><p className="content-intro">CODEFORGE مساحة عمل عربية للمطورين والمتعلمين: ارفع ملفاً أو مشروع ZIP، حرّر ملفاته، عاين صفحات HTML، ثم نزّل النتيجة، كل ذلك من المتصفح وبدون إنشاء حساب.</p>
 <section className="prose-section"><h2>مهمتنا</h2><p>نهدف إلى جعل تجربة أفكار الويب أسرع وأوضح، وبواجهة عربية من اليمين إلى اليسار. نركز على أساسيات الويب: HTML لبناء المحتوى، وCSS للتنسيق، وJavaScript للتفاعل، ونتيح كذلك استعراض مشاريع أكبر وتشغيلها في بيئة خارجية.</p></section>
 <section className="prose-section"><h2>ماذا يمكنك أن تفعل؟</h2><ul>
  <li>رفع ملف منفرد (HTML أو CSS أو JavaScript أو غيرها) أو مشروع ZIP متعدد الملفات والمجلدات.</li>
  <li>استعراض شجرة الملفات والبحث فيها، وإنشاء ملفات جديدة وإعادة تسميتها وحذفها، وتعيين ملف البداية.</li>
  <li>معاينة مشاريع HTML داخل إطار معزول في المتصفح.</li>
  <li>فتح مشاريع React وNext.js وغيرها من مشاريع npm في StackBlitz، بعد موافقتك الصريحة.</li>
  <li>تحليل مشاريع Python (بدون تنفيذ الكود) واستعراض أي أرشيف آخر.</li>
  <li>تنزيل صفحة HTML أو المشروع كاملاً بصيغة ZIP.</li>
  <li>العمل في <Link href="/studio">Forge Studio</Link>: محرر متعدد الملفات ومشاريع محفوظة ومعاينة فورية بأحجام الشاشات المختلفة.</li>
  <li>استخدام الطرفية: مطوّر المشروع يقترح تعديلات تعتمدها بنفسك، وForge AI يشرح الكود، وكاشف الأخطاء يحدد المكان والسبب والحل.</li>
  <li>التعلّم من <Link href="/learn">الدروس والقوالب</Link> الجاهزة، واستخدام أدوات JSON وHTML وCSS وJavaScript.</li>
 </ul></section>
 <section className="prose-section"><h2>كيف يعمل؟</h2><p>تتم قراءة الملفات ومعالجتها داخل متصفحك. تُحفظ نسخة عملك تلقائياً على جهازك فقط (في تخزين المتصفح) لتستعيدها عند العودة، ولا تُرسل إلى خادم CODEFORGE. الاستثناء الوحيد هو تشغيل المشروع في StackBlitz، وهو لا يحدث إلا بعد أن تؤكد ذلك بنفسك.</p></section>
 <section className="prose-section"><h2>ما حدود المنصة؟</h2><p>المساعد الذكي في CODEFORGE يعمل محلياً بقواعد وقوالب وليس نموذجاً لغوياً، فيفهم الأوامر المدعومة فقط. CODEFORGE لا تنفّذ Python ولا تعمل كخادم، ولا تزامن مشاريعك بين الأجهزة. ننصحك بتنزيل نسخة ZIP للاحتفاظ بمشروعك بشكل دائم، لأن مسح بيانات المتصفح يحذف النسخة المحفوظة محلياً.</p></section>
 <section className="prose-section"><h2>ابدأ الاستخدام</h2><p><Link href="/workspace">افتح محرر CODEFORGE</Link> أو اقرأ <Link href="/guide">دليل الاستخدام</Link>.</p></section></main>
 <SiteFooter/></>;
}
