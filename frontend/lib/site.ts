// Canonical deployment settings for the CODEFORGE GitHub Pages project site.
// GitHub Actions may override these values for a custom domain or another host.
const configuredBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === 'production' ? '/CodeForge_Project' : '');
export const BASE_PATH = configuredBasePath === '/' ? '' : configuredBasePath.replace(/\/$/, '');

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sjvsahssjs7262.github.io/CodeForge_Project';
export const SITE_URL = configuredSiteUrl.replace(/\/$/, '');

export const REPO = process.env.NEXT_PUBLIC_GITHUB_REPO ?? 'sjvsahssjs7262/CodeForge_Project';
