import type { ArchiveBookEntry } from '../../src/data/narrativeArchive';

function makeGenericBook(id: string, romanIndex: string, status: 'unlocked' | 'locked', editorialStatus: 'published' | 'draft'): ArchiveBookEntry {
  return {
    id,
    characterId: `${id}-char`,
    romanIndex,
    coverAsset: '/assets/images/sydney.webp',
    coverThumbSrc: '/assets/images/sydney-480.webp',
    coverSrcSet: '/assets/images/sydney-480.webp 480w, /assets/images/sydney.webp 1087w',
    coverWidth: 1087,
    coverHeight: 1447,
    editorialStatus,
    availableLocales: ['pt-BR', 'en', 'ru'],
    relatedNarrativeIds: [],
    status,
    localized: {
      'pt-BR': {
        folioTitle: `Test Folio ${romanIndex}`,
        folioSubtitle: 'Generic Test Book',
        speciesAndWorld: 'Test World',
        synopsis: 'Generic multi-book fixture synopsis.',
      },
      en: {
        folioTitle: `Test Folio ${romanIndex}`,
        folioSubtitle: 'Generic Test Book',
        speciesAndWorld: 'Test World',
        synopsis: 'Generic multi-book fixture synopsis.',
      },
      ru: {
        folioTitle: `Test Folio ${romanIndex}`,
        folioSubtitle: 'Generic Test Book',
        speciesAndWorld: 'Test World',
        synopsis: 'Generic multi-book fixture synopsis.',
      },
    },
    chapters: [
      {
        id: 'ch-1',
        code: 'I',
        localized: {
          'pt-BR': { title: 'Ch 1', summary: 'S1', canonicalRef: 'Ref 1', paragraphs: ['P1'] },
          en: { title: 'Ch 1', summary: 'S1', canonicalRef: 'Ref 1', paragraphs: ['P1'] },
          ru: { title: 'Ch 1', summary: 'S1', canonicalRef: 'Ref 1', paragraphs: ['P1'] },
        },
      },
      {
        id: 'ch-2',
        code: 'II',
        localized: {
          'pt-BR': { title: 'Ch 2', summary: 'S2', canonicalRef: 'Ref 2', paragraphs: ['P2'] },
          en: { title: 'Ch 2', summary: 'S2', canonicalRef: 'Ref 2', paragraphs: ['P2'] },
          ru: { title: 'Ch 2', summary: 'S2', canonicalRef: 'Ref 2', paragraphs: ['P2'] },
        },
      },
    ],
  };
}

export const ARCHIVE_ZERO_BOOKS: readonly ArchiveBookEntry[] = [
  makeGenericBook('locked-book', 'I', 'locked', 'draft'),
];

export const ARCHIVE_TWO_BOOKS: readonly ArchiveBookEntry[] = [
  makeGenericBook('book-alpha', 'I', 'unlocked', 'published'),
  makeGenericBook('book-beta', 'II', 'unlocked', 'published'),
  makeGenericBook('book-draft', 'III', 'unlocked', 'draft'),
];

