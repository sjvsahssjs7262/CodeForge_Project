'use client';
import {useEffect} from 'react';

// Registers the offline service worker in production only. Renders nothing, so it cannot affect hydration.
export default function ServiceWorkerRegister(){
  useEffect(()=>{
    if(process.env.NODE_ENV!=='production'||!('serviceWorker' in navigator))return;
    const go=()=>{navigator.serviceWorker.register(`${process.env.NEXT_PUBLIC_BASE_PATH||''}/sw.js`).catch(()=>{});};
    if(document.readyState==='complete'){go();return;}
    window.addEventListener('load',go,{once:true});
    return()=>window.removeEventListener('load',go);
  },[]);
  return null;
}
