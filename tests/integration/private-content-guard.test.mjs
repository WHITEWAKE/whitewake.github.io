import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { auditPrivateContent } from '../../scripts/check-private-content.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

test('Private content guard passes on repository source and catches leaked private artifacts in dist', () => {
  const workRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ww-priv-'));
  try {
    // Clean synthetic dist passes
    fs.writeFileSync(path.join(workRoot, 'index.html'), '<!doctype html><html><body>OK</body></html>');
    fs.writeFileSync(
      path.join(workRoot, 'sitemap.xml'),
      '<urlset><url><loc>https://whitewake.github.io/</loc></url></urlset>'
    );
    assert.deepEqual(
      auditPrivateContent({ repoRoot: REPO_ROOT, targetDir: workRoot, skipSourceScan: true }),
      []
    );

    // Leaked private review file fails
    fs.mkdirSync(path.join(workRoot, 'r', 'SYNTHETICTESTROUTE0001'), { recursive: true });
    fs.writeFileSync(
      path.join(workRoot, 'r', 'SYNTHETICTESTROUTE0001', 'track.review.json'),
      '{}'
    );
    const errReview = auditPrivateContent({
      repoRoot: REPO_ROOT,
      targetDir: workRoot,
      skipSourceScan: true,
    });
    assert.ok(errReview.length > 0);
    fs.rmSync(path.join(workRoot, 'r'), { recursive: true, force: true });

    // Leaked /r/ reference in institutional HTML fails
    fs.writeFileSync(
      path.join(workRoot, 'index.html'),
      '<a href="/r/SYNTHETICTESTROUTE0001/">leak</a>'
    );
    const errLeak = auditPrivateContent({
      repoRoot: REPO_ROOT,
      targetDir: workRoot,
      skipSourceScan: true,
    });
    assert.ok(errLeak.length > 0);
  } finally {
    fs.rmSync(workRoot, { recursive: true, force: true });
  }
});

