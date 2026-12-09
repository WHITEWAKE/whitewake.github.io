import assert from 'node:assert/strict';
import test from 'node:test';
import { ensureTsLoader } from '../../scripts/lib/ts-loader.mjs';

ensureTsLoader();
const archiveData = await import('../../src/data/narrativeArchive.ts');
const storageMod = await import('../../src/lib/archive/storage.ts');
const fixtures = await import('../fixtures/multi-book-archive.fixture.ts');

function createMockStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    dump() {
      return Object.fromEntries(store.entries());
    },
  };
}

test('filterPublishedArchiveBooks supports 0, 1, and multiple published books while excluding drafts', () => {
  assert.equal(archiveData.filterPublishedArchiveBooks(fixtures.ARCHIVE_ZERO_BOOKS).length, 0);
  assert.equal(archiveData.getPublishedArchiveBooks().length, 1);

  const multi = archiveData.filterPublishedArchiveBooks(fixtures.ARCHIVE_TWO_BOOKS);
  assert.deepEqual(
    multi.map((b) => b.id),
    ['book-alpha', 'book-beta']
  );
  assert.equal(archiveData.getArchiveBookById('book-draft', fixtures.ARCHIVE_TWO_BOOKS), undefined);
});

test('Archive storage v2 isolates bookmarks and reading progress per book without collision', () => {
  const storage = createMockStorage();
  let state = storageMod.loadArchiveStorageState(storage, 'book-alpha');
  state = storageMod.setBookLastChapter(state, 'book-alpha', 'ch-2');
  state = storageMod.toggleBookBookmark(state, 'book-alpha', 'ch-2');
  state = storageMod.setBookLastChapter(state, 'book-beta', 'ch-1');
  state = storageMod.setArchiveFontScale(state, 'lg');
  storageMod.saveArchiveStorageState(storage, state, 'book-alpha');

  const reloaded = storageMod.loadArchiveStorageState(storage, 'book-alpha');
  assert.equal(reloaded.fontScale, 'lg');
  assert.equal(storageMod.getBookProgress(reloaded, 'book-alpha').lastChapterId, 'ch-2');
  assert.deepEqual(storageMod.getBookProgress(reloaded, 'book-alpha').bookmarks, ['ch-2']);
  assert.equal(storageMod.getBookProgress(reloaded, 'book-beta').lastChapterId, 'ch-1');
  assert.deepEqual(storageMod.getBookProgress(reloaded, 'book-beta').bookmarks, []);
});

test('Legacy V2.1 archive localStorage keys migrate non-destructively to v2 state', () => {
  const storage = createMockStorage({
    [storageMod.LEGACY_ARCHIVE_LAST_KEY]: 'white-smoke',
    [storageMod.LEGACY_ARCHIVE_FONT_KEY]: 'lg',
    [storageMod.LEGACY_ARCHIVE_BOOKMARKS_KEY]: JSON.stringify(['identity-species', 'white-smoke']),
  });

  const migrated = storageMod.loadArchiveStorageState(storage, 'sydney-smoke');
  assert.equal(migrated.version, 2);
  assert.equal(migrated.fontScale, 'lg');
  assert.equal(storageMod.getBookProgress(migrated, 'sydney-smoke').lastChapterId, 'white-smoke');
  assert.deepEqual(storageMod.getBookProgress(migrated, 'sydney-smoke').bookmarks, [
    'identity-species',
    'white-smoke',
  ]);
  // Legacy keys remain intact and v2 key is persisted
  assert.ok(storage.getItem(storageMod.ARCHIVE_STATE_V2_KEY));
  assert.equal(storage.getItem(storageMod.LEGACY_ARCHIVE_LAST_KEY), 'white-smoke');
});

