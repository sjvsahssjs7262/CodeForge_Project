'use client';
import Link from 'next/link';
import {RefreshCw} from 'lucide-react';

export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){
  return <main id="main" className="container content-page thanks-page" role="alert">
    <h1>حدث خطأ غير متوقع</h1>
    <p className="content-intro">تعذر تحميل هذه الصفحة. جرّب مرة أخرى، وإن استمرت المشكلة فارجع إلى الرئيسية.</p>
    <div className="hero-actions" style={{justifyContent:'center'}}>
      <button type="button" className="button button-dark" onClick={()=>reset()}><RefreshCw size={15} aria-hidden="true"/> إعادة المحاولة</button>
      <Link href="/" className="button button-light">الرئيسية</Link>
    </div>
  </main>;
}
