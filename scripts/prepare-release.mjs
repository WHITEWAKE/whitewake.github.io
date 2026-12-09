import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { auditPrivateContent } from './check-private-content.mjs';
import { validateSitemapXml } from './generate-sitemap.mjs';
import {
  auditEditorialPreservation,
  discoverPublishedEditorialRoutes,
  recoverMusicBundleFromGit,
  resolveBaselineRef,
  sha256File,
} from './lib/editorial-preservation.mjs';
import { getRegistrySnapshot, loadPlatformConfig } from './lib/site-registry.mjs';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');

function runCmd(cmd, args, env = process.env) {
  return execFileSync(cmd, args, {
    cwd: REPO_ROOT,
    env,
    encoding: 'utf8',
    stdio: 'pipe',
  }).trim();
}

function runCmdInherit(cmd, args, env = process.env) {
  execFileSync(cmd, args, {
    cwd: REPO_ROOT,
    env,
    stdio: 'inherit',
  });
}

function walkFiles(dir, prefix = '') {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, rel));
    } else if (entry.isFile()) {
      out.push({ rel, full });
    }
  }
  return out;
}

function parseArgs(argv) {
  const getFlag = (name) => {
    const idx = argv.indexOf(name);
    return idx >= 0 ? argv[idx + 1] : undefined;
  };
  return {
    dryRun: argv.includes('--dry-run') || !argv.includes('--stage'),
    stageDir: getFlag('--stage'),
    baselineRef: getFlag('--baseline-ref'),
    musicBundle: getFlag('--music-bundle') || process.env.WHITEWAKE_MUSIC_BUNDLE_DIR?.trim(),
    outManifest: getFlag('--out-manifest'),
    allowDirty: argv.includes('--allow-dirty'),
    skipTests: argv.includes('--skip-tests'),
  };
}

const opts = parseArgs(process.argv.slice(2));
const platform = loadPlatformConfig();
const pkg = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));

if (pkg.version !== platform.version) {
  throw new Error(`Version mismatch: package.json=${pkg.version} vs config/platform.json=${platform.version}`);
}

const sourceBranch = runCmd('git', ['rev-parse', '--abbrev-ref', 'HEAD']);
const sourceCommit = runCmd('git', ['rev-parse', 'HEAD']);
const dirtyStatus = runCmd('git', ['status', '--porcelain']);
if (dirtyStatus && !opts.allowDirty && !opts.dryRun) {
  throw new Error('Working tree has uncommitted changes. Commit or pass --allow-dirty for dry-run.');
}

const baselineRef = resolveBaselineRef(REPO_ROOT, opts.baselineRef);
const baselineCommit = runCmd('git', ['rev-parse', baselineRef]);
const editorialDiscovery = discoverPublishedEditorialRoutes(REPO_ROOT, baselineRef);
const editorialIds = editorialDiscovery.routes.map((r) => r.routeId);
const redact = (s) => {
  let out = s;
  for (const id of editorialIds) out = out.split(id).join('[REDACTED]');
  return out;
};

let musicBundleDir = opts.musicBundle ? path.resolve(REPO_ROOT, opts.musicBundle) : null;
if (!musicBundleDir || !fs.existsSync(musicBundleDir)) {
  const recovered = recoverMusicBundleFromGit({
    repoRoot: REPO_ROOT,
    baselineRef,
  });
  musicBundleDir = recovered.outDir;
}

const buildEnv = {
  ...process.env,
  WHITEWAKE_MUSIC_BUNDLE_DIR: musicBundleDir,
};

console.log(`[PREPARE-RELEASE] WHITEWAKE v${platform.version} (${opts.dryRun ? 'DRY-RUN' : 'STAGE'})`);
console.log(` - Source branch/commit: ${sourceBranch} @ ${sourceCommit}`);
console.log(` - Production baseline: ${baselineRef} @ ${baselineCommit}`);

const testResults = {
  check: 'skipped',
  unit: 'skipped',
  integration: 'skipped',
};

