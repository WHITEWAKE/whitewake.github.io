import type { Locale } from '../lib/localization';
import { ptBR, type SiteDictionary } from './pt-BR';
import { en } from './en';
import { ru } from './ru';

const DICTIONARIES: Record<Locale, SiteDictionary> = {
  'pt-BR': ptBR,
  en,
  ru,
};

export function getDictionary(locale: Locale): SiteDictionary {
  return DICTIONARIES[locale] ?? ptBR;
}

export type { SiteDictionary };

