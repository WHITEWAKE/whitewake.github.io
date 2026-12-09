import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';
import { getRegistrySnapshot } from '../../scripts/lib/site-registry.mjs';

ensureTsLoader();
const { getMediaCenterViewModel } = await import('../../src/data/media/mediaCenter.ts');
const { MEDIA_CENTER_COPY } = await import('../../src/data/media/pressCopy.ts');

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

test('Site registry includes localized media-center routes and 27 canonical URLs', () => {
  const registry = getRegistrySnapshot();
  assert.ok(registry.routeKeys.includes('media-center'));
  assert.ok(registry.indexableRouteKeys.includes('media-center'));
  assert.equal(registry.counts.htmlRoutes, 30);
  assert.equal(registry.counts.canonicalUrls, 27);
  assert.ok(registry.canonicalUrls.includes('https://whitewake.github.io/imprensa.html'));
  assert.ok(registry.canonicalUrls.includes('https://whitewake.github.io/en/media-center.html'));
  assert.ok(registry.canonicalUrls.includes('https://whitewake.github.io/ru/media-center.html'));
});

test('Media center model serves real public files under 50 MB and excludes internal/withheld files', () => {
  for (const locale of ['pt-BR', 'en', 'ru']) {
    const vm = getMediaCenterViewModel(locale);
    assert.equal(vm.pdfs.length, 6, `Expected 6 V1.0 PDFs for ${locale}`);
    assert.ok(vm.packages.length >= 5);
    assert.equal(vm.qrCodes.length, 2);
    assert.equal(vm.sydney?.id, 'sydney-smoke');
    assert.equal(vm.galleryItems.length, 13);
    assert.ok(MEDIA_CENTER_COPY[locale].pressReleases.length === 5);

    for (const pkg of vm.packages) {
      assert.ok(pkg.bytes > 0 && pkg.bytes < 50 * 1024 * 1024, `Package size out of range: ${pkg.fileName}`);
      assert.ok(!/USAGE_GUIDELINES/i.test(pkg.fileName));
    }
  }

  const mediaDir = path.join(REPO_ROOT, 'public', 'media');
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else {
        assert.ok(!/USAGE_GUIDELINES_PROPOSAL|AUTHOR_PENDING|PHASE01_REPORT|NBBfLbcV/i.test(p), `Forbidden file in public/media: ${p}`);
      }
    }
  };
  walk(mediaDir);
});

