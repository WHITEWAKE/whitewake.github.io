import { getLocalizedPath } from '../../localization';
import type { Locale } from '../contracts/character';
import { EN_UI } from './en';
import { PT_BR_UI, type CollectionUiDictionary } from './pt-BR';
import { RU_UI } from './ru';

export type { CollectionUiDictionary };

export const LOCALES: readonly Locale[] = ['pt-BR', 'en', 'ru'] as const;

export const UI_DICTIONARIES: Record<Locale, CollectionUiDictionary> = {
  'pt-BR': PT_BR_UI,
  en: EN_UI,
  ru: RU_UI,
};

export function getUiDictionary(locale: Locale): CollectionUiDictionary {
  return UI_DICTIONARIES[locale] ?? PT_BR_UI;
}

export function getLocaleHref(locale: Locale): string {
  return getLocalizedPath('character-collection', locale);
}

