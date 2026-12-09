export type ArchiveFontScale = 'sm' | 'md' | 'lg';

export interface ArchiveBookProgress {
  lastChapterId: string | null;
  bookmarks: string[];
}

export interface ArchiveStorageStateV2 {
  version: 2;
  fontScale: ArchiveFontScale;
  books: Record<string, ArchiveBookProgress>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const ARCHIVE_STATE_V2_KEY = 'ww_archive_state_v2';
export const LEGACY_ARCHIVE_LAST_KEY = 'ww_archive_last_chapter';
export const LEGACY_ARCHIVE_FONT_KEY = 'ww_archive_font';
export const LEGACY_ARCHIVE_BOOKMARKS_KEY = 'ww_archive_bookmarks';

const DEFAULT_BOOK_ID = 'sydney-smoke';

function normalizeFontScale(raw: unknown): ArchiveFontScale {
  return raw === 'sm' || raw === 'md' || raw === 'lg' ? raw : 'md';
}

function normalizeStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && item.length > 0) {
      seen.add(item);
    }
  }
  return [...seen];
}

export function loadArchiveStorageState(
  storage: StorageLike,
  defaultBookId = DEFAULT_BOOK_ID
): ArchiveStorageStateV2 {
  try {
    const rawV2 = storage.getItem(ARCHIVE_STATE_V2_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<ArchiveStorageStateV2>;
      if (parsed && parsed.version === 2 && parsed.books && typeof parsed.books === 'object') {
        const cleanBooks: Record<string, ArchiveBookProgress> = {};
        for (const [bookId, prog] of Object.entries(parsed.books)) {
          if (!prog || typeof prog !== 'object') continue;
          cleanBooks[bookId] = {
            lastChapterId: typeof prog.lastChapterId === 'string' ? prog.lastChapterId : null,
            bookmarks: normalizeStringList(prog.bookmarks),
          };
        }
        return {
          version: 2,
          fontScale: normalizeFontScale(parsed.fontScale),
          books: cleanBooks,
        };
      }
    }
  } catch {
    // fall through to legacy migration
  }

  let legacyFont: ArchiveFontScale = 'md';
  let legacyLast: string | null = null;
  let legacyBookmarks: string[] = [];

  try {
    legacyFont = normalizeFontScale(storage.getItem(LEGACY_ARCHIVE_FONT_KEY));
  } catch {
    legacyFont = 'md';
  }
  try {
    const rawLast = storage.getItem(LEGACY_ARCHIVE_LAST_KEY);
    legacyLast = rawLast && rawLast.length > 0 ? rawLast : null;
  } catch {
    legacyLast = null;
  }
  try {
    const rawBookmarks = storage.getItem(LEGACY_ARCHIVE_BOOKMARKS_KEY);
    legacyBookmarks = rawBookmarks ? normalizeStringList(JSON.parse(rawBookmarks)) : [];
  } catch {
    legacyBookmarks = [];
  }

  const migrated: ArchiveStorageStateV2 = {
    version: 2,
    fontScale: legacyFont,
    books:
      legacyLast !== null || legacyBookmarks.length > 0
        ? {
            [defaultBookId]: {
              lastChapterId: legacyLast,
              bookmarks: legacyBookmarks,
            },
          }
        : {},
  };

  if (legacyLast !== null || legacyBookmarks.length > 0 || legacyFont !== 'md') {
    saveArchiveStorageState(storage, migrated, defaultBookId);
  }

  return migrated;
}

export function saveArchiveStorageState(
  storage: StorageLike,
  state: ArchiveStorageStateV2,
  legacyMirrorBookId = DEFAULT_BOOK_ID
): void {
  try {
    storage.setItem(ARCHIVE_STATE_V2_KEY, JSON.stringify(state));
    storage.setItem(LEGACY_ARCHIVE_FONT_KEY, state.fontScale);
    const primaryBook = state.books[legacyMirrorBookId];
    if (primaryBook) {
      if (primaryBook.lastChapterId) {
        storage.setItem(LEGACY_ARCHIVE_LAST_KEY, primaryBook.lastChapterId);
      }
      storage.setItem(LEGACY_ARCHIVE_BOOKMARKS_KEY, JSON.stringify(primaryBook.bookmarks));
    }
  } catch {
    // ignore storage quota/privacy errors
  }
}

export function getBookProgress(
  state: ArchiveStorageStateV2,
  bookId: string
): ArchiveBookProgress {
  return state.books[bookId] ?? { lastChapterId: null, bookmarks: [] };
}

export function setBookLastChapter(
  state: ArchiveStorageStateV2,
  bookId: string,
  chapterId: string
): ArchiveStorageStateV2 {
  const current = getBookProgress(state, bookId);
  return {
    ...state,
    books: {
      ...state.books,
      [bookId]: {
        ...current,
        lastChapterId: chapterId,
      },
    },
  };
}

export function toggleBookBookmark(
  state: ArchiveStorageStateV2,
  bookId: string,
  chapterId: string
): ArchiveStorageStateV2 {
  const current = getBookProgress(state, bookId);
  const exists = current.bookmarks.includes(chapterId);
  const nextBookmarks = exists
    ? current.bookmarks.filter((id) => id !== chapterId)
    : [...current.bookmarks, chapterId];
  return {
    ...state,
    books: {
      ...state.books,
      [bookId]: {
        ...current,
        bookmarks: nextBookmarks,
      },
    },
  };
}

export function setArchiveFontScale(
  state: ArchiveStorageStateV2,
  fontScale: ArchiveFontScale
): ArchiveStorageStateV2 {
  return {
    ...state,
    fontScale: normalizeFontScale(fontScale),
  };
}

