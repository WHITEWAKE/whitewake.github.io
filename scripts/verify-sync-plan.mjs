import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { validateSitemapXml } from './generate-sitemap.mjs';
import { discoverPublishedEditorialRoutes, resolveBaselineRef } from './lib/editorial-preservation.mjs';
import { getRegistrySnapshot, loadPlatformConfig, loadPublicUrlBaseline } from './lib/site-registry.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(REPO_ROOT, 'dist');
const MUSIC_BUNDLE_DIR = process.env.WHITEWAKE_MUSIC_BUNDLE_DIR?.trim();

const FORBIDDEN_DIST_ENTRIES = [
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'astro.config.mjs',
  'playwright.config.mjs',
  'playwright.config.ts',
  'node_modules',
  'src',
  'scripts',
  'tests',
  'docs',
  'config',
  '.astro',
  '.local',
  '.worktrees',
  '.cache',
  'coverage',
  'test-results',
  'playwright-report',
  'backups',
  'private',
  'WHITEWAKE_DEVELOPMENT_CHECKPOINT.md',
  'WHITEWAKE_BLENDER_WEB_INTEGRATION.md',
  'WHITEWAKE_CONTENT_PUBLISHING_GUIDE.md',
  'whitewake_v2_rc03_1_security_hardening.md',
  'whitewake_v2_gold_production_release.md',
  'whitewake_v2_1_1_technical_consolidation.md',
  'whitewake_v2_1_2_official_media_update.md',
  'whitewake_v2_2_character_collection_update.md',
  'AUTHOR_PENDING_DECISIONS.md',
  'REFERENCES_RESEARCH.md',
  'USAGE_GUIDELINES_PROPOSAL.md',
  'WHITEWAKE_PRESS_MEDIA_KIT_PHASE01_REPORT.md',
  'WHITEWAKE_PRESS_MEDIA_KIT_PHASE02_03_REPORT.md',
];

const registry = getRegistrySnapshot();
const baseline = loadPublicUrlBaseline();
const platform = loadPlatformConfig();
const errors = [];

if (!fs.existsSync(DIST_DIR)) {
  console.error('[FAIL] dist/ directory does not exist. Run npm run build first.');
  process.exit(1);
}

// 1. Cross-check centralized registry against independent V2.1 public URL baseline
for (const baseUrl of baseline.canonicalUrls) {
  if (!registry.canonicalUrls.includes(baseUrl)) {
    errors.push(`Centralized route registry lost V2.1 baseline canonical URL: ${baseUrl}`);
  }
}
for (const baseHtml of baseline.nonIndexableHtmlFiles) {
  if (!registry.expectedHtmlFiles.includes(baseHtml)) {
    errors.push(`Centralized route registry lost non-indexable HTML route: ${baseHtml}`);
  }
}
for (const baseRootFile of baseline.operationalRootFiles) {
  if (!registry.operationalRootFiles.includes(baseRootFile)) {
    errors.push(`Centralized registry lost operational root file: ${baseRootFile}`);
  }
}

