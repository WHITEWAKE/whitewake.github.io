import routesConfig from '../../../config/routes.json' with { type: 'json' };

export type Locale = 'pt-BR' | 'en' | 'ru';

export type RouteKey =
  | 'home'
  | 'asterra'
  | 'characters'
  | 'sydney-smoke'
  | 'character-collection'
  | 'volumes'
  | 'releases'
  | 'gallery'
  | 'archive'
  | 'media-center'
  | '404';

export const LOCALES: readonly Locale[] = routesConfig.locales as readonly Locale[];

export const DEFAULT_LOCALE: Locale = routesConfig.defaultLocale as Locale;

export const LOCALE_META: Record<
  Locale,
  { code: Locale; shortLabel: string; nativeName: string; ogLocale: string }
> = routesConfig.localeMeta as Record<
  Locale,
  { code: Locale; shortLabel: string; nativeName: string; ogLocale: string }
>;

export const ROUTE_MAP: Record<RouteKey, Record<Locale, string>> =
  routesConfig.routeMap as Record<RouteKey, Record<Locale, string>>;

export const NON_INDEXABLE_ROUTE_KEYS: readonly RouteKey[] =
  routesConfig.nonIndexableRouteKeys as readonly RouteKey[];

export const OFFICIAL_URLS = {
  site: routesConfig.site,
  encyclopedia:
    'https://whitewake.notion.site/WHITEWAKE-OFFICIAL-ARCHIVE-42426126ca5681f69dcbeb5d3a07afa1',
  sydneyEncyclopedia:
    'https://whitewake.notion.site/Sydney-Smoke-42426126ca5681d8a67bdd7ef92f8a81',
  github: 'https://github.com/WHITEWAKE',
  medium: 'https://medium.com/@whitewakeofficial',
  pinterest: 'https://www.pinterest.com/whitewakeofficial/',
  email: 'mailto:whitewakeofficial@gmail.com',
} as const;

export function routePathToHtmlFile(routePath: string): string {
  const trimmed = routePath.replace(/^\/+/, '');
  return !trimmed || trimmed.endsWith('/') ? `${trimmed}index.html` : trimmed;
}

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
