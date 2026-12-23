'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
// Progressive enhancement: nothing is hidden unless JS runs and the user has not asked for reduced motion.
const SEL='.format-card,.steps li,.trust-section article,.faq-item,.lr-card,.section-heading,.prose-section,.bottom-cta,.how-inner>*';
export default function MotionInit(){
  const path=usePathname();
  useEffect(()=>{
    if(typeof IntersectionObserver==='undefined'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const els=Array.from(document.querySelectorAll<HTMLElement>(SEL));
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){(e.target as HTMLElement).classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px',threshold:0.08});
    els.forEach(el=>{const i=el.parentElement?Math.min(5,Array.prototype.indexOf.call(el.parentElement.children,el)):0;el.classList.add('rv');el.style.setProperty('--rv-d',i*70+'ms');io.observe(el);});
    const safety=window.setTimeout(()=>els.forEach(el=>el.classList.add('in')),3000);
    return()=>{io.disconnect();window.clearTimeout(safety);};
  },[path]);
  useEffect(()=>{
    const root=document.documentElement;let raf=0;
    const onScroll=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const h=root.scrollHeight-innerHeight;root.style.setProperty('--scroll',h>0?String(Math.min(1,scrollY/h)):'0');if(scrollY>8)root.setAttribute('data-scrolled','');else root.removeAttribute('data-scrolled');});};
    onScroll();addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
    const fine=matchMedia('(hover: hover) and (pointer: fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onMove=(e:PointerEvent)=>{const t=(e.target as HTMLElement|null)?.closest<HTMLElement>('.format-card,.lr-card');if(!t)return;const r=t.getBoundingClientRect();t.style.setProperty('--mx',e.clientX-r.left+'px');t.style.setProperty('--my',e.clientY-r.top+'px');};
    if(fine)document.addEventListener('pointermove',onMove,{passive:true});
    let tm=0;const mo=new MutationObserver(()=>{root.classList.add('theme-anim');window.clearTimeout(tm);tm=window.setTimeout(()=>root.classList.remove('theme-anim'),400);});mo.observe(root,{attributes:true,attributeFilter:['data-theme']});
    return()=>{cancelAnimationFrame(raf);removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);document.removeEventListener('pointermove',onMove);mo.disconnect();};
  },[]);
  return <div className="scroll-progress" aria-hidden="true"/>;
}