// 2. Verify all compiled institutional HTML routes (dynamically derived)
const expectedHtmlRoutes = registry.expectedHtmlFiles;
for (const rel of expectedHtmlRoutes) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing compiled route: dist/${rel}`);
  }
}
if (new Set(expectedHtmlRoutes).size !== expectedHtmlRoutes.length) {
  errors.push('Duplicate HTML routes found in centralized registry.');
}

// 3. Verify operational root files, font licenses, gallery masters/derivatives, brand assets
for (const rel of registry.operationalRootFiles) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing operational/verification root file: dist/${rel}`);
  }
}
for (const rel of registry.fontLicenseFiles) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing SIL OFL-1.1 font license notice: dist/${rel}`);
  }
}
for (const rel of [...registry.galleryMasterFiles, ...registry.galleryDerivativeFiles]) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing official gallery asset in dist/: ${rel}`);
  }
}
for (const rel of [...registry.brandMasterFiles, ...registry.brandDerivativeFiles]) {
  if (!fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Missing official brand/volume asset in dist/: ${rel}`);
  }
}
const ccDistDir = path.join(DIST_DIR, 'assets', 'character-collection', 'sydney-smoke');
for (const ccRel of [
  'sprites/art01-ceremonial-260w.webp',
  'sprites/art01-ceremonial-800w.webp',
  'sprites/art01-ceremonial-1200w.webp',
  'sprites/art04-manifestation-1200w.webp',
  'expressions/art02-neutral-1024w.webp',
  'expressions/art02-soft-smile-1024w.webp',
  'effects/white-smoke-hand.webp',
  'effects/white-smoke-rear.webp',
  'effects/white-smoke-foreground.webp',
]) {
  if (!fs.existsSync(path.join(ccDistDir, ccRel))) {
    errors.push(`Missing approved Character Collection asset in dist/: assets/character-collection/sydney-smoke/${ccRel}`);
  }
}

// 4. Verify IndexNow workflow and forbidden build artifacts
const indexNowWorkflow = path.join(REPO_ROOT, '.github', 'workflows', 'indexnow.yml');
if (!fs.existsSync(indexNowWorkflow)) {
  errors.push('Missing .github/workflows/indexnow.yml');
}
for (const rel of FORBIDDEN_DIST_ENTRIES) {
  if (fs.existsSync(path.join(DIST_DIR, rel))) {
    errors.push(`Forbidden development/doc/test entry leaked into dist/: dist/${rel}`);
  }
}

// 5. Validate sitemap dynamically
const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
let sitemapLocCount = 0;
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  sitemapLocCount = locs.length;
  errors.push(...validateSitemapXml(xml, 'dist/sitemap.xml'));
} else {
  errors.push('Missing dist/sitemap.xml');
}

// 6. Audit internal HTML asset references & canonical/hreflang reciprocity in compiled pages
for (const rel of expectedHtmlRoutes) {
  const fullPath = path.join(DIST_DIR, rel);
  if (!fs.existsSync(fullPath)) continue;
  const html = fs.readFileSync(fullPath, 'utf8');

  for (const [, ref] of html.matchAll(/(?:src|href)="(\/[^"#?]+)"/g)) {
    const clean = ref.slice(1);
    const candidateFile = clean === '' || clean.endsWith('/') ? `${clean}index.html` : clean;
    if (!fs.existsSync(path.join(DIST_DIR, candidateFile))) {
      errors.push(`Broken internal reference in dist/${rel}: ${ref}`);
    }
  }

  const is404 = rel.endsWith('404.html');
  if (is404) {
    if (!/<meta\s+name="robots"\s+content="noindex,\s*follow"/i.test(html)) {
      errors.push(`404 route dist/${rel} missing noindex, follow meta`);
    }
  } else {
    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
    if (!canonicalMatch || !canonicalMatch[1].startsWith('https://')) {
      errors.push(`Institutional route dist/${rel} missing valid HTTPS canonical link`);
    }
    const hreflangs = new Set(
      [...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]+)"/gi)].map((m) => m[1])
    );
    for (const loc of [...registry.locales, 'x-default']) {
      if (!hreflangs.has(loc)) {
        errors.push(`Institutional route dist/${rel} missing hreflang="${loc}"`);
      }
    }
  }
}

// 7. Music editorial route verification
let musicRouteVerified = false;
if (MUSIC_BUNDLE_DIR) {
  const resolved = path.resolve(MUSIC_BUNDLE_DIR);
  const settings = JSON.parse(fs.readFileSync(path.join(resolved, 'settings.json'), 'utf8'));
  const routeId = settings.routeId;
  const routeDir = path.join(DIST_DIR, 'r', routeId);
  for (const fname of ['index.html', 'track.json', 'track.mp3', 'cover.webp']) {
    if (!fs.existsSync(path.join(routeDir, fname))) {
      errors.push(`Missing music route artifact in dist/r/[REDACTED]/${fname}`);
    }
  }
  if (fs.existsSync(path.join(routeDir, 'track.review.json'))) {
    errors.push('Private track.review.json must not exist in dist/r/[REDACTED]/');
  }
  const musicHtmlPath = path.join(routeDir, 'index.html');
  if (fs.existsSync(musicHtmlPath)) {
    const html = fs.readFileSync(musicHtmlPath, 'utf8');
    if (!html.includes('noindex,nofollow,noarchive,nosnippet,noimageindex')) {
      errors.push('Music route missing strict noindex/nofollow/noarchive/nosnippet/noimageindex meta');
    }
    if (!html.includes('name="referrer" content="no-referrer"')) {
      errors.push('Music route missing strict no-referrer meta');
    }
  }
  if (fs.existsSync(sitemapPath) && fs.readFileSync(sitemapPath, 'utf8').includes(routeId)) {
    errors.push('Opaque music routeId leaked into sitemap.xml');
  }
  for (const rel of expectedHtmlRoutes) {
    const content = fs.readFileSync(path.join(DIST_DIR, rel), 'utf8');
    if (content.includes(routeId) || content.includes('track.mp3') || content.includes('/r/')) {
      errors.push(`Institutional page ${rel} leaked music route reference`);
    }
  }
  musicRouteVerified = true;
} else if (fs.existsSync(path.join(DIST_DIR, 'r'))) {
  errors.push('Standard build without WHITEWAKE_MUSIC_BUNDLE_DIR must not output dist/r/');
}

// 8. Read-only comparison against available production ref (origin/main or main)
let baselineRefUsed = null;
let legacyMainFiles = [];
let obsoleteOnMain = [];
let newInDist = [];
try {
  baselineRefUsed = resolveBaselineRef(REPO_ROOT);
  const mainListRaw = execFileSync('git', ['ls-tree', '-r', '--name-only', baselineRefUsed], {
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

  // Redact opaque editorial route IDs from console summary
  const editorialRoutes = discoverPublishedEditorialRoutes(REPO_ROOT, baselineRefUsed).routes.map(
    (r) => r.routeId
  );
  const redactList = (list) =>
    list.map((item) => {
      let out = item;
      for (const id of editorialRoutes) out = out.split(id).join('[REDACTED]');
      return out;
    });
  obsoleteOnMain = redactList(obsoleteOnMain);
  newInDist = redactList(newInDist);
} catch {
  baselineRefUsed = 'unavailable (CI shallow clone without main ref)';
}

if (errors.length > 0) {
  console.error('[VERIFY-SYNC-PLAN FAILED]');
  for (const err of errors) {
    console.error(' -', err);
  }
  process.exit(1);
}

console.log(`[VERIFY-SYNC-PLAN PASS — WHITEWAKE v${platform.version}]`);
console.log(` - Compiled HTML routes verified: ${expectedHtmlRoutes.length}/${expectedHtmlRoutes.length}`);
console.log(` - Languages verified: ${registry.counts.languages} (${registry.locales.join(', ')})`);
console.log(` - Published characters / public volumes / archive books: ${registry.counts.publishedCharacters} / ${registry.counts.publicVolumes} / ${registry.counts.publishedArchiveBooks}`);
console.log(` - Exclusive music route included: ${musicRouteVerified ? 'YES (1 non-indexable route)' : 'NO (institutional build)'}`);
console.log(` - Operational/verification root files: ${registry.operationalRootFiles.length}/${registry.operationalRootFiles.length}`);
console.log(` - Font SIL OFL-1.1 license notices: ${registry.fontLicenseFiles.length}/${registry.fontLicenseFiles.length}`);
console.log(` - Official artwork: ${registry.counts.galleryItems} gallery masters + ${registry.brandMasterFiles.length} brand/volume files + ${registry.counts.galleryDerivatives + registry.counts.brandDerivatives} responsive WebP`);
console.log(' - IndexNow workflow preserved: YES (.github/workflows/indexnow.yml)');
console.log(` - Canonical sitemap URLs: ${sitemapLocCount}/${registry.counts.canonicalUrls}`);
console.log(' - Forbidden source/doc/cache entries in dist/: 0');
console.log(` - Production reference audited: ${baselineRefUsed} (${legacyMainFiles.length} files)`);
if (legacyMainFiles.length > 0) {
  console.log(` - Files absent from current build (${obsoleteOnMain.length}): ${obsoleteOnMain.join(', ') || 'none'}`);
  console.log(` - New static files in build: ${newInDist.length}`);
}
