import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';

ensureTsLoader();
const volumesMod = await import('../../src/data/volumes.ts');

test('getPublicVolumes returns public Volume I with official cover dimensions', () => {
  const publicVolumes = volumesMod.getPublicVolumes();
  assert.ok(publicVolumes.length >= 1);
  const vol1 = publicVolumes[0];
  assert.equal(vol1.id, 'volume-1');
  assert.equal(vol1.status, 'public');
  assert.equal(vol1.coverWidth, 1009);
  assert.equal(vol1.coverHeight, 1559);
  assert.ok(vol1.coverAsset?.endsWith('whitewake-volume-01-cover.png'));
});

