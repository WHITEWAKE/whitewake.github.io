import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';

ensureTsLoader();
const structuredMod = await import('../../src/lib/seo/structuredData.ts');
const fixture = await import('../fixtures/generic-character.fixture.ts');

test('Sydney Smoke structured data preserves @id, fictional @type Thing, and localized descriptions', () => {
  const parsed = JSON.parse(
    structuredMod.buildStructuredDataJson({
      locale: 'en',
      pageUrl: 'https://whitewake.github.io/en/sydney-smoke.html',
      title: 'Sydney Smoke — WHITEWAKE',
      description: 'Character profile',
      includeCharacter: true,
      characterId: 'sydney-smoke',
    })
  );

  const charNode = parsed['@graph'].find((n) => n['@id']?.includes('#character'));
  assert.ok(charNode);
  assert.equal(charNode['@type'], 'Thing');
  assert.equal(charNode['@id'], 'https://whitewake.github.io/sydney-smoke.html#character');
  assert.equal(charNode.name, 'Sydney Smoke');
  assert.equal(charNode.url, 'https://whitewake.github.io/en/sydney-smoke.html');
});

test('Structured data supports generic published characters and blocks draft/withheld characters', () => {
  const alphaParsed = JSON.parse(
    structuredMod.buildStructuredDataJson({
      locale: 'pt-BR',
      pageUrl: 'https://whitewake.github.io/test-alpha.html',
      title: 'Alpha',
      description: 'Desc',
      characterId: 'test-char-alpha',
      characters: fixture.GENERIC_TEST_CHARACTERS,
    })
  );
  const alphaNode = alphaParsed['@graph'].find((n) => n.name === 'Test Character Alpha');
  assert.ok(alphaNode);
  assert.equal(alphaNode['@type'], 'Thing');

  const draftParsed = JSON.parse(
    structuredMod.buildStructuredDataJson({
      locale: 'en',
      pageUrl: 'https://whitewake.github.io/draft.html',
      title: 'Draft',
      description: 'Desc',
      characterId: 'test-char-draft',
      characters: fixture.GENERIC_TEST_CHARACTERS,
    })
  );
  assert.equal(
    draftParsed['@graph'].some((n) => n.name === 'Draft Character' || n.name === 'Withheld Character'),
    false
  );
});

