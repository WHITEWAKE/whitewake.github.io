import path from 'node:path';
import { auditEditorialPreservation } from './lib/editorial-preservation.mjs';

const args = process.argv.slice(2);
const targetIdx = args.indexOf('--target');
const refIdx = args.indexOf('--baseline-ref');
const baselineDirIdx = args.indexOf('--baseline-dir');
const allowManifestChange = args.includes('--allow-manifest-change');

const targetDir = targetIdx >= 0 ? path.resolve(args[targetIdx + 1]) : undefined;
const baselineRef = refIdx >= 0 ? args[refIdx + 1] : undefined;
const baselineDir = baselineDirIdx >= 0 ? path.resolve(args[baselineDirIdx + 1]) : undefined;

const result = auditEditorialPreservation({
  targetDir,
  baselineRef,
  baselineDir,
  allowManifestChange,
});

if (!result.ok) {
  console.error('[RELEASE GUARD BLOCKED — EDITORIAL URL PRESERVATION FAILED]');
  for (const err of result.errors) {
    console.error(' -', err);
  }
  process.exit(1);
}

console.log('[RELEASE GUARD PASS — EXISTING EDITORIAL URL PRESERVED]');
console.log(` - Baseline reference: ${result.summary.baselineRef}`);
console.log(` - Preserved editorial routes: ${result.summary.preservedRouteCount}/${result.summary.expectedRouteCount}`);
console.log(` - Synced lyric lines verified: ${result.summary.syncedLines}`);
console.log(' - Audio, cover, manifest, CSS/JS dependencies & noindex policy verified.');

