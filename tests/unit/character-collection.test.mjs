import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';

ensureTsLoader();

const portalChars = await import('../../src/data/characters.ts');
const ccIndex = await import('../../src/data/character-collection/index.ts');
const ccContracts = await import('../../src/lib/character-collection/contracts/character.ts');
const ccSydney = await import('../../src/data/character-collection/sydney-smoke.ts');

const REPO_ROOT = path.resolve(import.meta.dirname, '..', '..');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');

function listFilesRecursive(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFilesRecursive(abs));
    else out.push(abs);
  }
  return out;
}

test('Character Collection Sydney Smoke stays aligned with canonical src/data/characters.ts across PT-BR, EN, and RU', () => {
  const canonical = portalChars.getCharacterById('sydney-smoke');
  assert.ok(canonical, 'Missing sydney-smoke in src/data/characters.ts');

  const published = ccIndex.getPublishedCollectionCharacters();
  assert.equal(published.length, 1);

  const entry = ccIndex.getCollectionCharacterBySlug('sydney-smoke', published);
  assert.ok(entry);
  assert.equal(entry.id, canonical.id);
  assert.equal(entry.slug, canonical.slug);
  assert.equal(entry.schemaVersion, ccContracts.COLLECTION_SCHEMA_VERSION);
  assert.equal(entry.publicationStatus, 'published');
  assert.equal(entry.identity.canonicalName, 'Sydney Smoke');
  assert.equal(entry.identity.species, 'Elyren');

  for (const locale of ['pt-BR', 'en', 'ru']) {
    const baseLocale = canonical.locales[locale];
    const ccLocale = entry.localizedContent[locale];
    assert.equal(ccLocale.name, baseLocale.name);
    assert.equal(ccLocale.roleTitle, baseLocale.roleTitle);
    assert.equal(ccLocale.speciesLabel, baseLocale.speciesLabel);
    assert.equal(ccLocale.universeLabel, baseLocale.universeLabel);
    assert.equal(ccLocale.summary, baseLocale.summary);
    assert.equal(entry.identity.portalProfileUrl[locale], canonical.profileRoutes[locale]);

    const factMap = ccContracts.getCharacterFactMap(entry, locale);
    for (const id of canonical.compactFactIds) {
      const canonicalFact = baseLocale.facts.find((f) => f.id === id);
      assert.ok(canonicalFact);
      assert.equal(factMap.get(id)?.value, canonicalFact.value);
    }
    assert.ok(factMap.get('age')?.value.includes('21'));
  }
});

