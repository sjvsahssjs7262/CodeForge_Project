import type { MetadataRoute } from 'next';
import { BASE_PATH, SITE_URL } from '../lib/site';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  // robots.txt rules are evaluated from the host root, so project-site paths
  // must include the repository base path (for example /CodeForge_Project/admin).
  const path = (route: string) => `${BASE_PATH}${route}` || '/';

  return {
    rules: {
      userAgent: '*',
      // Keep workspace crawlable so Google can read its noindex directive.
      allow: path('/'),
      disallow: [path('/admin'), path('/account'), path('/share/'), path('/thank-you')]
    },
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
