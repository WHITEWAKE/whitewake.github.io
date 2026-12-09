import fs from 'node:fs';
import path from 'node:path';
import { ensureTsLoader } from './ts-loader.mjs';

ensureTsLoader();

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');

const registryMod = await import('../../src/lib/site/registry.ts');

export function loadPublicUrlBaseline() {
  const raw = fs.readFileSync(path.join(REPO_ROOT, 'config', 'public-url-baseline.json'), 'utf8');
  return JSON.parse(raw);
}

export function loadPlatformConfig() {
  const raw = fs.readFileSync(path.join(REPO_ROOT, 'config', 'platform.json'), 'utf8');
  return JSON.parse(raw);
}

export function getRegistrySnapshot() {
  return registryMod.getSitePlatformRegistry();
}

