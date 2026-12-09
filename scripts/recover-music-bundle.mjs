import path from 'node:path';
import { recoverMusicBundleFromGit } from './lib/editorial-preservation.mjs';

const args = process.argv.slice(2);
const refIdx = args.indexOf('--ref');
const outIdx = args.indexOf('--out');
const reveal = args.includes('--reveal');

const baselineRef = refIdx >= 0 ? args[refIdx + 1] : undefined;
const outDir = outIdx >= 0 ? args[outIdx + 1] : undefined;

const result = recoverMusicBundleFromGit({ baselineRef, outDir });
const safeOut = path.relative(process.cwd(), result.outDir) || '.';

console.log('[RECOVER-MUSIC-BUNDLE PASS]');
console.log(` - Source ref: ${result.ref}`);
console.log(` - Output dir: ${safeOut}`);
console.log(` - Route ID: ${reveal ? result.routeId : '[REDACTED — stored locally in settings.json]'}`);
console.log(` - Synced lyric entries: ${result.syncedLines}`);
for (const [name, info] of Object.entries(result.checksums)) {
  console.log(` - ${name}: ${info.bytes} bytes (sha256:${info.sha256})`);
}

