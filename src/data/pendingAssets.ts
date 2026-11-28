import type { Locale } from '../lib/localization';

export type PendingAssetId =
  | 'BRAND-01'
  | 'AST-ART-01'
  | 'VOL-ART-01'
  | 'VOL-ART-02'
  | 'ARC-3D-01'
  | 'ARC-3D-FUTURE';

export interface PendingAssetContract {
  id: PendingAssetId;
  status: 'pending-author-asset' | 'conditional-on-release';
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
    status: 'pending-author-asset',
    desktopAssetPath: null,
    mobileAssetPath: null,
    recommendedRatio: '8:3',
    recommendedDimensions: '1440×540 px (master) · SVG vector preferred',
    acceptedFormats: 'SVG / WebP (RGBA) / PNG (RGBA)',
    integrationLocation: 'src/components/SiteHeader.astro',
    focalPointDefault: '50% 50%',
    localizedAltPlaceholder: {
      'pt-BR': 'WHITEWAKE',
      en: 'WHITEWAKE',
      ru: 'WHITEWAKE',
    },
  },
  {
    id: 'AST-ART-01',
    status: 'pending-author-asset',
    desktopAssetPath: null,
    mobileAssetPath: null,
    recommendedRatio: '21:9 desktop · 4:5 mobile',
    recommendedDimensions: '2560×1080 px (desktop) · 1080×1350 px (mobile)',
    acceptedFormats: 'WebP / PNG',
    integrationLocation: 'src/components/HomePortal.astro & src/components/AsterraPortal.astro',
    focalPointDefault: '50% 42%',
    localizedAltPlaceholder: {
      'pt-BR': 'Panorama oficial de Asterra sob duas luas',
      en: 'Official panorama of Asterra beneath two moons',
      ru: 'Официальная панорама Астерры под двумя лунами',
    },
  },
  {
    id: 'VOL-ART-01',
    status: 'pending-author-asset',
    desktopAssetPath: null,
    mobileAssetPath: null,
    recommendedRatio: '2:3',
    recommendedDimensions: '1200×1800 px (derivatives 400w / 640w / 960w)',
    acceptedFormats: 'WebP / PNG',
    integrationLocation: 'src/data/volumes.ts (Volume I)',
    focalPointDefault: '50% 35%',
    localizedAltPlaceholder: {
      'pt-BR': 'Capa oficial de WHITEWAKE — Volume I',
      en: 'Official cover artwork of WHITEWAKE — Volume I',
      ru: 'Официальная обложка WHITEWAKE — Том I',
    },
  },
  {
    id: 'VOL-ART-02',
    status: 'conditional-on-release',
    desktopAssetPath: null,
    mobileAssetPath: null,
    recommendedRatio: '2:3',
    recommendedDimensions: '1200×1800 px',
    acceptedFormats: 'WebP / PNG',
    integrationLocation: 'src/data/volumes.ts (future authorized publication)',
    focalPointDefault: '50% 35%',
    localizedAltPlaceholder: {
      'pt-BR': 'Capa oficial futura de WHITEWAKE — Volume II',
      en: 'Future official cover artwork of WHITEWAKE — Volume II',
      ru: 'Будущая официальная обложка WHITEWAKE — Том II',
    },
  },
  {
    id: 'ARC-3D-01',
    status: 'pending-author-asset',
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
      ru: 'Архив I — Сидни Смоук',
    },
  },
  {
    id: 'ARC-3D-FUTURE',
    status: 'pending-author-asset',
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

