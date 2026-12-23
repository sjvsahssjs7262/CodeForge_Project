export const dynamic='force-static';
import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Keep /workspace crawlable so Google can fetch its Next.js RSC resources
      // and read the noindex directive supplied by the workspace layout.
      allow: '/',
      disallow: ['/admin', '/account', '/share/', '/thank-you']
    },
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
