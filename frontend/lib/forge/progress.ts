// Local-only learning progress. Stored in this browser's localStorage; nothing is sent to a server.
import {useEffect,useState} from 'react';
const KEY='codeforge:learn:done:v1';
const EVT='forge-progress';

export function readDone():string[]{
  try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter((x):x is string=>typeof x==='string'):[];}
  catch{return [];}
}
export function toggleDone(id:string):string[]{
  const cur=readDone();const next=cur.includes(id)?cur.filter(x=>x!==id):[...cur,id];
  try{localStorage.setItem(KEY,JSON.stringify(next));window.dispatchEvent(new Event(EVT));}catch{/* storage may be blocked (private mode) */}
  return next;
}
// Starts empty on server and first client render (hydration-safe), then loads after mount.
export function useDone():[string[],(id:string)=>void]{
  const [done,setDone]=useState<string[]>([]);
  useEffect(()=>{
    const sync=()=>setDone(readDone());
    sync();
    window.addEventListener(EVT,sync);window.addEventListener('storage',sync);
    return()=>{window.removeEventListener(EVT,sync);window.removeEventListener('storage',sync);};
  },[]);
  return [done,(id:string)=>{setDone(toggleDone(id));}];
}
