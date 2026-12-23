// Values come from the GitHub Actions workflow; fallbacks are for local development.
export const BASE_PATH=process.env.NEXT_PUBLIC_BASE_PATH||'';
export const SITE_URL=(process.env.NEXT_PUBLIC_SITE_URL||'http://localhost:3000').replace(/\/$/,'');
export const REPO=process.env.NEXT_PUBLIC_GITHUB_REPO||'';
