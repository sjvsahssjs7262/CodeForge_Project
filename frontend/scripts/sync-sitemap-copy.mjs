import fs from 'node:fs';
import path from 'node:path';

const frontendDir = process.cwd();
const exportDir = path.join(frontendDir, 'out');
const source = path.join(exportDir, 'sitemap.xml');
const exportCopy = path.join(exportDir, 'sitemap-capa.xml');
const publicCopy = path.join(frontendDir, 'public', 'sitemap-capa.xml');

if (!fs.existsSync(source)) {
  console.error('Cannot create sitemap-capa.xml: the generated out/sitemap.xml file is missing.');
  process.exit(1);
}

const sitemap = fs.readFileSync(source);
if (!sitemap.toString('utf8').includes('<urlset')) {
  console.error('Cannot create sitemap-capa.xml: sitemap.xml does not contain a urlset.');
  process.exit(1);
}

// Keep the original sitemap.xml untouched. The alternate file is an exact copy,
// so both files always contain the same canonical URLs and metadata.
fs.mkdirSync(path.dirname(exportCopy), { recursive: true });
fs.mkdirSync(path.dirname(publicCopy), { recursive: true });
fs.writeFileSync(exportCopy, sitemap);
fs.writeFileSync(publicCopy, sitemap);
console.log('Created sitemap-capa.xml as an exact copy of the generated sitemap.xml.');
