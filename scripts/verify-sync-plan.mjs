import { execFileSync } from 'node:child_process';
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

const EXPECTED_FONT_LICENSES = [
  'assets/fonts/LICENSES/CormorantGaramond-OFL-1.1.txt',
  'assets/fonts/LICENSES/Inter-OFL-1.1.txt',
];

const FORBIDDEN_DIST_ENTRIES = [
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'astro.config.mjs',
  'node_modules',
  'src',
  'scripts',
  '.astro',
  'WHITEWAKE_DEVELOPMENT_CHECKPOINT.md',
  'WHITEWAKE_BLENDER_WEB_INTEGRATION.md',
  'WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md',
];

const errors = [];

if (!fs.existsSync(DIST_DIR)) {
  console.error('[FAIL] dist/ directory does not exist. Run npm run build first.');
  process.exit(1);
}

for (const rel of EXPECTED_HTML_ROUTES) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing compiled route: dist/${rel}`);
  }
}

for (const rel of EXPECTED_PRESERVED_ROOT_FILES) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing preserved root verification/SEO file: dist/${rel}`);
  }
}

for (const rel of EXPECTED_FONT_LICENSES) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing OFL-1.1 font license notice: dist/${rel}`);
  }
}

for (let i = 1; i <= 13; i += 1) {
  const num = String(i).padStart(2, '0');
  const masterRel = `assets/images/img-${num}.webp`;
  if (!fs.existsSync(path.join(DIST_DIR, masterRel))) {
    errors.push(`Missing master artwork in dist/: ${masterRel}`);
  }
  for (const w of [320, 480, 640, 960]) {
    const derivRel = `assets/images/responsive/img-${num}-${w}.webp`;
    if (!fs.existsSync(path.join(DIST_DIR, derivRel))) {
      errors.push(`Missing responsive artwork derivative in dist/: ${derivRel}`);
    }
  }
}

const RC03_OFFICIAL_MASTERS = [
  'assets/images/whitewake-wordmark.png',
  'assets/images/asterra-panorama.png',
  'assets/images/whitewake-volume-01-cover.png',
];

const RC03_DERIVATIVES = [
  ...[240, 360, 480, 720].map((w) => `assets/images/responsive/whitewake-wordmark-${w}.webp`),
  ...[480, 768, 1024, 1440, 1920, 2048].map((w) => `assets/images/responsive/asterra-panorama-${w}.webp`),
  ...[400, 640, 960].map((w) => `assets/images/responsive/whitewake-volume-01-cover-${w}.webp`),
];

for (const rel of [...RC03_OFFICIAL_MASTERS, ...RC03_DERIVATIVES]) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing RC03 official asset in dist/: ${rel}`);
  }
}

const indexNowWorkflow = path.join(REPO_ROOT, '.github', 'workflows', 'indexnow.yml');
if (!fs.existsSync(indexNowWorkflow)) {
  errors.push('Missing .github/workflows/indexnow.yml');
}

for (const rel of FORBIDDEN_DIST_ENTRIES) {
  if (fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Forbidden development/doc file leaked into dist/: dist/${rel}`);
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

// Read-only comparison against legacy `main` tree to detect obsolete files to retire on future sync
let legacyMainFiles = [];
let obsoleteOnMain = [];
let newInDist = [];
try {
  const mainListRaw = execFileSync('git', ['ls-tree', '-r', '--name-only', 'main'], {
    cwd: REPO_ROOT,
    encoding: 'utf-8',
  });
  legacyMainFiles = mainListRaw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('.github/') && s !== 'README.md');

  obsoleteOnMain = legacyMainFiles.filter((rel) => !fs.existsSync(path.join(DIST_DIR, rel)));

  const walkDist = (dir, prefix = '') => {
    let out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        out = out.concat(walkDist(path.join(dir, entry.name), rel));
      } else {
        out.push(rel);
      }
    }
    return out;
  };
  const mainSet = new Set(legacyMainFiles);
  newInDist = walkDist(DIST_DIR).filter((rel) => !mainSet.has(rel));
} catch (err) {
  errors.push(`Unable to read main tree via git ls-tree: ${String(err)}`);
}

if (errors.length > 0) {
  console.error('[VERIFY-SYNC-PLAN FAILED]');
  for (const err of errors) {
    console.error(' -', err);
  }
  process.exit(1);
}

console.log('[VERIFY-SYNC-PLAN PASS — Option A Read-Only Audit]');
console.log(` - Compiled HTML routes verified: ${EXPECTED_HTML_ROUTES.length}/27`);
console.log(` - Preserved verification/SEO files: ${EXPECTED_PRESERVED_ROOT_FILES.length}/7`);
console.log(` - Font SIL OFL-1.1 license notices: ${EXPECTED_FONT_LICENSES.length}/2`);
console.log(' - Official artwork masters + derivatives: 13 gallery + 3 RC03 PNG masters + 65 responsive WebP');
console.log(` - IndexNow workflow preserved: YES (.github/workflows/indexnow.yml)`);
console.log(` - Canonical sitemap URLs: ${sitemapLocCount}/24`);
console.log(' - Forbidden source/doc/cache entries in dist/: 0');
console.log(` - Legacy main files audited: ${legacyMainFiles.length}`);
console.log(` - Obsolete main files to retire on future sync (${obsoleteOnMain.length}): ${obsoleteOnMain.join(', ') || 'none'}`);
console.log(` - New static files added by V2.0 build: ${newInDist.length}`);
