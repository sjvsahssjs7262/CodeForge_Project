'use client';

import {useEffect, useState} from 'react';
import Link from 'next/link';
import {Code2, Menu, X} from 'lucide-react';
import {usePathname} from 'next/navigation';
import ThemeToggle from './ThemeToggle';

const links=[
  {href:'/studio',label:'الاستوديو'},
  {href:'/learn',label:'التعلّم'},
  {href:'/guide',label:'دليل الاستخدام'},
  {href:'/about',label:'عن المنصة'},
  {href:'/contact',label:'تواصل معنا'}
];

export default function SiteHeader({current}:{current?:string}){
  const [menuOpen,setMenuOpen]=useState(false);
  const pathname=usePathname();

  useEffect(()=>{setMenuOpen(false);},[pathname]);
  useEffect(()=>{
    if(!menuOpen)return;
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setMenuOpen(false);};
    window.addEventListener('keydown',onKey);
    return()=>window.removeEventListener('keydown',onKey);
  },[menuOpen]);

  return <header className="site-header">
    <div className="container header-inner">
      <Link className="brand" href="/" aria-label="CODEFORGE — الصفحة الرئيسية">
        <span className="brand-mark"><Code2 size={19} aria-hidden="true"/></span>
        <span>CODEFORGE</span>
      </Link>
      <nav id="primary-navigation" className={`main-nav${menuOpen?' is-open':''}`} aria-label="التنقل الرئيسي">
        {links.map(l=><Link key={l.href} href={l.href} aria-current={current===l.href||pathname.replace(/\/$/,'')===l.href?'page':undefined}>{l.label}</Link>)}
      </nav>
      <div className="header-actions">
        <ThemeToggle/>
        <Link href="/studio" className="button button-dark header-cta">افتح المحرر</Link>
        <button type="button" className="mobile-menu-toggle" aria-label={menuOpen?'إغلاق القائمة':'فتح القائمة'} aria-controls="primary-navigation" aria-expanded={menuOpen} onClick={()=>setMenuOpen(value=>!value)}>
          {menuOpen?<X size={20} aria-hidden="true"/>:<Menu size={20} aria-hidden="true"/>}
        </button>
      </div>
    </div>
  </header>;
}
