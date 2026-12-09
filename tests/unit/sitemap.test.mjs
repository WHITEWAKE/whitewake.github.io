import assert from 'node:assert/strict';
import test from 'node:test';
import { generateSitemapXml, validateSitemapXml } from '../../scripts/generate-sitemap.mjs';

test('Deterministic sitemap generates 24 HTTPS canonical URLs with reciprocal hreflang and excludes 404 & /r/', () => {
  const xml = generateSitemapXml();
  const errors = validateSitemapXml(xml, 'generated');
  assert.deepEqual(errors, []);
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 24);
  assert.ok(!xml.includes('404.html'));
  assert.ok(!xml.includes('/r/'));
  assert.ok(!xml.includes('<lastmod>'));
});

