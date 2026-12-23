'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {LEARN} from '../../lib/forge/learn';
import {mkFile,pickEntry,uid} from '../../lib/forge/core';
import {saveProject} from '../../lib/forge/store';
export default function StartButton({id,label='افتحه في Studio'}:{id:string;label?:string}){
  const router=useRouter();const [busy,setBusy]=useState(false);const [err,setErr]=useState('');
  async function go(){const i=LEARN.find(x=>x.id===id);if(!i)return;setBusy(true);setErr('');try{const files=Object.entries(i.files).map(([p,d])=>mkFile(p,d));const pid=uid();await saveProject({id:pid,name:i.title,files,entry:pickEntry(files),updatedAt:Date.now()});router.push('/studio?open='+pid);}catch{setErr('تعذر حفظ المشروع في هذا المتصفح (قد يكون التخزين المحلي معطلاً).');setBusy(false);}}
  return <><button className="button button-dark" disabled={busy} onClick={go}>{busy?'جارٍ الفتح…':label}</button>{err&&<p className="upload-error" role="alert">{err}</p>}</>;
}
