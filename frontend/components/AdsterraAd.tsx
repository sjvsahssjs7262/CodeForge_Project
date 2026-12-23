'use client';

import {useEffect,useRef} from 'react';

type Props={unit:'banner728'|'rectangle300'};

const units={
  banner728:{
    key:'eefbdbb2da5f738857163213e3c3c799',
    width:728,
    height:90,
    src:'https://bauval.org/22/eefbdbb2da5f738857163213e3c3c799'
  },
  rectangle300:{
    key:'d7cd6701f19297d7c1090767b1503c58',
    width:300,
    height:250,
    src:'https://bauval.org/22/d7cd6701f19297d7c1090767b1503c58'
  }
} as const;

declare global {
  interface Window {
    atOptions?: {
      key:string;
      format:string;
      height:number;
      width:number;
      params:Record<string,never>;
    };
  }
}

export default function AdsterraAd({unit}:Props){
  const container=useRef<HTMLDivElement>(null);

  useEffect(()=>{
    const config=units[unit];
    const host=container.current;
    if(!host) return;
    let script:HTMLScriptElement|null=null;
    const load=()=>{
      if(script) return;
      window.atOptions={key:config.key,format:'iframe',height:config.height,width:config.width,params:{}};
      script=document.createElement('script');
      script.src=config.src;
      script.async=true;
      script.dataset.adsterraUnit=unit;
      host.appendChild(script);
    };
    // Load the ad script only when the slot approaches the viewport (faster first paint, fewer wasted impressions).
    let observer:IntersectionObserver|null=null;
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer?.disconnect();load();}},{rootMargin:'300px'});
      observer.observe(host);
    }else load();
    return ()=>{
      observer?.disconnect();
      script?.remove();
      host.replaceChildren();
    };
  },[unit]);

  const config=units[unit];
  return <aside className={`adsterra-slot adsterra-${unit}`} aria-label="إعلان">
    <span className="adsterra-label">إعلان</span>
    <div ref={container} className="adsterra-frame" style={{width:config.width,height:config.height}}/>
  </aside>;
}
