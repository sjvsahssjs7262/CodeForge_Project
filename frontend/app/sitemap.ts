import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';
import { LEARN } from '../lib/forge/learn';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const core = [
    ['', 1.0, 'weekly'],
    ['/learn', 0.9, 'weekly'],
    ['/guide', 0.8, 'monthly'],
    ['/languages', 0.6, 'monthly'],
    ['/pricing', 0.6, 'monthly'],
    ['/about', 0.5, 'monthly'],
    ['/contact', 0.4, 'yearly'],
    ['/privacy', 0.3, 'yearly'],
    ['/terms', 0.3, 'yearly']
  ] as const;

  const now = new Date();
  const normalizeUrl = (path: string) => `${SITE_URL}${path || ''}/`;

  return [
    ...core.map(([path, priority, changeFrequency]) => ({
      url: normalizeUrl(path),
      lastModified: now,
      changeFrequency,
      priority
    })),
    ...LEARN.map(item => ({
      url: normalizeUrl(`/learn/${item.id}`),
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7
    }))
  ];
}
