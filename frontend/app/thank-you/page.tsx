import Link from 'next/link';
import type {Metadata} from 'next';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
export const metadata:Metadata={title:'تم استلام رسالتك',robots:{index:false,follow:false}};
export default function ThankYou(){return <><SiteHeader/><main id="main" className="container content-page thanks-page"><span className="eyebrow">CODEFORGE</span><h1>شكراً لتواصلك</h1><p className="content-intro">تم إرسال رسالتك. سنراجعها ونرد عليك عند الحاجة.</p><Link className="button button-dark" href="/">العودة إلى الصفحة الرئيسية</Link></main><SiteFooter/></>}
