'use client';
import {useEffect,useState} from 'react';
import {Moon,Sun} from 'lucide-react';

type Theme='light'|'dark';

export default function ThemeToggle(){
  const [theme,setTheme]=useState<Theme|null>(null);

  // Read browser preferences only after hydration. Mutating <html> in an
  // inline pre-hydration script can make the browser DOM differ from the
  // server-rendered tree before React attaches to it.
  useEffect(()=>{
    let next:Theme='light';
    try{
      const saved=localStorage.getItem('cf-theme');
      if(saved==='light'||saved==='dark') next=saved;
      else next=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
    }catch{
      next=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
    }
    document.documentElement.setAttribute('data-theme',next);
    setTheme(next);
  },[]);

  function toggle(){
    const next:Theme=theme==='dark'?'light':'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme',next);
    try{localStorage.setItem('cf-theme',next);}catch{}
  }

  const dark=theme==='dark';
  return <button type="button" className="theme-toggle" onClick={toggle} aria-label={dark?'التبديل إلى الوضع الفاتح':'التبديل إلى الوضع الداكن'} title={dark?'الوضع الفاتح':'الوضع الداكن'}>
    {theme===null?<span style={{width:18,height:18}} aria-hidden="true"/>:dark?<Sun size={18} aria-hidden="true"/>:<Moon size={18} aria-hidden="true"/>}
  </button>;
}
