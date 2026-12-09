import assert from 'node:assert/strict';
import test from 'node:test';
import '../../scripts/lib/ts-loader.mjs';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';
import { getRegistrySnapshot, loadPublicUrlBaseline } from '../../scripts/lib/site-registry.mjs';

ensureTsLoader();
const loc = await import('../../src/lib/localization/index.ts');

test('LOCALES includes pt-BR, en, and ru with pt-BR as default', () => {
  assert.deepEqual([...loc.LOCALES], ['pt-BR', 'en', 'ru']);
  assert.equal(loc.DEFAULT_LOCALE, 'pt-BR');
});

test('ROUTE_MAP has unique localized paths across all route keys and locales', () => {
  const seenPaths = new Set();
  for (const [routeKey, perLocale] of Object.entries(loc.ROUTE_MAP)) {
    for (const locale of loc.LOCALES) {
      const p = perLocale[locale];
      assert.ok(p.startsWith('/'), `Route ${routeKey}.${locale} must start with /`);
      assert.ok(!seenPaths.has(p), `Duplicate path detected in ROUTE_MAP: ${p}`);
      seenPaths.add(p);
    }
  }
});

test('getHreflangAlternates returns every locale plus x-default pointing to pt-BR', () => {
  const alts = loc.getHreflangAlternates('gallery');
  assert.equal(alts.length, 4);
  assert.deepEqual(
    alts.map((a) => a.hreflang),
    ['pt-BR', 'en', 'ru', 'x-default']
  );
  assert.equal(alts[3].href, 'https://whitewake.github.io/galeria.html');
});

test('Registry preserves all V2.1 baseline public URLs and non-indexable 404 routes', () => {
  const registry = getRegistrySnapshot();
  const baseline = loadPublicUrlBaseline();
  for (const url of baseline.canonicalUrls) {
    assert.ok(registry.canonicalUrls.includes(url), `Missing baseline URL: ${url}`);
  }
  for (const htmlFile of baseline.nonIndexableHtmlFiles) {
    assert.ok(registry.expectedHtmlFiles.includes(htmlFile), `Missing 404 route: ${htmlFile}`);
  }
});

