import fs from 'node:fs';
import path from 'node:path';
import { getRegistrySnapshot, loadPublicUrlBaseline } from './lib/site-registry.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateSitemapXml() {
  const registry = getRegistrySnapshot();
  const byGroup = new Map();
  for (const entry of registry.sitemapEntries) {
    if (!byGroup.has(entry.routeKey)) byGroup.set(entry.routeKey, []);
    byGroup.get(entry.routeKey).push(entry);
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset',
    '  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '  xmlns:xhtml="http://www.w3.org/1999/xhtml"',
    '>',
  ];

  let firstGroup = true;
  for (const [routeKey, entries] of byGroup.entries()) {
    if (!firstGroup) lines.push('');
    firstGroup = false;
    const comment = registry.routeGroupComments[routeKey] || routeKey;
    lines.push(`  <!-- ${comment} -->`);
    for (const entry of entries) {
      lines.push('  <url>');
      lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`);
      for (const alt of entry.alternates) {
        lines.push(
          `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`
        );
      }
      lines.push('  </url>');
    }
  }

  lines.push('</urlset>', '');
  return lines.join('\n');
}

export function validateSitemapXml(xml, targetLabel = 'sitemap.xml') {
  const errors = [];
  const registry = getRegistrySnapshot();
  const baseline = loadPublicUrlBaseline();

  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const expectedLocs = registry.canonicalUrls;

  if (locs.length !== expectedLocs.length) {
    errors.push(`${targetLabel}: expected ${expectedLocs.length} <loc> entries, found ${locs.length}`);
  }
  if (new Set(locs).size !== locs.length) {
    errors.push(`${targetLabel}: contains duplicate <loc> entries`);
  }
  for (const loc of locs) {
    if (!loc.startsWith('https://')) {
      errors.push(`${targetLabel}: non-HTTPS URL found: ${loc}`);
    }
    if (loc.includes('404.html') || loc.includes('/r/')) {
      errors.push(`${targetLabel}: forbidden non-indexable route found: ${loc}`);
    }
  }
  for (const expected of expectedLocs) {
    if (!locs.includes(expected)) {
      errors.push(`${targetLabel}: missing registry canonical URL: ${expected}`);
    }
  }
  for (const baseUrl of baseline.canonicalUrls) {
    if (!locs.includes(baseUrl)) {
      errors.push(`${targetLabel}: missing V2.1 baseline public URL: ${baseUrl}`);
    }
  }
  if (/<lastmod>/i.test(xml)) {
    errors.push(`${targetLabel}: must not invent <lastmod> dates`);
  }

  // Validate hreflang reciprocity across every <url> block
  const urlBlocks = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  const blockMap = new Map();
  for (const block of urlBlocks) {
    const loc = block.match(/<loc>(.*?)<\/loc>/)?.[1];
    if (!loc) continue;
    const links = new Map(
      [...block.matchAll(/<xhtml:link\s+rel="alternate"\s+hreflang="([^"]+)"\s+href="([^"]+)"\s*\/>/g)].map(
        (m) => [m[1], m[2]]
      )
    );
    blockMap.set(loc, links);
  }

  for (const [loc, links] of blockMap.entries()) {
    if (!links.has('x-default')) {
      errors.push(`${targetLabel}: ${loc} missing x-default hreflang alternate`);
    }
    for (const locale of registry.locales) {
      const targetHref = links.get(locale);
      if (!targetHref) {
        errors.push(`${targetLabel}: ${loc} missing hreflang="${locale}"`);
        continue;
      }
      const peer = blockMap.get(targetHref);
      if (!peer) {
        errors.push(`${targetLabel}: ${loc} points to unknown alternate ${targetHref}`);
        continue;
      }
      for (const l2 of registry.locales) {
        if (peer.get(l2) !== links.get(l2)) {
          errors.push(`${targetLabel}: non-reciprocal hreflang between ${loc} and ${targetHref}`);
        }
      }
    }
  }

  return errors;
}

if (process.argv[1]?.endsWith('generate-sitemap.mjs')) {
  const args = process.argv.slice(2);
  const checkOnly = args.includes('--check');
  const publicSitemapPath = path.join(REPO_ROOT, 'public', 'sitemap.xml');
  const distSitemapPath = path.join(REPO_ROOT, 'dist', 'sitemap.xml');
  const generated = generateSitemapXml();

  if (checkOnly) {
    const errors = [];
    for (const [label, filePath] of [
      ['public/sitemap.xml', publicSitemapPath],
      ...(fs.existsSync(distSitemapPath) ? [['dist/sitemap.xml', distSitemapPath]] : []),
    ]) {
      if (!fs.existsSync(filePath)) {
        errors.push(`Missing ${label}`);
        continue;
      }
      const content = fs.readFileSync(filePath, 'utf8');
      errors.push(...validateSitemapXml(content, label));
      const norm = (s) => s.replace(/\r\n/g, '\n').trim();
      if (norm(content) !== norm(generated)) {
        errors.push(`${label} differs from deterministic generator output. Run npm run sitemap:generate.`);
      }
    }
    if (errors.length > 0) {
      console.error('[SITEMAP CHECK FAILED]');
      for (const err of errors) console.error(' -', err);
      process.exit(1);
    }
    console.log(`[SITEMAP CHECK PASS] Deterministic sitemap validated (${getRegistrySnapshot().counts.canonicalUrls} canonical URLs, reciprocal hreflang, HTTPS).`);
  } else {
    fs.writeFileSync(publicSitemapPath, generated, 'utf8');
    console.log(`[SITEMAP GENERATED] Wrote ${publicSitemapPath} (${getRegistrySnapshot().counts.canonicalUrls} canonical URLs).`);
  }
}

