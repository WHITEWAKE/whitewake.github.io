export type Locale = 'pt-BR' | 'en' | 'ru';

export type RouteKey =
  | 'home'
  | 'asterra'
  | 'characters'
  | 'sydney-smoke'
  | 'volumes'
  | 'releases'
  | 'gallery'
  | 'archive'
  | '404';

export const LOCALES: readonly Locale[] = ['pt-BR', 'en', 'ru'] as const;

export const DEFAULT_LOCALE: Locale = 'pt-BR';

export const LOCALE_META: Record<
  Locale,
  { code: string; shortLabel: string; nativeName: string; ogLocale: string }
> = {
  'pt-BR': {
    code: 'pt-BR',
    shortLabel: 'PT',
    nativeName: 'Português (Brasil)',
    ogLocale: 'pt_BR',
  },
  en: {
    code: 'en',
    shortLabel: 'EN',
    nativeName: 'English',
    ogLocale: 'en_US',
  },
  ru: {
    code: 'ru',
    shortLabel: 'RU',
    nativeName: 'Русский',
    ogLocale: 'ru_RU',
  },
};

export const ROUTE_MAP: Record<RouteKey, Record<Locale, string>> = {
  home: {
    'pt-BR': '/',
    en: '/en/',
    ru: '/ru/',
  },
  asterra: {
    'pt-BR': '/asterra.html',
    en: '/en/asterra.html',
    ru: '/ru/asterra.html',
  },
  characters: {
    'pt-BR': '/personagens.html',
    en: '/en/characters.html',
    ru: '/ru/characters.html',
  },
  'sydney-smoke': {
    'pt-BR': '/sydney-smoke.html',
    en: '/en/sydney-smoke.html',
    ru: '/ru/sydney-smoke.html',
  },
  volumes: {
    'pt-BR': '/volumes.html',
    en: '/en/volumes.html',
    ru: '/ru/volumes.html',
  },
  releases: {
    'pt-BR': '/lancamentos.html',
    en: '/en/releases.html',
    ru: '/ru/releases.html',
  },
  gallery: {
    'pt-BR': '/galeria.html',
    en: '/en/gallery.html',
    ru: '/ru/gallery.html',
  },
  archive: {
    'pt-BR': '/arquivo.html',
    en: '/en/archive.html',
    ru: '/ru/archive.html',
  },
  '404': {
    'pt-BR': '/404.html',
    en: '/en/404.html',
    ru: '/ru/404.html',
  },
};

export const OFFICIAL_URLS = {
  site: 'https://whitewake.github.io',
  encyclopedia:
    'https://whitewake.notion.site/WHITEWAKE-OFFICIAL-ARCHIVE-42426126ca5681f69dcbeb5d3a07afa1',
  sydneyEncyclopedia:
    'https://whitewake.notion.site/Sydney-Smoke-42426126ca5681d8a67bdd7ef92f8a81',
  github: 'https://github.com/WHITEWAKE',
  medium: 'https://medium.com/@whitewakeofficial',
  pinterest: 'https://www.pinterest.com/whitewakeofficial/',
  email: 'mailto:whitewakeofficial@gmail.com',
} as const;

export function getLocalizedPath(routeKey: RouteKey, locale: Locale): string {
  return ROUTE_MAP[routeKey][locale];
}

export function getCanonicalUrl(routeKey: RouteKey, locale: Locale): string {
  return `${OFFICIAL_URLS.site}${getLocalizedPath(routeKey, locale)}`;
}

export function getHreflangAlternates(routeKey: RouteKey): Array<{
  hreflang: string;
  href: string;
}> {
  const alternates: Array<{ hreflang: string; href: string }> = LOCALES.map((loc) => ({
    hreflang: loc,
    href: getCanonicalUrl(routeKey, loc),
  }));

  alternates.push({
    hreflang: 'x-default',
    href: getCanonicalUrl(routeKey, DEFAULT_LOCALE),
  });

  return alternates;
}

/**
 * Returns the canonical localized path for any rebuilt portal route.
 */
export function getPrototypeNavPath(routeKey: RouteKey, locale: Locale): string {
  return getLocalizedPath(routeKey, locale);
}

