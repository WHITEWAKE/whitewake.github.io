import routesConfig from '../../../config/routes.json' with { type: 'json' };
import { getPublishedCharacters } from '../../data/characters';
import { GALLERY_DERIVATIVE_WIDTHS, getGalleryItems } from '../../data/gallery';
import { getPublishedArchiveBooks } from '../../data/narrativeArchive';
import { getPublicVolumes } from '../../data/volumes';
import {
  DEFAULT_LOCALE,
  LOCALES,
  NON_INDEXABLE_ROUTE_KEYS,
  OFFICIAL_URLS,
  ROUTE_MAP,
  getCanonicalUrl,
  getHreflangAlternates,
  routePathToHtmlFile,
  type RouteKey,
} from '../localization';
import { PLATFORM_VERSION } from './version';

export interface SitemapEntry {
  routeKey: RouteKey;
  loc: string;
  alternates: Array<{ hreflang: string; href: string }>;
}

export function getAllRouteKeys(): RouteKey[] {
  return Object.keys(ROUTE_MAP) as RouteKey[];
}

export function getIndexableRouteKeys(): RouteKey[] {
  const nonIndexable = new Set<RouteKey>(NON_INDEXABLE_ROUTE_KEYS);
  return getAllRouteKeys().filter((key) => !nonIndexable.has(key));
}

export function getExpectedHtmlFiles(): string[] {
  const files: string[] = [];
  for (const key of getAllRouteKeys()) {
    for (const locale of LOCALES) {
      files.push(routePathToHtmlFile(ROUTE_MAP[key][locale]));
    }
  }
  return files;
}

export function getSitemapEntries(): SitemapEntry[] {
  const entries: SitemapEntry[] = [];
  for (const key of getIndexableRouteKeys()) {
    const alternates = getHreflangAlternates(key);
    for (const locale of LOCALES) {
      entries.push({
        routeKey: key,
        loc: getCanonicalUrl(key, locale),
        alternates,
      });
    }
  }
  return entries;
}

export function getExpectedGalleryMasterFiles(): string[] {
  return getGalleryItems().map((item) => item.src.replace(/^\/+/, ''));
}

export function getExpectedGalleryDerivativeFiles(): string[] {
  const files: string[] = [];
  for (const item of getGalleryItems()) {
    for (const w of GALLERY_DERIVATIVE_WIDTHS) {
      if (w < item.width) {
        files.push(`assets/images/responsive/${item.id}-${w}.webp`);
      }
    }
  }
  return files;
}

export function getExpectedBrandDerivativeFiles(): string[] {
  const files: string[] = [];
  for (const [base, widths] of Object.entries(routesConfig.brandDerivatives)) {
    for (const w of widths) {
      files.push(`assets/images/responsive/${base}-${w}.webp`);
    }
  }
  return files;
}

export function getSitePlatformRegistry() {
  const characters = getPublishedCharacters();
  const volumes = getPublicVolumes();
  const archiveBooks = getPublishedArchiveBooks();
  const galleryItems = getGalleryItems();
  const sitemapEntries = getSitemapEntries();

  return {
    version: PLATFORM_VERSION,
    site: OFFICIAL_URLS.site,
    defaultLocale: DEFAULT_LOCALE,
    locales: [...LOCALES],
    routeKeys: getAllRouteKeys(),
    indexableRouteKeys: getIndexableRouteKeys(),
    routeGroupComments: routesConfig.routeGroupComments as Record<string, string>,
    expectedHtmlFiles: getExpectedHtmlFiles(),
    sitemapEntries,
    canonicalUrls: sitemapEntries.map((e) => e.loc),
    operationalRootFiles: [...routesConfig.operationalRootFiles],
    fontLicenseFiles: [...routesConfig.fontLicenseFiles],
    brandMasterFiles: [...routesConfig.brandMasterFiles],
    brandDerivativeFiles: getExpectedBrandDerivativeFiles(),
    galleryMasterFiles: getExpectedGalleryMasterFiles(),
    galleryDerivativeFiles: getExpectedGalleryDerivativeFiles(),
    counts: {
      languages: LOCALES.length,
      htmlRoutes: getExpectedHtmlFiles().length,
      canonicalUrls: sitemapEntries.length,
      publishedCharacters: characters.length,
      publicVolumes: volumes.length,
      publishedArchiveBooks: archiveBooks.length,
      galleryItems: galleryItems.length,
      galleryDerivatives: getExpectedGalleryDerivativeFiles().length,
      brandDerivatives: getExpectedBrandDerivativeFiles().length,
    },
  };
}

