import Link from 'next/link';
import type {Metadata} from 'next';
import {ArrowLeft,SearchX} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
export const metadata:Metadata={title:'الصفحة غير موجودة',robots:{index:false,follow:false}};
export default function NotFound(){
 return <><SiteHeader/><main id="main" className="container content-page thanks-page"><SearchX size={38} color="#6b7480" aria-hidden="true"/><h1>الصفحة غير موجودة</h1><p className="content-intro">تحقق من الرابط، أو ارجع إلى الصفحة الرئيسية وابدأ من هناك.</p><Link href="/" className="button button-dark">الرئيسية <ArrowLeft size={16} aria-hidden="true"/></Link></main><SiteFooter/></>;
}
