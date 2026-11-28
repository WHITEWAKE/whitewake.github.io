import type { Locale } from '../lib/localization';

export type PendingAssetId =
  | 'BRAND-01'
  | 'AST-ART-01'
  | 'VOL-ART-01'
  | 'VOL-ART-02'
  | 'ARC-3D-01'
  | 'ARC-3D-FUTURE';

export type PendingAssetStatus = 'integrated' | 'reserved' | 'pending';

export interface PendingAssetContract {
  id: PendingAssetId;
  status: PendingAssetStatus;
  desktopAssetPath: string | null;
  mobileAssetPath: string | null;
  recommendedRatio: string;
  recommendedDimensions: string;
  acceptedFormats: string;
  integrationLocation: string;
  focalPointDefault: string;
  localizedAltPlaceholder: Record<Locale, string>;
}

export const PENDING_OFFICIAL_ASSETS: readonly PendingAssetContract[] = [
  {
    id: 'BRAND-01',
    status: 'integrated',
    desktopAssetPath: '/assets/images/whitewake-wordmark.png',
    mobileAssetPath: '/assets/images/responsive/whitewake-wordmark-360.webp',
    recommendedRatio: '8:3',
    recommendedDimensions: '2048×682 px (master PNG RGBA) · 240w–720w WebP derivatives',
    acceptedFormats: 'SVG / WebP (RGBA) / PNG (RGBA)',
    integrationLocation: 'src/components/SiteHeader.astro & src/components/SiteFooter.astro',
    focalPointDefault: '50% 50%',
    localizedAltPlaceholder: {
      'pt-BR': 'WHITEWAKE',
      en: 'WHITEWAKE',
      ru: 'WHITEWAKE',
    },
  },
  {
    id: 'AST-ART-01',
    status: 'integrated',
    desktopAssetPath: '/assets/images/asterra-panorama.png',
    mobileAssetPath: '/assets/images/responsive/asterra-panorama-768.webp',
    recommendedRatio: '3:1 desktop · focal 16:9 mobile',
    recommendedDimensions: '2048×682 px (master PNG) · 480w–2048w WebP derivatives',
    acceptedFormats: 'WebP / PNG',
    integrationLocation: 'src/components/HomePortal.astro & src/components/AsterraPortal.astro',
    focalPointDefault: '62% 24%',
    localizedAltPlaceholder: {
      'pt-BR': 'Paisagem noturna panorâmica de Asterra sob duas luas',
      en: 'Official nocturnal panorama of Asterra beneath two moons',
      ru: 'Официальная ночная панорама Asterra под двумя лунами',
    },
  },
  {
    id: 'VOL-ART-01',
    status: 'integrated',
    desktopAssetPath: '/assets/images/whitewake-volume-01-cover.png',
    mobileAssetPath: '/assets/images/responsive/whitewake-volume-01-cover-640.webp',
    recommendedRatio: '1009:1559',
    recommendedDimensions: '1009×1559 px (master PNG) · 400w / 640w / 960w WebP derivatives',
    acceptedFormats: 'WebP / PNG',
    integrationLocation: 'src/data/volumes.ts (Volume I)',
    focalPointDefault: '50% 35%',
    localizedAltPlaceholder: {
      'pt-BR': 'Capa oficial de WHITEWAKE — Volume I',
      en: 'Official cover artwork of WHITEWAKE — Volume I',
      ru: 'Официальная обложка WHITEWAKE — Volume I',
    },
  },
  {
    id: 'VOL-ART-02',
    status: 'reserved',
    desktopAssetPath: null,
    mobileAssetPath: null,
    recommendedRatio: '2:3',
    recommendedDimensions: 'Reserved — undisclosed until authorized by the author',
    acceptedFormats: 'WebP / PNG',
    integrationLocation: 'src/data/volumes.ts (withheld)',
    focalPointDefault: '50% 35%',
    localizedAltPlaceholder: {
      'pt-BR': 'Reservado',
      en: 'Reserved',
      ru: 'Зарезервировано',
    },
  },
  {
    id: 'ARC-3D-01',
    status: 'pending',
    desktopAssetPath: null,
    mobileAssetPath: null,
    recommendedRatio: 'N/A (0.24m × 0.32m × 0.045m Metric 1.0)',
    recommendedDimensions: '15k–45k triangles · <= 5.0 MiB GLB',
    acceptedFormats: 'glTF 2.0 Binary (.glb)',
    integrationLocation: 'src/data/narrativeArchive.ts (Arquivo I — Sydney Smoke)',
    focalPointDefault: '0 0 0',
    localizedAltPlaceholder: {
      'pt-BR': 'Arquivo I — Sydney Smoke em edição interativa',
      en: 'Archive I — Sydney Smoke interactive volume',
      ru: 'Архив I — Sydney Smoke',
    },
  },
  {
    id: 'ARC-3D-FUTURE',
    status: 'pending',
    desktopAssetPath: null,
    mobileAssetPath: null,
    recommendedRatio: 'N/A (Metric 1.0)',
    recommendedDimensions: 'Modular library books/shelves per character record',
    acceptedFormats: 'glTF 2.0 Binary (.glb)',
    integrationLocation: 'src/lib/narrative-archive-3d/contracts.ts',
    focalPointDefault: '0 0 0',
    localizedAltPlaceholder: {
      'pt-BR': 'Acervos individuais futuros da biblioteca de WHITEWAKE',
      en: 'Future individual archives of WHITEWAKE',
      ru: 'Будущие индивидуальные архивы WHITEWAKE',
    },
  },
] as const;

export function getPendingAsset(id: PendingAssetId): PendingAssetContract | undefined {
  return PENDING_OFFICIAL_ASSETS.find((item) => item.id === id);
}

