import assert from 'node:assert/strict';
import test from 'node:test';
import { generateSitemapXml, validateSitemapXml } from '../../scripts/generate-sitemap.mjs';
import { getRegistrySnapshot } from '../../scripts/lib/site-registry.mjs';

test('Deterministic sitemap generates all registry HTTPS canonical URLs with reciprocal hreflang and excludes 404 & /r/', () => {
  const registry = getRegistrySnapshot();
  const xml = generateSitemapXml();
  const errors = validateSitemapXml(xml, 'generated');
  assert.deepEqual(errors, []);
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, registry.canonicalUrls.length);
  assert.ok(locs.length >= 30);
  assert.ok(!xml.includes('404.html'));
  assert.ok(!xml.includes('/r/'));
  assert.ok(!xml.includes('<lastmod>'));
});

