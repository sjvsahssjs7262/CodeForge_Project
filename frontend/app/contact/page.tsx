import type {Metadata} from 'next';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import {REPO} from '../../lib/site';
export const metadata:Metadata={title:'اتصل بنا',description:'أرسل ملاحظاتك وبلاغاتك حول CODEFORGE عبر GitHub.',alternates:{canonical:'/contact'}};
export default function Contact(){
 return <><SiteHeader current="/contact"/>
 <main id="main" className="container content-page"><h1>اتصل بنا</h1>
 <p className="content-intro">نستقبل الأسئلة والاقتراحات وبلاغات الأخطاء عبر GitHub Issues. تحتاج إلى حساب GitHub، ورسالتك ستكون علنية إن كان المستودع عاماً.</p>
 {REPO?<a className="button button-dark" href={`https://github.com/${REPO}/issues/new`} target="_blank" rel="noopener noreferrer">افتح رسالة جديدة</a>:<p>رابط التواصل يظهر بعد نشر الموقع من GitHub.</p>}
 </main><SiteFooter/></>;
}
