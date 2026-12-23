import type {Metadata} from 'next';
import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
export const metadata:Metadata={title:'شروط الاستخدام',description:'شروط استخدام منصة CODEFORGE لرفع مشاريع الويب وتحريرها ومعاينتها وتنزيلها.',alternates:{canonical:'/terms'}};
export default function Terms(){
 return <><SiteHeader current="/terms"/>
 <main id="main" className="container content-page"><span className="eyebrow">المعلومات القانونية</span><h1>شروط الاستخدام</h1><p className="content-intro">باستخدامك CODEFORGE، فإنك توافق على الشروط الموضحة في هذه الصفحة.</p>
 <section className="prose-section"><h2>استخدام الخدمة</h2><p>توفر CODEFORGE أداة تعمل في المتصفح لرفع ملفات ومشاريع الويب وتحريرها ومعاينتها وتنزيلها. يجوز لك استخدام الخدمة للأغراض القانونية، الشخصية أو التجارية، بما لا يخالف هذه الشروط.</p></section>
 <section className="prose-section"><h2>مسؤولية المحتوى والكود</h2><p>أنت مسؤول عن الملفات والكود الذي ترفعه أو تكتبه وعن حقوق استخدامه. لا تستخدم الأداة لإنشاء أو توزيع محتوى غير قانوني أو ضار أو ينتهك حقوق الآخرين، ولا ترفع كلمات مرور أو مفاتيح سرية أو بيانات شخصية حساسة.</p></section>
 <section className="prose-section"><h2>التخزين المحلي والنسخ الاحتياطي</h2><p>تُحفظ نسخة عملك في متصفحك فقط، وقد تُفقد عند مسح بيانات الموقع أو تغيير الجهاز أو المتصفح. أنت مسؤول عن تنزيل نسخة ZIP احتياطية من أي مشروع مهم.</p></section>
 <section className="prose-section"><h2>المعاينة والتشغيل الخارجي</h2><p>تُعرض معاينة HTML داخل إطار معزول، وقد تختلف النتيجة عن بيئة النشر الفعلية. تشغيل مشاريع npm يتم عبر خدمة StackBlitz الخارجية، وتخضع لشروطها وسياساتها، وتعتمد على المتصفح والمشروع والخدمة نفسها. اختبر أي ملف ناتج قبل استخدامه في بيئة إنتاج.</p></section>
 <section className="prose-section"><h2>الإعلانات</h2><p>قد يعرض الموقع إعلانات من جهات خارجية لتمويل الخدمة. لسنا مسؤولين عن محتوى هذه الإعلانات أو عن المواقع التي تقود إليها.</p></section>
 <section className="prose-section"><h2>التوفر والتغييرات</h2><p>نسعى إلى إبقاء الخدمة متاحة وتحسينها، لكن قد تتوقف بعض الوظائف مؤقتاً لأعمال الصيانة أو لأسباب تقنية. يجوز تحديث خصائص المنصة أو هذه الشروط عند الحاجة.</p></section>
 <section className="prose-section"><h2>حدود المسؤولية</h2><p>تُقدَّم الخدمة كما هي وفي حدود ما تسمح به القوانين المعمول بها. لا نضمن خلوها من الانقطاع أو الأخطاء، ولا نتحمل مسؤولية أي فقدان للبيانات أو أضرار ناتجة عن استخدام الملفات التي ينشئها المستخدم أو نشرها.</p></section>
 <section className="prose-section"><h2>التواصل</h2><p>للاستفسارات المتعلقة بهذه الشروط، يرجى زيارة صفحة <Link href="/contact">اتصل بنا</Link>.</p><p>آخر تحديث: 28 نوفمبر 2026.</p></section>
 </main><SiteFooter/></>;
}
