import type { Locale } from '../lib/localization';

export type CartographyAvailability = 'pending-author-asset' | 'published';

export interface AsterraMapEntry {
  id: string;
  slug: string;
  availability: CartographyAvailability;
  highResImageSrc: string | null;
  imageWidth?: number;
  imageHeight?: number;
  aspectRatio?: string;
  viewerHook?: string;
  localized: Record<
    Locale,
    {
      title: string;
      regionScope: string;
      legend: string;
      attributionNote: string;
    }
  >;
}

/**
 * Modular registry prepared to mount high-resolution official maps of Asterra
 * once authorized and provided by the author. Intentionally empty at launch.
 */
export const ASTERRA_MAPS: readonly AsterraMapEntry[] = [] as const;

export function getPublishedAsterraMaps(): AsterraMapEntry[] {
  return ASTERRA_MAPS.filter((entry) => entry.availability === 'published');
}

