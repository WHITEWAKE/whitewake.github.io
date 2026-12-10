import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');

const FORBIDDEN_PATH_PATTERNS = [
  /(^|\/)\.env(\.|$)/i,
  /\.bundle$/i,
  /(^|\/)track\.review\.json$/i,
  /(^|\/)backups(\/|$)/i,
  /(^|\/)private(\/|$)/i,
  /(^|\/)\.local(\/|$)/i,
  /(^|\/)\.worktrees(\/|$)/i,
  /\.(onnx|pt|pth|safetensors|ckpt|gguf|bin|wav|flac|aiff)$/i,
  /(^|\/)Thumbs\.db$/i,
  /(^|\/)\.DS_Store$/i,
  /art03-/i,
];

const FORBIDDEN_DIST_FILENAMES = new Set([
  'settings.json',
  'track.review.json',
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'astro.config.mjs',
  'README.md',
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
]);

const FORBIDDEN_DIST_ROOT_PREFIXES = [
  'src/',
  'scripts/',
  'tests/',
  'docs/',
  'config/',
  'node_modules/',
  '.astro/',
  '.local/',
  '.worktrees/',
  'backups/',
  'private/',
];

const SECRET_REGEXES = [
  { name: 'GitHub classic token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'GitHub fine-grained token', re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: 'AWS access key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Private key block', re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
];

const TEXT_EXTENSIONS = new Set([
  '.html',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.astro',
  '.css',
  '.json',
  '.xml',
  '.txt',
  '.md',
  '.yml',
  '.yaml',
]);

function walkFiles(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, rel));
    } else if (entry.isFile()) {
      results.push({ rel, full });
    }
  }
  return results;
}

function getTrackedFiles(root) {
  const raw = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' });
  return raw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((rel) => ({ rel, full: path.join(root, rel) }))
    .filter((item) => fs.existsSync(item.full));
}

function scanSecrets(files, label) {
  const errors = [];
  for (const { rel, full } of files) {
    const ext = path.extname(rel).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext)) continue;
    // Allow this scanner file's own regex definitions to exist without false positive
    if (rel === 'scripts/check-private-content.mjs') continue;
    const content = fs.readFileSync(full, 'utf8');
    for (const { name, re } of SECRET_REGEXES) {
      if (re.test(content)) {
        errors.push(`[${label}] Potential ${name} detected in ${rel}`);
      }
    }
  }
  return errors;
}

export function auditPrivateContent({ repoRoot = REPO_ROOT, targetDir, skipSourceScan = false } = {}) {
  const errors = [];
  const resolvedTarget = targetDir ? path.resolve(repoRoot, targetDir) : path.join(repoRoot, 'dist');

  if (!skipSourceScan && fs.existsSync(path.join(repoRoot, '.git'))) {
    const tracked = getTrackedFiles(repoRoot);
    for (const { rel } of tracked) {
      if (rel === '.env.example') continue;
      if (FORBIDDEN_PATH_PATTERNS.some((re) => re.test(rel))) {
        errors.push(`[source] Forbidden private/sensitive tracked path: ${rel}`);
      }
    }
    errors.push(...scanSecrets(tracked, 'source'));
  }

  if (fs.existsSync(resolvedTarget)) {
    const isPublishTree =
      resolvedTarget.endsWith('MAIN_PUBLISH_WORKTREE') ||
      fs.existsSync(path.join(resolvedTarget, '.github', 'workflows', 'indexnow.yml'));
    const distFiles = walkFiles(resolvedTarget);
    for (const { rel, full } of distFiles) {
      const base = path.posix.basename(rel);
      if (rel === '.env.example') continue;
      if (FORBIDDEN_PATH_PATTERNS.some((re) => re.test(rel))) {
        errors.push(`[dist] Forbidden private/artifact file in output: ${rel}`);
      }
      if (FORBIDDEN_DIST_FILENAMES.has(base)) {
        if (!(isPublishTree && rel === 'README.md')) {
          errors.push(`[dist] Forbidden non-public file leaked into build output: ${rel}`);
        }
      }
      if (FORBIDDEN_DIST_ROOT_PREFIXES.some((prefix) => rel.startsWith(prefix))) {
        errors.push(`[dist] Forbidden source/internal directory leaked into output: ${rel}`);
      }
      if (rel.startsWith('r/') && base === 'track.json') {
        const json = JSON.parse(fs.readFileSync(full, 'utf8'));
        if ('reviewNotes' in json || 'privateLyrics' in json || 'internalId' in json) {
          errors.push(`[dist] Private review metadata leaked inside ${rel}`);
        }
      }
    }
    errors.push(...scanSecrets(distFiles, 'dist'));

    // Ensure institutional pages and sitemap never reference /r/ opaque editorial routes
    const institutionalHtml = distFiles.filter(
      ({ rel }) => rel.endsWith('.html') && !rel.startsWith('r/')
    );
    for (const { rel, full } of institutionalHtml) {
      const html = fs.readFileSync(full, 'utf8');
      if (/\/r\/[A-Za-z0-9_-]{22}/.test(html)) {
        errors.push(`[dist] Institutional page ${rel} references an opaque /r/ editorial route`);
      }
      if (/PROPOSTA SUJEITA|SUBJECT TO AUTHOR APPROVAL|CANDIDATO DE HOMOLOGA|INTERNAL HOMOLOGATION CANDIDATE/i.test(html)) {
        errors.push(`[dist] Internal review notice leaked into public page ${rel}`);
      }
      if (/art03-(?:black-amber|teal-orange|white-violet)/i.test(html)) {
        errors.push(`[dist] Unapproved ART-03 candidate asset referenced inside ${rel}`);
      }
      if (/Static 2D Renderer|Motor 2D Estático|Статический 2D-рендер|LAB-01 · CHARACTER/i.test(html)) {
        errors.push(`[dist] Development status jargon leaked inside ${rel}`);
      }
    }
    const sitemapPath = path.join(resolvedTarget, 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      const sitemap = fs.readFileSync(sitemapPath, 'utf8');
      if (/\/r\/[A-Za-z0-9_-]{10,}/.test(sitemap) || sitemap.includes('/r/')) {
        errors.push('[dist] sitemap.xml must not contain /r/ editorial routes');
      }
    }
  }

  return errors;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('check-private-content.mjs')) {
  const args = process.argv.slice(2);
  const targetIdx = args.indexOf('--target');
  const targetDir = targetIdx >= 0 ? args[targetIdx + 1] : undefined;
  const skipSourceScan = args.includes('--dist-only');
  const errors = auditPrivateContent({ targetDir, skipSourceScan });
  if (errors.length > 0) {
    console.error('[PRIVATE CONTENT AUDIT FAILED]');
    for (const e of errors) console.error(' -', e);
    process.exit(1);
  }
  console.log('[PRIVATE CONTENT AUDIT PASS] No credentials, private files, or opaque route leaks detected.');
}
