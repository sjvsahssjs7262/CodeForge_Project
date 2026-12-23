import type {Metadata} from 'next';
import Link from 'next/link';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import LearnClient from '../../components/studio/LearnClient';
import '../../components/studio/studio.css';
import {LEARN} from '../../lib/forge/learn';
import {SITE_URL} from '../../lib/site';
const ld={'@context':'https://schema.org','@graph':[{'@type':'CollectionPage',name:'Forge Learn',url:`${SITE_URL}/learn`,inLanguage:'ar',mainEntity:{'@type':'ItemList',itemListElement:LEARN.map((i,n)=>({'@type':'ListItem',position:n+1,name:i.title,url:`${SITE_URL}/learn/${i.id}`}))}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'الرئيسية',item:SITE_URL},{'@type':'ListItem',position:2,name:'تعلّم',item:`${SITE_URL}/learn`}]}]};
export const metadata:Metadata={title:'Forge Learn — دروس وقوالب ومشاريع',description:'تعلّم HTML وCSS وJavaScript بأمثلة حيّة، وابدأ من قوالب ومشاريع صغيرة جاهزة تُفتح مباشرة في Forge Studio.',alternates:{canonical:'/learn'}};
export default function LearnPage(){return <><SiteHeader current="/learn"/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(ld)}}/><main id="main" className="container lr-wrap"><span className="eyebrow">Forge Learn</span><h1>تعلّم بالتجربة داخل المحرر</h1><p className="hero-lead" style={{maxWidth:640}}>كل درس أو قالب يُفتح كمشروع حقيقي في <Link href="/studio" style={{textDecoration:'underline'}}>Forge Studio</Link>: عدّل الكود وشاهد النتيجة، ثم اطلب من الطرفية تطويره.</p><LearnClient/></main><SiteFooter/></>;}
