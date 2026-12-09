import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { auditEditorialPreservation } from '../../scripts/lib/editorial-preservation.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
const SYNTHETIC_BUNDLE = path.join(REPO_ROOT, 'tests', 'fixtures', 'synthetic-music-bundle');
const SYNTHETIC_ID = 'SYNTHETICTESTROUTE0001';

function copyDir(src, dest) {
  fs.cpSync(src, dest, { recursive: true });
}

function buildAstroTo(outDir, musicBundleDir) {
  const env = { ...process.env };
  if (musicBundleDir) {
    env.WHITEWAKE_MUSIC_BUNDLE_DIR = musicBundleDir;
  } else {
    delete env.WHITEWAKE_MUSIC_BUNDLE_DIR;
  }
  const astroCli = path.join(REPO_ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs');
  execFileSync(process.execPath, [astroCli, 'build', '--outDir', outDir], {
    cwd: REPO_ROOT,
    env,
    stdio: 'pipe',
  });
}

test('AUD-01 mandatory editorial preservation scenarios (1–7) using synthetic music fixture', () => {
  const workRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ww-aud01-'));
  try {
    const standardDist = path.join(workRoot, 'standard-dist');
    const baselineMusicDist = path.join(workRoot, 'baseline-music-dist');

    // Scenario 1: Standard institutional build without music bundle
    buildAstroTo(standardDist, undefined);
    assert.equal(fs.existsSync(path.join(standardDist, 'r')), false);
    // Scenario 2: Full build with synthetic music bundle
    buildAstroTo(baselineMusicDist, SYNTHETIC_BUNDLE);
    assert.equal(fs.existsSync(path.join(baselineMusicDist, 'r', SYNTHETIC_ID, 'index.html')), true);

    // Scenario 1 check: release guard MUST block standard build lacking published route
    const s1 = auditEditorialPreservation({
      repoRoot: REPO_ROOT,
      targetDir: standardDist,
      baselineDir: baselineMusicDist,
    });
    assert.equal(s1.ok, false, 'Scenario 1: build without music route must be blocked');

    // Scenario 2 check: full build passes against baseline
    const s2 = auditEditorialPreservation({
      repoRoot: REPO_ROOT,
      targetDir: baselineMusicDist,
      baselineDir: baselineMusicDist,
    });
    assert.equal(s2.ok, true, `Scenario 2 failed: ${s2.errors.join('; ')}`);

    // Scenario 3: Institutional update that does not touch music artifacts
    const s3Dist = path.join(workRoot, 's3-institutional-update');
    copyDir(baselineMusicDist, s3Dist);
    const homePath = path.join(s3Dist, 'index.html');
    fs.writeFileSync(homePath, fs.readFileSync(homePath, 'utf8') + '\n<!-- institutional update -->', 'utf8');
    const s3 = auditEditorialPreservation({
      repoRoot: REPO_ROOT,
      targetDir: s3Dist,
      baselineDir: baselineMusicDist,
    });
    assert.equal(s3.ok, true, `Scenario 3 failed: ${s3.errors.join('; ')}`);

    // Scenario 4: Accidental absence of a music resource (cover.webp / track.mp3)
    const s4Dist = path.join(workRoot, 's4-missing-resource');
    copyDir(baselineMusicDist, s4Dist);
    fs.rmSync(path.join(s4Dist, 'r', SYNTHETIC_ID, 'cover.webp'));
    const s4 = auditEditorialPreservation({
      repoRoot: REPO_ROOT,
      targetDir: s4Dist,
      baselineDir: baselineMusicDist,
    });
    assert.equal(s4.ok, false, 'Scenario 4: missing music resource must block release');

    // Scenario 5: Accidental change of opaque route identifier
    const s5Dist = path.join(workRoot, 's5-changed-id');
    copyDir(baselineMusicDist, s5Dist);
    fs.renameSync(
      path.join(s5Dist, 'r', SYNTHETIC_ID),
      path.join(s5Dist, 'r', 'ALTEREDTESTROUTE000002')
    );
    const s5 = auditEditorialPreservation({
      repoRoot: REPO_ROOT,
      targetDir: s5Dist,
      baselineDir: baselineMusicDist,
    });
    assert.equal(s5.ok, false, 'Scenario 5: altered routeId must block release');

    // Scenario 6: Accidental removal of music route
    const s6Dist = path.join(workRoot, 's6-removed-route');
    copyDir(baselineMusicDist, s6Dist);
    fs.rmSync(path.join(s6Dist, 'r'), { recursive: true, force: true });
    const s6 = auditEditorialPreservation({
      repoRoot: REPO_ROOT,
      targetDir: s6Dist,
      baselineDir: baselineMusicDist,
    });
    assert.equal(s6.ok, false, 'Scenario 6: removed music route must block release');

    // Scenario 7: Accidental removal of a required CSS or JS bundle referenced by music HTML
    const s7Dist = path.join(workRoot, 's7-missing-bundle');
    copyDir(baselineMusicDist, s7Dist);
    const musicHtml = fs.readFileSync(path.join(s7Dist, 'r', SYNTHETIC_ID, 'index.html'), 'utf8');
    const cssMatch = musicHtml.match(/href="(\/assets\/_astro\/[^"]+\.css)"/);
    assert.ok(cssMatch, 'Expected CSS bundle link in music HTML');
    fs.rmSync(path.join(s7Dist, cssMatch[1].slice(1)));
    const s7 = auditEditorialPreservation({
      repoRoot: REPO_ROOT,
      targetDir: s7Dist,
      baselineDir: baselineMusicDist,
    });
    assert.equal(s7.ok, false, 'Scenario 7: missing CSS bundle referenced by music page must block release');
  } finally {
    fs.rmSync(workRoot, { recursive: true, force: true });
  }
});
