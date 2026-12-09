import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';

ensureTsLoader();
const { WHITEWAKE_DESIGN_TOKENS } = await import('../../src/lib/design-system/tokens.ts');

test('Design tokens contract matches CSS custom properties in src/styles/tokens.css', () => {
  const css = fs.readFileSync(path.resolve('src/styles/tokens.css'), 'utf8');
  assert.ok(css.includes(WHITEWAKE_DESIGN_TOKENS.colors.bgVoid));
  assert.ok(css.includes(WHITEWAKE_DESIGN_TOKENS.colors.bgObsidian));
  assert.ok(css.includes(WHITEWAKE_DESIGN_TOKENS.colors.fgIvory));
  assert.ok(css.includes(WHITEWAKE_DESIGN_TOKENS.colors.accentGold));
  assert.deepEqual([...WHITEWAKE_DESIGN_TOKENS.motion.experienceModes], [
    'cinematic',
    'balanced',
    'reduced',
  ]);
});