if (!opts.skipTests) {
  runCmdInherit(process.execPath, [path.join(REPO_ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'check'], buildEnv);
  testResults.check = 'passed';
  runCmdInherit(process.execPath, ['--test', 'tests/unit/*.test.mjs'], buildEnv);
  testResults.unit = 'passed';
  runCmdInherit(process.execPath, ['--test', 'tests/integration/*.test.mjs'], buildEnv);
  testResults.integration = 'passed';
}

// Build full production dist/ including preserved editorial experience
runCmdInherit(
  process.execPath,
  [path.join(REPO_ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build'],
  buildEnv
);

const distDir = path.join(REPO_ROOT, 'dist');
runCmdInherit(process.execPath, [path.join(REPO_ROOT, 'scripts', 'verify-sync-plan.mjs')], buildEnv);
const privateErrors = auditPrivateContent({ repoRoot: REPO_ROOT, targetDir: distDir });
if (privateErrors.length > 0) {
  throw new Error(`Private content audit failed:\n${privateErrors.join('\n')}`);
}
const sitemapErrors = validateSitemapXml(
  fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8'),
  'dist/sitemap.xml'
);
if (sitemapErrors.length > 0) {
  throw new Error(`Sitemap validation failed:\n${sitemapErrors.join('\n')}`);
}
const guard = auditEditorialPreservation({
  repoRoot: REPO_ROOT,
  targetDir: distDir,
  baselineRef,
});
if (!guard.ok) {
  throw new Error(`Release guard blocked release:\n${guard.errors.join('\n')}`);
}

const distFiles = walkFiles(distDir);
const inventory = {};
for (const { rel, full } of distFiles) {
  inventory[rel] = {
    bytes: fs.statSync(full).size,
    sha256: sha256File(full),
  };
}

// Compute diff vs baselineRef
const baseTreeRaw = runCmd('git', ['ls-tree', '-r', baselineRef]);
const baseHashes = new Map();
for (const line of baseTreeRaw.split(/\r?\n/)) {
  const m = /^\d+\s+blob\s+([0-9a-f]+)\t(.+)$/.exec(line.trim());
  if (m) baseHashes.set(m[2], m[1]);
}
const distSet = new Set(distFiles.map((f) => f.rel));
const added = [...distSet].filter((rel) => !baseHashes.has(rel)).map(redact).sort();
const removed = [...baseHashes.keys()]
  .filter((rel) => !rel.startsWith('.github/') && rel !== 'README.md' && !distSet.has(rel))
  .map(redact)
  .sort();

const registry = getRegistrySnapshot();
const nodeVer = process.version;
const npmVer =
  process.platform === 'win32'
    ? runCmd('cmd.exe', ['/c', 'npm', '--version'])
    : runCmd('npm', ['--version']);
const gitVer = runCmd('git', ['--version']);

const manifestPath = path.resolve(
  REPO_ROOT,
  opts.outManifest || `.local/release-manifest-v${platform.version}.json`
);
fs.mkdirSync(path.dirname(manifestPath), { recursive: true });

const fullManifest = {
  version: platform.version,
  generatedAt: new Date().toISOString(),
  sourceBranch,
  sourceCommit,
  previousProductionRef: baselineRef,
  previousProductionCommit: baselineCommit,
  toolVersions: {
    node: nodeVer,
    npm: npmVer,
    git: gitVer,
  },
  languages: registry.locales,
  publicRoutes: registry.canonicalUrls,
  testResults,
  editorialPreservation: guard.summary,
  diffAgainstBaseline: {
    addedCount: added.length,
    removedCount: removed.length,
    added,
    removed,
  },
  fileCount: distFiles.length,
  inventory,
};

fs.writeFileSync(manifestPath, JSON.stringify(fullManifest, null, 2) + '\n', 'utf8');

if (!opts.dryRun && opts.stageDir) {
  const stageRoot = path.resolve(REPO_ROOT, opts.stageDir);
  if (!fs.existsSync(stageRoot)) {
    throw new Error(`Stage directory does not exist: ${stageRoot}`);
  }
  // Remove tracked files inside stageRoot except .git, .github/, and README.md, then copy dist/ + indexnow + README
  for (const entry of fs.readdirSync(stageRoot, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === '.github' || entry.name === 'README.md') continue;
    fs.rmSync(path.join(stageRoot, entry.name), { recursive: true, force: true });
  }
  fs.cpSync(distDir, stageRoot, { recursive: true });
  fs.mkdirSync(path.join(stageRoot, '.github', 'workflows'), { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, '.github', 'workflows', 'indexnow.yml'),
    path.join(stageRoot, '.github', 'workflows', 'indexnow.yml')
  );
  fs.copyFileSync(path.join(REPO_ROOT, 'README.md'), path.join(stageRoot, 'README.md'));

  // Re-run guards directly against staged production directory
  const stageGuard = auditEditorialPreservation({
    repoRoot: REPO_ROOT,
    targetDir: stageRoot,
    baselineRef,
  });
  if (!stageGuard.ok) {
    throw new Error(`Staged tree failed release guard:\n${stageGuard.errors.join('\n')}`);
  }
  const stagePriv = auditPrivateContent({
    repoRoot: REPO_ROOT,
    targetDir: stageRoot,
    skipSourceScan: true,
  });
  if (stagePriv.length > 0) {
    throw new Error(`Staged tree failed private content audit:\n${stagePriv.join('\n')}`);
  }
  console.log(` - Staged validated production tree into: ${stageRoot}`);
}

console.log('=== RELEASE GATE SUMMARY ===');
console.log(' - EXISTING EDITORIAL URL PRESERVED: PASS');
console.log(' - MUSIC EXPERIENCE VERIFIED: PASS');
console.log(' - PUBLIC ROUTES PRESERVED: PASS');
console.log(' - PRIVATE CONTENT EXCLUDED: PASS');
console.log(' - SOURCE BUILD VERIFIED: PASS');
console.log(` - DIFF VS ${baselineRef}: +${added.length} / -${removed.length} files`);
console.log(` - Manifest written locally: ${path.relative(REPO_ROOT, manifestPath)}`);
