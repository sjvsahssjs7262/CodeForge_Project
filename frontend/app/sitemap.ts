export const dynamic='force-static';
import type {MetadataRoute} from 'next';
import {SITE_URL} from '../lib/site';
import {LEARN} from '../lib/forge/learn';
const base=SITE_URL;const updated=new Date('2026-12-15');
export default function sitemap():MetadataRoute.Sitemap{
  const core=[['',1,'weekly'],['/learn',0.85,'weekly'],['/guide',0.7,'monthly'],['/about',0.6,'monthly'],['/contact',0.4,'yearly'],['/privacy',0.3,'yearly'],['/terms',0.3,'yearly']] as const;
  return [...core.map(([p,priority,changeFrequency])=>({url:`${base}${p}/`,lastModified:updated,changeFrequency,priority})),...LEARN.map(i=>({url:`${base}/learn/${i.id}/`,lastModified:updated,changeFrequency:'monthly' as const,priority:0.7}))];
}
