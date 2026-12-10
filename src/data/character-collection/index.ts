import {
  filterPublishedCollectionCharacters,
  validateCharacterEntry,
  type CharacterCollectionEntry,
  type Locale,
} from '../../lib/character-collection/contracts/character';
import { SYDNEY_SMOKE_COLLECTION_ENTRY } from './sydney-smoke';

export const CHARACTER_COLLECTION_REGISTRY: readonly CharacterCollectionEntry[] = [
  SYDNEY_SMOKE_COLLECTION_ENTRY,
];

export function getPublishedCollectionCharacters(): CharacterCollectionEntry[] {
  const published = filterPublishedCollectionCharacters(CHARACTER_COLLECTION_REGISTRY);
  for (const entry of published) {
    const check = validateCharacterEntry(entry);
    if (!check.valid) {
      throw new Error(`Invalid character registry entry "${entry.id}": ${check.errors.join('; ')}`);
    }
  }
  return published;
}

export function getCollectionCharacterBySlug(
  slug: string,
  entries: readonly CharacterCollectionEntry[] = getPublishedCollectionCharacters()
): CharacterCollectionEntry | undefined {
  return entries.find((c) => c.slug === slug);
}

export function resolveLocalizedText<T>(
  record: Partial<Record<Locale, T>>,
  locale: Locale,
  fallbackLocale: Locale = 'en'
): T {
  const direct = record[locale];
  if (direct !== undefined) return direct;
  const fallback = record[fallbackLocale] ?? record['pt-BR'];
  if (fallback !== undefined) return fallback;
  const first = Object.values(record).find((v) => v !== undefined);
  if (first !== undefined) return first as T;
  throw new Error('Missing localized content across all locales.');
}

