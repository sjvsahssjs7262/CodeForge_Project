import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import SiteHeader from '../../../components/SiteHeader';
import SiteFooter from '../../../components/SiteFooter';
import StartButton from '../../../components/studio/StartButton';
import LessonDone from '../../../components/studio/LessonDone';
import '../../../components/studio/studio.css';
import {LEARN} from '../../../lib/forge/learn';
import {SITE_URL} from '../../../lib/site';
const KIND={lesson:'درس',template:'قالب',mini:'مشروع صغير'} as const;
export const dynamicParams=false;
export function generateStaticParams(){return LEARN.map(i=>({id:i.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
  const {id}=await params;const i=LEARN.find(x=>x.id===id);if(!i)return {};
  const title=`${i.title} — ${KIND[i.kind]} ${i.level}`;const description=`${i.desc} جرّبه مباشرة في Forge Studio: عدّل الكود وشاهد النتيجة فوراً، دون تسجيل.`;
  return {title,description,alternates:{canonical:`/learn/${i.id}`},openGraph:{type:'article',url:`${SITE_URL}/learn/${i.id}`,title,description,locale:'ar_AR',images:[{url:'/og-codeforge.png',width:1200,height:630,alt:i.title}]},twitter:{card:'summary_large_image',title,description}};
}
export default async function LearnItemPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params;const i=LEARN.find(x=>x.id===id);if(!i)notFound();
  const url=`${SITE_URL}/learn/${i.id}`;const related=LEARN.filter(x=>x.id!==i.id&&x.kind===i.kind).slice(0,3);
  const sameKind=LEARN.filter(x=>x.kind===i.kind);const at=sameKind.findIndex(x=>x.id===i.id);const prev=sameKind[at-1],next=sameKind[at+1];
  const ld={'@context':'https://schema.org','@graph':[
    {'@type':'LearningResource','@id':`${url}#resource`,name:i.title,description:i.desc,url,inLanguage:'ar',educationalLevel:i.level==='مبتدئ'?'Beginner':'Intermediate',learningResourceType:KIND[i.kind],isAccessibleForFree:true,teaches:'HTML, CSS, JavaScript',isPartOf:{'@type':'WebSite','@id':`${SITE_URL}/#website`}},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'الرئيسية',item:SITE_URL},{'@type':'ListItem',position:2,name:'تعلّم',item:`${SITE_URL}/learn`},{'@type':'ListItem',position:3,name:i.title,item:url}]}]};
  return <><SiteHeader current="/learn"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/>
    <main id="main" className="container lr-wrap" style={{maxWidth:860}}>
      <nav aria-label="مسار التنقل" className="st-mut"><Link href="/">الرئيسية</Link> › <Link href="/learn">تعلّم</Link> › <span aria-current="page">{i.title}</span></nav>
      <span className="lr-tag">{KIND[i.kind]} · {i.level}</span><h1>{i.title}</h1><p className="hero-lead" style={{maxWidth:640}}>{i.desc}</p>
      <p style={{display:'flex',gap:8,flexWrap:'wrap'}}><StartButton id={i.id}/><LessonDone id={i.id}/></p>
      {i.steps&&<section aria-labelledby="steps"><h2 id="steps">جرّب بنفسك</h2><ol>{i.steps.map(s=><li key={s}>{s}</li>)}</ol></section>}
      <section aria-labelledby="code"><h2 id="code">الكود الكامل</h2><p className="st-mut">{Object.keys(i.files).length} ملفات. افتحها في Studio لتعديلها ومعاينتها.</p>
        {Object.entries(i.files).map(([p,c])=><details key={p} open={p==='index.html'} className="faq-item"><summary dir="ltr">{p}</summary><pre dir="ltr" style={{overflow:'auto',margin:0,padding:12,fontSize:13,lineHeight:1.6}}><code>{c}</code></pre></details>)}</section>
      {(prev||next)&&<nav aria-label="التنقل بين العناصر" style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap',margin:'28px 0'}}>{prev?<Link className="button button-light" href={`/learn/${prev.id}`}>→ {prev.title}</Link>:<span/>}{next&&<Link className="button button-dark" href={`/learn/${next.id}`}>{next.title} ←</Link>}</nav>}
      {related.length>0&&<section aria-labelledby="rel"><h2 id="rel">المزيد</h2><ul>{related.map(r=><li key={r.id}><Link href={`/learn/${r.id}`}>{r.title}</Link> — {r.desc}</li>)}</ul></section>}
    </main><SiteFooter/></>;
}
