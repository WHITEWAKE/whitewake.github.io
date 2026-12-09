import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const [baseline, candidate] = process.argv.slice(2);
assert.ok(baseline && candidate, 'Usage: node scripts/verify-rc03-1-static.mjs BASELINE_DIST CANDIDATE_DIST');
const sha256 = data => createHash('sha256').update(data).digest('hex');

function inventory(root) {
  return new Map(readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => {
      const path = join(entry.parentPath, entry.name);
      return [relative(root, path).split(sep).join('/'), sha256(readFileSync(path))];
    }));
}

function sitemapRoutes(root) {
  const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
  const canonical = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => loc);
  assert.equal(canonical.length, 24);
  assert.equal(new Set(canonical).size, 24);
  const files = canonical.map(loc => {
    const route = new URL(loc).pathname.slice(1);
    return route.endsWith('/') || !route ? route + 'index.html' : route;
  });
  return { canonical, files: [...files, '404.html', 'en/404.html', 'ru/404.html'].sort() };
}

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/\b([\w:-]+)="([^"]*)"/g)]
    .map(([, key, value]) => [key, normalizeReferences(value)]));
}

// The Astro renderers use different spellings for these equivalent references.
function normalizeReferences(html) {
  const names = { 34: 'quot', 38: 'amp', 39: 'apos', 60: 'lt', 62: 'gt', 160: 'nbsp' };
  return html.replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (literal, hex, decimal) => {
    const name = names[hex ? Number.parseInt(hex, 16) : Number(decimal)];
    return name ? '&' + name + ';' : literal;
  });
}

function seo(html) {
  const tags = [...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(([tag]) => attributes(tag))
    .filter(tag => tag.name || tag.property || tag.rel === 'canonical' || tag.hreflang || tag.charset);
  const title = normalizeReferences(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
  const jsonLd = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(([, json]) => JSON.parse(json));
  const lang = html.match(/<html\b([^>]*)>/i)?.[1];
  return { lang: attributes(lang ?? '').lang, title, tags, jsonLd };
}

function htmlContent(html) {
  return normalizeReferences(html)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/\s+/g, ' ').trim();
}

const originalFiles = inventory(baseline);
const migratedFiles = inventory(candidate);
const routesBefore = sitemapRoutes(baseline);
assert.deepEqual(sitemapRoutes(candidate), routesBefore);
assert.equal(routesBefore.files.length, 27);

const bundledPrefix = 'assets/_astro/';
const generated = new Set(routesBefore.files);
const stablePaths = paths => [...paths].filter(path => !generated.has(path) && !path.startsWith(bundledPrefix)).sort();
assert.deepEqual(stablePaths(migratedFiles.keys()), stablePaths(originalFiles.keys()), 'Static file inventory changed');
for (const file of stablePaths(originalFiles.keys())) {
  assert.equal(migratedFiles.get(file), originalFiles.get(file), 'Different public file: ' + file);
}

const images = stablePaths(originalFiles.keys()).filter(file => file.startsWith('assets/images/'));
const responsive = images.filter(file => file.startsWith('assets/images/responsive/') && file.endsWith('.webp'));
assert.equal(images.length - responsive.length, 29, 'Expected master graphics');
assert.equal(responsive.length, 65, 'Expected derived WebP graphics');

const changes = [];
for (const file of routesBefore.files) {
  const original = readFileSync(join(baseline, file), 'utf8');
  const migrated = readFileSync(join(candidate, file), 'utf8');
  const tag = seo(migrated);
  assert.deepEqual(tag, seo(original), 'Metadata variation: ' + file);
  const body = html => html.match(/<body(?:\s[^>]*)?>[\s\S]*?<\/body>/i)?.[0] ?? '';
  if (htmlContent(body(original)) !== htmlContent(body(migrated))) changes.push(file);
  for (const [, ref] of migrated.matchAll(/(?:src|href)="(\/assets\/_astro\/[^"]+)"/g)) {
    assert.ok(migratedFiles.has(ref.slice(1)), file + ' refers to missing bundle ' + ref);
  }
}

const bundles = files => Object.fromEntries([...files].filter(([file]) => file.startsWith(bundledPrefix)));
assert.deepEqual(changes, [], 'Generated page bodies changed after normalizing whitespace and equivalent references');
const styles = Object.keys(bundles(migratedFiles)).filter(file => file.endsWith('.css'))
  .map(file => readFileSync(join(candidate, file), 'utf8')).join('\n');
assert.match(styles, /\.ww-parallax-hero\s*>\s*img\s*\{[^}]*animation-timeline\s*:\s*scroll\(\)/,
  'Hero parallax requires a standalone animation-timeline declaration');
console.log(JSON.stringify({
  routes: routesBefore.files.length,
  canonicalUrls: routesBefore.canonical.length,
  languages: ['pt-BR', 'en', 'ru'],
  assets: { masters: images.length - responsive.length, responsive: responsive.length, sha256Equivalent: images.length },
  htmlBytesChanged: routesBefore.files.filter(file => migratedFiles.get(file) !== originalFiles.get(file)),
  htmlBodyAfterWhitespaceNormalizationChanged: changes,
  baselineBundles: bundles(originalFiles),
  candidateBundles: bundles(migratedFiles),
  baselineFiles: originalFiles.size,
  candidateFiles: migratedFiles.size,
}, null, 2));
