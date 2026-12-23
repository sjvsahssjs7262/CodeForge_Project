import Link from 'next/link';
import {Code2} from 'lucide-react';
import CopyrightYear from './CopyrightYear';

export default function SiteFooter(){
  return <footer className="site-footer"><div className="container footer-inner">
    <Link className="brand footer-brand" href="/"><span className="brand-mark"><Code2 size={17} aria-hidden="true"/></span><span>CODEFORGE</span></Link>
    <nav aria-label="روابط الموقع"><Link href="/studio">Studio</Link><Link href="/learn">تعلّم</Link><Link href="/workspace/classic">المحرر الكلاسيكي</Link><Link href="/guide">دليل الاستخدام</Link><Link href="/about">عن المنصة</Link><Link href="/privacy">الخصوصية</Link><Link href="/terms">الشروط</Link><Link href="/contact">اتصل بنا</Link></nav>
    <span className="copyright">© <CopyrightYear/> CODEFORGE</span>
  </div></footer>;
}
