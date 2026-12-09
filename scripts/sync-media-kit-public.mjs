import fs from 'node:fs';
import path from 'node:path';

const PORTAL_ROOT = path.resolve(import.meta.dirname, '..');
const KIT_PUBLIC_ROOT = path.resolve(
  PORTAL_ROOT,
  '..',
  'PRESS_MEDIA_KIT',
  'distribution',
  'public',
  'WHITEWAKE_OFFICIAL_PRESS_MEDIA_KIT_V1.0'
);
const KIT_PKG_ROOT = path.resolve(PORTAL_ROOT, '..', 'PRESS_MEDIA_KIT', 'distribution', 'public', 'packages');
const PORTAL_MEDIA_DIR = path.join(PORTAL_ROOT, 'public', 'media');

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const FORBIDDEN_PATTERNS = [
  /NBBfLbcV/i,
  /DUAS\s+VOZES/i,
  /VOL-ART-02/i,
  /whitewake-volume-02/i,
  /track\.mp3/i,
  /\/r\//i,
  /USAGE_GUIDELINES_PROPOSAL/i,
  /AUTHOR_PENDING_DECISIONS/i,
  /REFERENCES_RESEARCH/i,
  /PHASE01_REPORT/i,
  /CANDIDATO DE HOMOLOGA/i,
  /INTERNAL HOMOLOGATION CANDIDATE/i,
  /КАНДИДАТ ВНУТРЕННЕЙ АПРОБАЦИИ/i,
  /PROPOSTA SUJEITA/i,
  /SUBJECT TO AUTHOR APPROVAL/i,
];

function assertPublicEligible(fullPath, relPath) {
  const bytes = fs.statSync(fullPath).size;
  if (bytes > MAX_FILE_BYTES) {
    throw new Error(`Synced file exceeds 50 MB GitHub safety limit: ${relPath} (${bytes} bytes)`);
  }
  for (const rx of FORBIDDEN_PATTERNS) {
    if (rx.test(relPath)) {
      throw new Error(`Forbidden internal/reserved path matched: ${relPath}`);
    }
  }
  if (/\.(md|html|json|svg|txt|css)$/i.test(relPath)) {
    const text = fs.readFileSync(fullPath, 'utf8');
    for (const rx of FORBIDDEN_PATTERNS) {
      if (rx.test(text)) {
        throw new Error(`Forbidden internal/reserved text "${rx}" found in ${relPath}`);
      }
    }
  }
}

function copyTree(srcDir, destDir, relPrefix = '') {
  if (!fs.existsSync(srcDir)) {
    throw new Error(`Missing Press Media Kit public directory: ${srcDir}`);
  }
  fs.mkdirSync(destDir, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const s = path.join(srcDir, entry.name);
    const d = path.join(destDir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      count += copyTree(s, d, rel);
    } else if (entry.isFile()) {
      assertPublicEligible(s, rel);
      fs.copyFileSync(s, d);
      count += 1;
    }
  }
  return count;
}

if (!fs.existsSync(KIT_PUBLIC_ROOT)) {
  throw new Error(`PRESS_MEDIA_KIT public distribution root not found: ${KIT_PUBLIC_ROOT}`);
}

if (fs.existsSync(PORTAL_MEDIA_DIR)) {
  fs.rmSync(PORTAL_MEDIA_DIR, { recursive: true, force: true });
}
fs.mkdirSync(PORTAL_MEDIA_DIR, { recursive: true });

let total = 0;
total += copyTree(path.join(KIT_PUBLIC_ROOT, 'documents'), path.join(PORTAL_MEDIA_DIR, 'documents'), 'documents');
total += copyTree(path.join(KIT_PUBLIC_ROOT, 'logos'), path.join(PORTAL_MEDIA_DIR, 'logos'), 'logos');
total += copyTree(path.join(KIT_PUBLIC_ROOT, 'social'), path.join(PORTAL_MEDIA_DIR, 'social'), 'social');
total += copyTree(path.join(KIT_PUBLIC_ROOT, 'qr'), path.join(PORTAL_MEDIA_DIR, 'qr'), 'qr');
total += copyTree(path.join(KIT_PUBLIC_ROOT, 'FONT_LICENSES'), path.join(PORTAL_MEDIA_DIR, 'FONT_LICENSES'), 'FONT_LICENSES');
total += copyTree(KIT_PKG_ROOT, path.join(PORTAL_MEDIA_DIR, 'packages'), 'packages');

for (const metaFile of ['PUBLIC_MANIFEST.json', 'SHA256SUMS.txt']) {
  const src = path.join(KIT_PUBLIC_ROOT, metaFile);
  assertPublicEligible(src, metaFile);
  fs.copyFileSync(src, path.join(PORTAL_MEDIA_DIR, metaFile));
  total += 1;
}

console.log(`Synced ${total} PUBLIC_DISTRIBUTION files into public/media/ cleanly.`);
