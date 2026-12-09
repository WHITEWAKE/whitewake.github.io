import {
  getCharacterById,
  getPublishedCharacters,
  type CharacterEntry,
} from '../../data/characters';
import type { ArchiveBookEntry } from '../../data/narrativeArchive';
import type { VolumeEntry } from '../../data/volumes';
import { OFFICIAL_URLS, type Locale } from '../localization';

export interface StructuredDataInput {
  locale: Locale;
  pageUrl: string;
  title: string;
  description: string;
  includeCharacter?: boolean;
  characterId?: string;
  characterImageUrl?: string;
  characterProfileUrl?: string;
  characters?: readonly CharacterEntry[];
  pageType?: 'WebPage' | 'CollectionPage';
}

export function buildCharacterThingNode(
  character: CharacterEntry,
  locale: Locale,
  overrides?: { imageUrl?: string; profileUrl?: string }
): Record<string, unknown> | null {
  if (character.status !== 'published' || !character.permissions.allowInStructuredData) {
    return null;
  }
  const localeData = character.locales[locale];
  const profileUrl =
    overrides?.profileUrl ?? `${OFFICIAL_URLS.site}${character.profileRoutes[locale]}`;
  const sameAs =
    character.seo.sameAs.length === 1 ? character.seo.sameAs[0] : [...character.seo.sameAs];

  return {
    '@type': 'Thing',
    '@id': character.seo.entityId,
    name: localeData.name,
    description: character.seo.schemaDescription[locale],
    image: overrides?.imageUrl ?? `${OFFICIAL_URLS.site}${character.portraitSrc}`,
    url: profileUrl,
    sameAs,
  };
}

export function buildVolumeCreativeWorkNode(
  volume: VolumeEntry,
  locale: Locale,
  pageUrl: string
): Record<string, unknown> | null {
  if (volume.status !== 'public') return null;
  const copy = volume.localized[locale];
  return {
    '@type': 'Book',
    '@id': `${OFFICIAL_URLS.site}/volumes.html#${volume.id}`,
    name: copy.title,
    description: copy.description,
    inLanguage: locale,
    url: pageUrl,
    ...(volume.coverAsset ? { image: `${OFFICIAL_URLS.site}${volume.coverAsset}` } : {}),
  };
}

export function buildArchiveCreativeWorkNode(
  book: ArchiveBookEntry,
  locale: Locale,
  pageUrl: string
): Record<string, unknown> | null {
  if (book.status !== 'unlocked' || book.editorialStatus !== 'published') return null;
  const copy = book.localized[locale];
  return {
    '@type': 'CreativeWork',
    '@id': `${OFFICIAL_URLS.site}/arquivo.html#${book.id}`,
    name: copy.folioTitle,
    description: copy.synopsis,
    inLanguage: locale,
    url: pageUrl,
    image: `${OFFICIAL_URLS.site}${book.coverAsset}`,
  };
}

export function buildStructuredDataJson(input: StructuredDataInput): string {
  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Organization',
      '@id': `${OFFICIAL_URLS.site}/#organization`,
      name: 'WHITEWAKE',
      url: `${OFFICIAL_URLS.site}/`,
      logo: `${OFFICIAL_URLS.site}/assets/images/whitewake-wordmark.png`,
      sameAs: [
        OFFICIAL_URLS.github,
        OFFICIAL_URLS.encyclopedia,
        OFFICIAL_URLS.medium,
        OFFICIAL_URLS.pinterest,
      ],
      email: 'whitewakeofficial@gmail.com',
    },
    {
      '@type': 'WebSite',
      '@id': `${OFFICIAL_URLS.site}/#website`,
      url: `${OFFICIAL_URLS.site}/`,
      name: 'WHITEWAKE',
      publisher: { '@id': `${OFFICIAL_URLS.site}/#organization` },
      inLanguage: ['pt-BR', 'en', 'ru'],
    },
    {
      '@type': input.pageType ?? 'WebPage',
      '@id': `${input.pageUrl}#page`,
      url: input.pageUrl,
      name: input.title,
      description: input.description,
      inLanguage: input.locale,
      isPartOf: { '@id': `${OFFICIAL_URLS.site}/#website` },
    },
  ];

  if (input.includeCharacter || input.characterId) {
    const pool = input.characters ?? getPublishedCharacters();
    const targetCharacter = input.characterId
      ? getCharacterById(input.characterId, pool)
      : pool.find((c) => c.status === 'published' && c.permissions.allowInStructuredData);

    if (targetCharacter) {
      const node = buildCharacterThingNode(targetCharacter, input.locale, {
        imageUrl: input.characterImageUrl,
        profileUrl: input.characterProfileUrl,
      });
      if (node) graph.push(node);
    }
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}
