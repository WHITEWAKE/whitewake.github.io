import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(REPO_ROOT, 'dist');

const EXPECTED_HTML_ROUTES = [
  'index.html',
  'asterra.html',
  'personagens.html',
  'sydney-smoke.html',
  'volumes.html',
  'lancamentos.html',
  'galeria.html',
  'arquivo.html',
  '404.html',
  'en/index.html',
  'en/asterra.html',
  'en/characters.html',
  'en/sydney-smoke.html',
  'en/volumes.html',
  'en/releases.html',
  'en/gallery.html',
  'en/archive.html',
  'en/404.html',
  'ru/index.html',
  'ru/asterra.html',
  'ru/characters.html',
  'ru/sydney-smoke.html',
  'ru/volumes.html',
  'ru/releases.html',
  'ru/gallery.html',
  'ru/archive.html',
  'ru/404.html',
];

const EXPECTED_PRESERVED_ROOT_FILES = [
  '.nojekyll',
  'robots.txt',
  'sitemap.xml',
  '91f9947d37d742918fbe9986193119d5.txt',
  'BingSiteAuth.xml',
  'google1ccc9ffab3d7fbc3.html',
  'pinterest-d12e9.html',
];

const FORBIDDEN_DIST_ENTRIES = [
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'astro.config.mjs',
  'node_modules',
  'src',
  'scripts',
];

const errors = [];

if (!fs.existsSync(DIST_DIR)) {
  console.error('[FAIL] dist/ directory does not exist. Run npm run build first.');
  process.exit(1);
}

for (const rel of EXPECTED_HTML_ROUTES) {
  const full = path.join(DIST_DIR, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing compiled route: dist/${rel}`);
  }
}

for (const rel of EXPECTED_PRESERVED_ROOT_FILES) {
  const full = path.join(DIST_DIR, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing preserved root verification/SEO file: dist/${rel}`);
  }
}

for (const rel of FORBIDDEN_DIST_ENTRIES) {
  const full = path.join(DIST_DIR, rel);
  if (fs.existsSync(full)) {
    errors.push(`Forbidden development file leaked into dist/: dist/${rel}`);
  }
}

const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
let sitemapLocCount = 0;
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  sitemapLocCount = locs.length;
  if (sitemapLocCount !== 24) {
    errors.push(`Expected 24 <loc> entries in dist/sitemap.xml, found ${sitemapLocCount}`);
  }
  if (xml.includes('404.html')) {
    errors.push('dist/sitemap.xml must not index 404.html pages');
  }
}

if (errors.length > 0) {
  console.error('[VERIFY-SYNC-PLAN FAILED]');
  for (const err of errors) {
    console.error(' -', err);
  }
  process.exit(1);
}

console.log('[VERIFY-SYNC-PLAN PASS — Option A Read-Only Check]');
console.log(` - Compiled HTML routes verified: ${EXPECTED_HTML_ROUTES.length}/27`);
console.log(` - Preserved verification/SEO files: ${EXPECTED_PRESERVED_ROOT_FILES.length}/7`);
console.log(` - Canonical sitemap URLs: ${sitemapLocCount}/24`);
console.log(' - Source files in dist/: 0 (safe to sync dist/ -> main upon future authorization)');

