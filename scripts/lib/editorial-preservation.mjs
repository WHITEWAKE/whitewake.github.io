import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

export function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

export function sha256File(filePath) {
  return sha256Buffer(fs.readFileSync(filePath));
}

export function resolveBaselineRef(repoRoot = DEFAULT_REPO_ROOT, preferredRef) {
  const candidates = preferredRef
    ? [preferredRef]
    : ['origin/main', 'main', 'refs/tags/whitewake-v2.1'];
  for (const ref of candidates) {
    try {
      execFileSync('git', ['rev-parse', '--verify', '--quiet', ref], {
        cwd: repoRoot,
        stdio: 'ignore',
      });
      return ref;
    } catch {
      // try next ref
    }
  }
  throw new Error(`Unable to resolve a baseline git ref (tried: ${candidates.join(', ')}).`);
}

function gitShowBuffer(repoRoot, gitRef, repoRelativePath) {
  return execFileSync('git', ['show', `${gitRef}:${repoRelativePath}`], {
    cwd: repoRoot,
    maxBuffer: 64 * 1024 * 1024,
  });
}

export function discoverPublishedEditorialRoutes(repoRoot = DEFAULT_REPO_ROOT, baselineRef) {
  const ref = resolveBaselineRef(repoRoot, baselineRef);
  const raw = execFileSync('git', ['ls-tree', '-r', '--name-only', ref, 'r/'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  const byRoute = new Map();
  for (const line of raw.split(/\r?\n/)) {
    const rel = line.trim();
    if (!rel) continue;
    const match = /^r\/([A-Za-z0-9_-]{22})\/(.+)$/.exec(rel);
    if (!match) continue;
    const [, routeId, file] = match;
    if (!byRoute.has(routeId)) byRoute.set(routeId, []);
    byRoute.get(routeId).push(file);
  }
  return {
    ref,
    routes: [...byRoute.entries()].map(([routeId, files]) => ({
      routeId,
      files: files.sort(),
    })),
  };
}

export function discoverEditorialRoutesInDir(rootDir) {
  const rDir = path.join(rootDir, 'r');
  if (!fs.existsSync(rDir)) return [];
  const entries = fs.readdirSync(rDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  return entries.map((d) => {
    const routeDir = path.join(rDir, d.name);
    const files = fs
      .readdirSync(routeDir, { withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => f.name)
      .sort();
    return { routeId: d.name, files };
  });
}

export function recoverMusicBundleFromGit({
  repoRoot = DEFAULT_REPO_ROOT,
  baselineRef,
  outDir = path.join(repoRoot, '.local', 'recovered-music-bundle'),
} = {}) {
  const { ref, routes } = discoverPublishedEditorialRoutes(repoRoot, baselineRef);
  if (routes.length === 0) {
    throw new Error(`No published editorial music routes found under r/ in ${ref}.`);
  }
  if (routes.length > 1) {
    throw new Error(`Expected single published music route under r/ in ${ref}, found ${routes.length}.`);
  }

  const { routeId } = routes[0];
  const resolvedOut = path.resolve(repoRoot, outDir);
  fs.mkdirSync(resolvedOut, { recursive: true });

  const trackRaw = gitShowBuffer(repoRoot, ref, `r/${routeId}/track.json`);
  const trackJson = JSON.parse(trackRaw.toString('utf8'));
  const audioName = trackJson.audio || 'track.mp3';
  const coverName = trackJson.cover || 'cover.webp';

  const artifacts = [
    { name: 'track.json', buf: trackRaw },
    { name: audioName, buf: gitShowBuffer(repoRoot, ref, `r/${routeId}/${audioName}`) },
    { name: coverName, buf: gitShowBuffer(repoRoot, ref, `r/${routeId}/${coverName}`) },
  ];

  const checksums = {};
  for (const art of artifacts) {
    const dest = path.join(resolvedOut, art.name);
    fs.writeFileSync(dest, art.buf);
    checksums[art.name] = {
      bytes: art.buf.length,
      sha256: sha256Buffer(art.buf),
    };
  }

  fs.writeFileSync(
    path.join(resolvedOut, 'settings.json'),
    JSON.stringify({ routeId, recoveredFromRef: ref }, null, 2) + '\n',
    'utf8'
  );

  return {
    ref,
    outDir: resolvedOut,
    routeId,
    checksums,
    syncedLines: Array.isArray(trackJson.lines)
      ? trackJson.lines.filter((l) => l && l.start != null && l.end != null).length
      : 0,
  };
}

function listAllHtmlFiles(dir, prefix = '') {
  if (!fs.existsSync(dir)) return [];
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out = out.concat(listAllHtmlFiles(full, rel));
    } else if (entry.isFile() && rel.endsWith('.html')) {
      out.push({ rel, full });
    }
  }
  return out;
}

function redact(text, routeIds) {
  let out = text;
  for (const id of routeIds) {
    if (id) out = out.split(id).join('[REDACTED_ROUTE]');
  }
  return out;
}

export function auditEditorialPreservation({
  repoRoot = DEFAULT_REPO_ROOT,
  targetDir = path.join(repoRoot, 'dist'),
  baselineRef,
  baselineDir,
  allowManifestChange = false,
} = {}) {
  const errors = [];
  const warnings = [];
  const resolvedTarget = path.resolve(repoRoot, targetDir);

  if (!fs.existsSync(resolvedTarget)) {
    return {
      ok: false,
      errors: [`Target directory does not exist: ${resolvedTarget}`],
      warnings,
      summary: null,
    };
  }

  let expectedRoutes = [];
  let resolvedRef = baselineDir ? `dir:${baselineDir}` : null;
  const readBaselineBuffer = (relPath) => {
    if (baselineDir) {
      return fs.readFileSync(path.join(baselineDir, relPath));
    }
    return gitShowBuffer(repoRoot, resolvedRef, relPath);
  };

  if (baselineDir) {
    expectedRoutes = discoverEditorialRoutesInDir(baselineDir);
  } else {
    const discovered = discoverPublishedEditorialRoutes(repoRoot, baselineRef);
    resolvedRef = discovered.ref;
    expectedRoutes = discovered.routes;
  }

  if (expectedRoutes.length === 0) {
    errors.push(`No baseline editorial music route found in ${resolvedRef}.`);
    return { ok: false, errors, warnings, summary: null };
  }

  const targetRoutes = discoverEditorialRoutesInDir(resolvedTarget);
  const expectedIds = expectedRoutes.map((r) => r.routeId);
  const targetIds = targetRoutes.map((r) => r.routeId);

  for (const expected of expectedRoutes) {
    const routeId = expected.routeId;
    const routeDir = path.join(resolvedTarget, 'r', routeId);
    if (!fs.existsSync(routeDir)) {
      errors.push(`Missing published editorial music route in target output (baseline ref: ${resolvedRef}).`);
      continue;
    }

    for (const forbidden of ['track.review.json', 'settings.json']) {
      if (fs.existsSync(path.join(routeDir, forbidden))) {
        errors.push(`Forbidden private/config file ${forbidden} present inside published music route.`);
      }
    }

    const indexPath = path.join(routeDir, 'index.html');
    const manifestPath = path.join(routeDir, 'track.json');
    if (!fs.existsSync(indexPath)) {
      errors.push('Missing index.html in published music route.');
    }
    if (!fs.existsSync(manifestPath)) {
      errors.push('Missing track.json in published music route.');
      continue;
    }

    const candidateManifestBuf = fs.readFileSync(manifestPath);
    let candidateManifest;
    try {
      candidateManifest = JSON.parse(candidateManifestBuf.toString('utf8'));
    } catch {
      errors.push('Published music track.json is not valid JSON.');
      continue;
    }

    const audioName = candidateManifest.audio || 'track.mp3';
    const coverName = candidateManifest.cover || 'cover.webp';
    const audioPath = path.join(routeDir, audioName);
    const coverPath = path.join(routeDir, coverName);

    if (!fs.existsSync(audioPath)) {
      errors.push(`Missing music audio artifact: ${audioName}`);
    } else {
      const baseAudioHash = sha256Buffer(readBaselineBuffer(`r/${routeId}/${audioName}`));
      const candAudioHash = sha256File(audioPath);
      if (baseAudioHash !== candAudioHash) {
        errors.push(`Audio file ${audioName} hash mismatch (expected ${baseAudioHash}, got ${candAudioHash}).`);
      }
    }

    if (!fs.existsSync(coverPath)) {
      errors.push(`Missing music cover artifact: ${coverName}`);
    } else {
      const baseCoverHash = sha256Buffer(readBaselineBuffer(`r/${routeId}/${coverName}`));
      const candCoverHash = sha256File(coverPath);
      if (baseCoverHash !== candCoverHash) {
        errors.push(`Cover file ${coverName} hash mismatch (expected ${baseCoverHash}, got ${candCoverHash}).`);
      }
    }

    const baseManifestBuf = readBaselineBuffer(`r/${routeId}/track.json`);
    const baseManifestHash = sha256Buffer(baseManifestBuf);
    const candManifestHash = sha256Buffer(candidateManifestBuf);
    if (!allowManifestChange && baseManifestHash !== candManifestHash) {
      errors.push(`Music track.json modified unexpectedly (expected ${baseManifestHash}, got ${candManifestHash}).`);
    }

    if (fs.existsSync(indexPath)) {
      const html = fs.readFileSync(indexPath, 'utf8');
      if (!html.includes('noindex,nofollow,noarchive,nosnippet,noimageindex')) {
        errors.push('Music route index.html missing strict noindex/nofollow/noarchive/nosnippet/noimageindex robots meta.');
      }
      if (!html.includes('name="referrer" content="no-referrer"')) {
        errors.push('Music route index.html missing strict no-referrer meta.');
      }
      if (!html.includes('id="track-audio"') || !html.includes('id="music-experience"')) {
        errors.push('Music route index.html missing core player DOM anchors.');
      }

      const assetRefs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)]
        .map((m) => m[1])
        .filter((ref) => !ref.startsWith('#') && !ref.startsWith('data:') && !/^https?:\/\//i.test(ref));

      let hasCssRef = false;
      let hasJsRef = false;
      for (const ref of assetRefs) {
        const cleanRef = ref.split(/[?#]/)[0];
        if (!cleanRef) continue;
        const resolvedAsset = cleanRef.startsWith('/')
          ? path.join(resolvedTarget, cleanRef.slice(1))
          : path.join(routeDir, cleanRef);
        if (!fs.existsSync(resolvedAsset)) {
          errors.push(`Music route references missing asset: ${cleanRef}`);
          continue;
        }
        if (cleanRef.endsWith('.css')) {
          hasCssRef = true;
          const css = fs.readFileSync(resolvedAsset, 'utf8');
          for (const [, rawUrl] of css.matchAll(/url\(([^)]+)\)/g)) {
            const cleaned = rawUrl.trim().replace(/^['"]|['"]$/g, '').split(/[?#]/)[0];
            if (!cleaned || cleaned.startsWith('data:') || /^https?:\/\//i.test(cleaned)) continue;
            const cssAsset = cleaned.startsWith('/')
              ? path.join(resolvedTarget, cleaned.slice(1))
              : path.resolve(path.dirname(resolvedAsset), cleaned);
            if (!fs.existsSync(cssAsset)) {
              errors.push(`Music stylesheet references missing font/asset: ${cleaned}`);
            }
          }
        }
        if (cleanRef.endsWith('.js')) {
          hasJsRef = true;
        }
      }

      if (!hasCssRef) {
        errors.push('Music route index.html does not reference a compiled CSS bundle.');
      }
      if (!hasJsRef) {
        errors.push('Music route index.html does not reference a compiled JS player bundle.');
      }
    }
  }

  for (const foundId of targetIds) {
    if (!expectedIds.includes(foundId)) {
      errors.push('Unexpected or altered opaque route identifier found under r/ in target output.');
    }
  }

  const sitemapPath = path.join(resolvedTarget, 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const sitemap = fs.readFileSync(sitemapPath, 'utf8');
    if (expectedIds.some((id) => sitemap.includes(id)) || sitemap.includes('/r/')) {
      errors.push('Published music route leaked into sitemap.xml.');
    }
  }

  for (const { rel, full } of listAllHtmlFiles(resolvedTarget)) {
    if (rel.startsWith('r/')) continue;
    const html = fs.readFileSync(full, 'utf8');
    if (expectedIds.some((id) => html.includes(id)) || html.includes('/r/') || html.includes('track.mp3')) {
      errors.push(`Institutional page ${rel} leaked music route reference.`);
    }
  }

  const syncedLines = (() => {
    try {
      const m = JSON.parse(
        fs.readFileSync(path.join(resolvedTarget, 'r', expectedIds[0], 'track.json'), 'utf8')
      );
      return Array.isArray(m.lines)
        ? m.lines.filter((l) => l && l.start != null && l.end != null).length
        : 0;
    } catch {
      return 0;
    }
  })();

  return {
    ok: errors.length === 0,
    errors: errors.map((e) => redact(e, expectedIds)),
    warnings: warnings.map((w) => redact(w, expectedIds)),
    summary: {
      baselineRef: resolvedRef,
      preservedRouteCount: expectedIds.filter((id) => targetIds.includes(id)).length,
      expectedRouteCount: expectedIds.length,
      syncedLines,
      excludedFromSitemap: true,
      excludedFromNavigation: true,
    },
  };
}