test('Editorial gate blocks ART-03 from public portal assets and verifies all approved GOLD assets exist on disk', () => {
  const sydneySource = fs.readFileSync(
    path.join(REPO_ROOT, 'src', 'data', 'character-collection', 'sydney-smoke.ts'),
    'utf8'
  );
  assert.equal(/art03-/i.test(sydneySource), false, 'sydney-smoke.ts must not reference ART-03 sprites');

  const ccPublicDir = path.join(PUBLIC_DIR, 'assets', 'character-collection');
  const publicFiles = listFilesRecursive(ccPublicDir).map((p) => path.relative(PUBLIC_DIR, p).replace(/\\/g, '/'));
  assert.equal(publicFiles.length, 31, `Expected 31 approved Character Collection WebP files, found ${publicFiles.length}`);
  assert.equal(
    publicFiles.some((f) => /art03-|\.gif$|_raw/i.test(f)),
    false,
    'Unapproved ART-03, GIF, or raw files must never exist in public/assets/character-collection/'
  );

  const registerPath = path.join(REPO_ROOT, 'config', 'character-collection-editorial-register.json');
  assert.ok(fs.existsSync(registerPath), 'Missing config/character-collection-editorial-register.json');
  const registerRaw = fs.readFileSync(registerPath, 'utf8');
  const register = JSON.parse(registerRaw);
  const assets = register.assets || [];
  for (const item of assets) {
    if (String(item.id).startsWith('art03-')) {
      assert.equal(item.status, 'LOCAL_RC02_REVIEW_CANDIDATE', `${item.id} must remain withheld unless explicitly approved`);
    }
  }

  const entry = ccSydney.SYDNEY_SMOKE_COLLECTION_ENTRY;

  // Verify outfits follow Editorial Gate (1 interactive sprite + 4 official illustrations)
  const interactiveOutfits = entry.wardrobe.filter((w) => w.presentationKind === 'interactive-sprite');
  const illustratedOutfits = entry.wardrobe.filter((w) => w.presentationKind === 'official-illustration');
  assert.equal(interactiveOutfits.length, 1);
  assert.equal(interactiveOutfits[0].id, 'ceremonial-white-gold');
  assert.equal(interactiveOutfits[0].primaryAssetId, 'art01-ceremonial');
  assert.equal(illustratedOutfits.length, 4);
  assert.deepEqual(
    illustratedOutfits.map((w) => w.primaryAssetId),
    ['img-07', 'img-10', 'img-12', 'img-06']
  );

  // Verify 5 expressions and 8 White Smoke layers + handOrigin calibration
  assert.deepEqual(
    entry.expressions.map((e) => e.id),
    ['neutral', 'calm', 'guarded', 'sharp-gaze', 'soft-smile']
  );
  const manifAsset = entry.visualAssets.find((a) => a.id === 'art04-manifestation');
  assert.ok(manifAsset?.anchors?.handOrigin);
  assert.deepEqual(manifAsset.anchors.handOrigin, { x: 0.1827, y: 0.2223 });
  assert.equal(manifAsset.anchors.groundLine.y, 0.95);
  assert.ok(manifAsset.anchors.faceProtectionArea);

  const fx = entry.manifestations.effectLayers;
  assert.ok(fx);
  assert.equal(fx.wispSrcs.length, 5);
  for (const relSrc of [fx.handSmokeSrc, fx.rearSmokeSrc, fx.foregroundSmokeSrc, ...fx.wispSrcs]) {
    const abs = path.join(PUBLIC_DIR, relSrc.replace(/^\/+/, ''));
    assert.ok(fs.existsSync(abs), `Missing approved smoke effect file: ${relSrc}`);
  }

  for (const asset of entry.visualAssets) {
    assert.ok(
      fs.existsSync(path.join(PUBLIC_DIR, asset.src.replace(/^\/+/, ''))),
      `Missing visualAsset.src: ${asset.src}`
    );
    assert.ok(
      fs.existsSync(path.join(PUBLIC_DIR, asset.thumbSrc.replace(/^\/+/, ''))),
      `Missing visualAsset.thumbSrc: ${asset.thumbSrc}`
    );
    if (asset.srcset) {
      for (const part of asset.srcset.split(',')) {
        const url = part.trim().split(/\s+/)[0];
        assert.ok(
          fs.existsSync(path.join(PUBLIC_DIR, url.replace(/^\/+/, ''))),
          `Missing srcset target: ${url}`
        );
      }
    }
  }

  assert.equal(entry.voiceArchive.length, 0);
  assert.equal(entry.rendererConfiguration.layered2DReady, false);
  assert.equal(entry.rendererConfiguration.live2DReady, false);
});

test('Multi-character scalability contract handles 0, 1, 2, 10, and 50 synthetic characters safely', () => {
  const base = ccSydney.SYDNEY_SMOKE_COLLECTION_ENTRY;

  // 0 published
  const none = ccContracts.filterPublishedCollectionCharacters([
    { ...base, id: 'draft-1', slug: 'draft-1', publicationStatus: 'draft' },
    { ...base, id: 'withheld-1', slug: 'withheld-1', publicationStatus: 'withheld' },
  ]);
  assert.equal(none.length, 0);

  // Build synthetic N-character sets (preserving immutable base)
  const makeSynthetic = (count) =>
    Array.from({ length: count }, (_, idx) => ({
      ...base,
      id: `char-${idx + 1}`,
      slug: `char-${idx + 1}`,
      publicationStatus: idx % 7 === 6 ? 'draft' : 'published',
      expressions: idx === 0 ? [] : base.expressions,
      voiceArchive:
        idx === 1
          ? [
              {
                id: 'voice-test',
                editorialStatus: 'published',
                audioSrc: '/assets/audio/test.mp3',
                durationSec: 4,
                localized: {
                  'pt-BR': { title: 'Linha Teste', category: 'Saudações', transcript: 'Olá.' },
                  en: { title: 'Test Line', category: 'Greetings', transcript: 'Hello.' },
                  ru: { title: 'Тест', category: 'Приветствия', transcript: 'Привет.' },
                },
              },
            ]
          : [],
    }));

  for (const total of [1, 2, 10, 50]) {
    const list = makeSynthetic(total);
    const published = ccContracts.filterPublishedCollectionCharacters(list);
    for (const c of published) {
      const check = ccContracts.validateCharacterEntry(c);
      assert.equal(check.valid, true, check.errors.join('; '));
    }
    const found = ccIndex.getCollectionCharacterBySlug('char-1', published);
    assert.ok(found);
    // char-1 intentionally has 0 expressions so 'expressions' category is omitted cleanly
    assert.equal(ccContracts.getAvailableCategories(found).includes('expressions'), false);
    if (published.length >= 2 && published[1].id === 'char-2') {
      assert.equal(ccContracts.getAvailableCategories(published[1]).includes('voice'), true);
    }
  }
});

