import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('out');
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
const failures = [];

function fail(message) { failures.push(message); }
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

for (const required of ['index.html', 'robots.txt', 'sitemap.xml', '.nojekyll']) {
  if (!fs.existsSync(path.join(outDir, required))) fail(`Missing required export file: ${required}`);
}

if (!fs.existsSync(outDir)) {
  fail('The Next.js export directory "out" does not exist.');
} else {
  const robots = fs.existsSync(path.join(outDir, 'robots.txt'))
    ? fs.readFileSync(path.join(outDir, 'robots.txt'), 'utf8') : '';
  const sitemap = fs.existsSync(path.join(outDir, 'sitemap.xml'))
    ? fs.readFileSync(path.join(outDir, 'sitemap.xml'), 'utf8') : '';

  if (siteUrl && !robots.includes(`Sitemap: ${siteUrl}/sitemap.xml`)) {
    fail(`robots.txt does not point to ${siteUrl}/sitemap.xml`);
  }
  for (const route of ['/admin', '/account', '/share/', '/thank-you']) {
    const expected = `${basePath}${route}`;
    if (!robots.includes(expected)) fail(`robots.txt is missing the base-path-aware rule: ${expected}`);
  }
  if (siteUrl && /<loc>https?:\/\/[^<]+<\/loc>/g.test(sitemap)) {
    for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      if (!loc.startsWith(`${siteUrl}/`)) fail(`Sitemap URL is outside the configured site path: ${loc}`);
    }
  } else if (!sitemap.includes('<urlset')) {
    fail('sitemap.xml is missing a valid urlset.');
  }

  const htmlFiles = walk(outDir).filter(file => file.endsWith('.html'));
  const cssFiles = walk(path.join(outDir, '_next', 'static', 'css')).filter(file => file.endsWith('.css'));
  const assetRefs = [];
  for (const file of htmlFiles) {
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
      if (match[1].includes('/_next/')) assetRefs.push({ from: file, url: match[1] });
    }
  }
  for (const file of cssFiles) {
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      if (match[1].includes('/_next/')) assetRefs.push({ from: file, url: match[1] });
    }
  }

  if (!assetRefs.length) fail('No Next.js static assets were found referenced by exported HTML/CSS.');
  for (const ref of assetRefs) {
    let pathname;
    try { pathname = new URL(ref.url, `${siteUrl || 'https://example.invalid'}/`).pathname; }
    catch { fail(`Invalid asset URL in ${ref.from}: ${ref.url}`); continue; }
    const expectedPrefix = `${basePath}/_next/`;
    if (!pathname.startsWith(expectedPrefix)) {
      fail(`Asset URL is missing the configured base path (${basePath}): ${ref.url}`);
      continue;
    }
    const relative = pathname.slice(basePath.length + 1);
    if (!fs.existsSync(path.join(outDir, relative))) {
      fail(`Referenced static asset is absent from the export: ${pathname}`);
    }
  }
}

if (failures.length) {
  console.error('Static export verification failed:');
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
console.log(`Static export verified: base path "${basePath || '/'}", site URL "${siteUrl}".`);
