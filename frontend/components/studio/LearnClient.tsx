'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {LEARN,LearnItem} from '../../lib/forge/learn';
import {mkFile,pickEntry,uid} from '../../lib/forge/core';
import {saveProject} from '../../lib/forge/store';
import {useDone} from '../../lib/forge/progress';
const KIND={lesson:'درس',template:'قالب',mini:'مشروع صغير'} as const;
export default function LearnClient(){
  const router=useRouter();const [done]=useDone();const doneCount=LEARN.filter(i=>done.includes(i.id)).length;const [busy,setBusy]=useState('');const [err,setErr]=useState('');
  async function start(i:LearnItem){setBusy(i.id);setErr('');try{const files=Object.entries(i.files).map(([p,d])=>mkFile(p,d));const id=uid();await saveProject({id,name:i.title,files,entry:pickEntry(files),updatedAt:Date.now()});router.push('/studio?open='+id);}catch{setErr('تعذر حفظ المشروع في هذا المتصفح (قد يكون التخزين المحلي معطلاً).');setBusy('');}}
  const groups:(keyof typeof KIND)[]=['lesson','mini','template'];
  return <><div style={{margin:'16px 0 8px'}}><p className="st-mut" style={{margin:'0 0 6px'}}>تقدّمك: {doneCount} من {LEARN.length}</p><div role="progressbar" aria-label="تقدّمك في التعلّم" aria-valuemin={0} aria-valuemax={LEARN.length} aria-valuenow={doneCount} style={{height:8,borderRadius:99,background:'var(--line,#e4e7ec)',overflow:'hidden'}}><div style={{height:'100%',width:(doneCount/LEARN.length*100)+'%',background:'var(--accent,#0f766e)'}}/></div></div>{err&&<p className="upload-error" role="alert">{err}</p>}{groups.map(g=><section key={g} aria-labelledby={'h-'+g}><h2 id={'h-'+g}>{g==='lesson'?'دروس تفاعلية':g==='mini'?'مشاريع صغيرة':'قوالب جاهزة'}</h2><div className="lr-grid">{LEARN.filter(i=>i.kind===g).map(i=><article key={i.id} className="lr-card"><span className="lr-tag">{KIND[i.kind]} · {i.level}{done.includes(i.id)&&' · ✓ منجز'}</span><h3>{i.title}</h3><p>{i.desc}</p>{i.steps&&<ol>{i.steps.map(s=><li key={s}>{s}</li>)}</ol>}<div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:'auto'}}><button className="button button-dark" disabled={busy===i.id} onClick={()=>start(i)}>{busy===i.id?'جارٍ الفتح…':'افتحه في Studio'}</button><Link className="button button-light" href={'/learn/'+i.id}>التفاصيل</Link></div></article>)}</div></section>)}</>;
}
