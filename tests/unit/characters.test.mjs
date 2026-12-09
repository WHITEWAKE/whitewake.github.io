import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';

ensureTsLoader();
const chars = await import('../../src/data/characters.ts');
const fixture = await import('../fixtures/generic-character.fixture.ts');

test('Published characters include Sydney Smoke with semantic facts across all locales', () => {
  const published = chars.getPublishedCharacters();
  assert.equal(published.length, 1);
  const sydney = chars.getCharacterById('sydney-smoke');
  assert.ok(sydney);
  assert.equal(sydney.status, 'published');

  for (const locale of ['pt-BR', 'en', 'ru']) {
    const compact = chars.getCharacterFactsByIds(sydney, locale, sydney.compactFactIds);
    assert.equal(compact.length, 4);
    assert.deepEqual(
      compact.map((f) => f.id),
      ['height', 'weight', 'species', 'manifestation']
    );
  }
});

test('getCharacterFactsByIds resolves facts by semantic ID regardless of array order', () => {
  const [alpha] = fixture.GENERIC_TEST_CHARACTERS;
  const facts = chars.getCharacterFactsByIds(alpha, 'en', ['weight', 'manifestation', 'name']);
  assert.deepEqual(
    facts.map((f) => f.id),
    ['weight', 'manifestation', 'name']
  );
  assert.equal(facts[0].value, '65 kg');
  assert.equal(facts[1].value, 'Signal A');
});

test('filterPublishedCharacters excludes draft and withheld entries', () => {
  const published = chars.filterPublishedCharacters(fixture.GENERIC_TEST_CHARACTERS);
  assert.equal(published.length, 1);
  assert.equal(published[0].id, 'test-char-alpha');
  assert.equal(chars.getCharacterById('test-char-draft', fixture.GENERIC_TEST_CHARACTERS), undefined);
  assert.equal(
    chars.getCharacterById('test-char-withheld', fixture.GENERIC_TEST_CHARACTERS),
    undefined
  );
});

test('getCharacterGallerySelection resolves showcase, sheets, signature, and study artworks', () => {
  const sydney = chars.getCharacterById('sydney-smoke');
  assert.ok(sydney);
  const selection = chars.getCharacterGallerySelection(sydney);
  assert.equal(selection.hero?.id, 'img-01');
  assert.deepEqual(
    selection.showcase.map((x) => x.id),
    ['img-02', 'img-06', 'img-08', 'img-12']
  );
  assert.deepEqual(
    selection.referenceSheets.map((x) => x.id),
    ['img-03', 'img-04']
  );
  assert.equal(selection.signature?.id, 'img-06');
  assert.equal(selection.studies.length, 6);
});

