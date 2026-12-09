import publicManifest from '../../../public/media/PUBLIC_MANIFEST.json' with { type: 'json' };
import packagesManifest from '../../../public/media/packages/packages-v1-manifest.json' with { type: 'json' };
import type { Locale } from '../../lib/localization';
import { getCharacterById } from '../characters';
import { getGalleryItems, getResponsiveThumbSrc } from '../gallery';
import { getPublicVolumes } from '../volumes';

const sizeByPublicPath = new Map<string, number>([
  ...publicManifest.files.map((f) => [f.path, f.bytes] as const),
  ...packagesManifest.packages.map((p) => [p.relativePath, p.bytes] as const),
]);

export interface PdfDossierEntry {
  id: string;
  label: string;
  href: string;
  sizeLabel: string;
  bytes: number;
}

export interface PackageArchiveEntry {
  fileName: string;
  label: string;
  localeScope: string;
  href: string;
  sizeLabel: string;
  bytes: number;
}

export interface BrandLogoDownload {
  fileName: string;
  href: string;
  sizeLabel: string;
  format: string;
  dimensions: string;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function statMediaFile(relUnderMedia: string): number {
  return sizeByPublicPath.get(relUnderMedia) ?? 0;
}

export function getMediaCenterViewModel(locale: Locale) {
  const locTag = locale.toUpperCase();
  const sydney = getCharacterById('sydney-smoke');
  const volumeOne = getPublicVolumes()[0];
  const galleryItems = getGalleryItems().map((item) => ({
    ...item,
    thumbSrc: getResponsiveThumbSrc(item.id, 640),
  }));

  const pdfDefs: Array<{ id: string; fileName: string; labels: Record<Locale, string> }> = [
    {
      id: 'PMK-01',
      fileName: `WHITEWAKE_MASTER_PRESS_KIT_${locTag}_V1.0.pdf`,
      labels: {
        'pt-BR': 'Master Press Kit v1.0 (12 páginas)',
        en: 'Master Press Kit v1.0 (12 pages)',
        ru: 'Основной пресс-кит v1.0 (12 стр.)',
      },
    },
    {
      id: 'PMK-02',
      fileName: `WHITEWAKE_FACT_SHEET_${locTag}_V1.0.pdf`,
      labels: {
        'pt-BR': 'Fact Sheet Oficial v1.0',
        en: 'Official Fact Sheet v1.0',
        ru: 'Официальный Fact Sheet v1.0',
      },
    },
    {
      id: 'PMK-03',
      fileName: `WHITEWAKE_BRAND_GUIDELINES_${locTag}_V1.0.pdf`,
      labels: {
        'pt-BR': 'Brand Guidelines v1.0',
        en: 'Brand Guidelines v1.0',
        ru: 'Руководство по бренду v1.0',
      },
    },
    {
      id: 'PMK-05',
      fileName: `WHITEWAKE_SYDNEY_SMOKE_PROFILE_${locTag}_V1.0.pdf`,
      labels: {
        'pt-BR': 'Perfil de Imprensa — Sydney Smoke v1.0',
        en: 'Character Press Profile — Sydney Smoke v1.0',
        ru: 'Пресс-профиль — Sydney Smoke v1.0',
      },
    },
    {
      id: 'PMK-06',
      fileName: `WHITEWAKE_ASTERRA_WORLD_${locTag}_V1.0.pdf`,
      labels: {
        'pt-BR': 'Apresentação de Universo — Asterra v1.0',
        en: 'World Introduction — Asterra v1.0',
        ru: 'Представление мира — Asterra v1.0',
      },
    },
    {
      id: 'PMK-07',
      fileName: `WHITEWAKE_VOLUME_01_LITERARY_${locTag}_V1.0.pdf`,
      labels: {
        'pt-BR': 'Materiais Literários — Volume I v1.0',
        en: 'Literary Materials — Volume I v1.0',
        ru: 'Литературные материалы — Том I v1.0',
      },
    },
  ];

  const pdfs: PdfDossierEntry[] = pdfDefs
    .map((def) => {
      const rel = `documents/${locale}/${def.fileName}`;
      const bytes = statMediaFile(rel);
      return {
        id: def.id,
        label: def.labels[locale],
        href: `/media/${rel}`,
        sizeLabel: formatBytes(bytes),
        bytes,
      };
    })
    .filter((entry) => entry.bytes > 0);

  const brandLogos: BrandLogoDownload[] = [
    { fileName: 'whitewake-wordmark-1200w.png', format: 'PNG', dimensions: '1200×400' },
    { fileName: 'whitewake-wordmark-720w.png', format: 'PNG', dimensions: '720×240' },
    { fileName: 'whitewake-wordmark-480w.png', format: 'PNG', dimensions: '480×160' },
    { fileName: 'whitewake-wordmark-240w.png', format: 'PNG', dimensions: '240×80' },
    { fileName: 'whitewake-wordmark-1200w.webp', format: 'WebP', dimensions: '1200×400' },
    { fileName: 'whitewake-wordmark-720w.webp', format: 'WebP', dimensions: '720×240' },
    { fileName: 'whitewake-icon-512w.png', format: 'PNG Icon', dimensions: '512×512' },
    { fileName: 'whitewake-icon-256w.png', format: 'PNG Icon', dimensions: '256×256' },
  ]
    .map((item) => {
      const bytes = statMediaFile(`logos/${item.fileName}`);
      return {
        ...item,
        href: `/media/logos/${item.fileName}`,
        sizeLabel: formatBytes(bytes),
        bytes,
      };
    })
    .filter((x) => x.bytes > 0);

  const packageDefs: Array<{ fileName: string; scope: string; labels: Record<Locale, string> }> = [
    {
      fileName: 'WHITEWAKE_PRESS_KIT_PT-BR_V1.0.zip',
      scope: 'PT-BR · PDFs + PRs + Logos + QR',
      labels: {
        'pt-BR': 'Press Kit Completo — Português (v1.0)',
        en: 'Complete Press Kit — Portuguese (v1.0)',
        ru: 'Пресс-кит — Португальский (v1.0)',
      },
    },
    {
      fileName: 'WHITEWAKE_PRESS_KIT_EN_V1.0.zip',
      scope: 'EN · PDFs + PRs + Logos + QR',
      labels: {
        'pt-BR': 'Press Kit Completo — Inglês (v1.0)',
        en: 'Complete Press Kit — English (v1.0)',
        ru: 'Пресс-кит — Английский (v1.0)',
      },
    },
    {
      fileName: 'WHITEWAKE_PRESS_KIT_RU_V1.0.zip',
      scope: 'RU · PDFs + PRs + Logos + QR',
      labels: {
        'pt-BR': 'Press Kit Completo — Russo (v1.0)',
        en: 'Complete Press Kit — Russian (v1.0)',
        ru: 'Пресс-кит — Русский (v1.0)',
      },
    },
    {
      fileName: 'WHITEWAKE_BRAND_LOGOS_QR_V1.0.zip',
      scope: 'PNG/WebP + Previews + QR',
      labels: {
        'pt-BR': 'Ativos de Marca, Logos e QR Oficial (v1.0)',
        en: 'Brand Logos, Contrast Previews & Portal QR (v1.0)',
        ru: 'Логотипы, превью контраста и QR портала (v1.0)',
      },
    },
    {
      fileName: 'WHITEWAKE_SOCIAL_CARDS_V1.0.zip',
      scope: 'PNG · 6 Formats',
      labels: {
        'pt-BR': 'Peças Oficiais para Redes Sociais (v1.0)',
        en: 'Social Media Ready Cards (v1.0)',
        ru: 'Готовые карточки для соцсетей (v1.0)',
      },
    },
  ];

  const packages: PackageArchiveEntry[] = packageDefs
    .map((def) => {
      const rel = `packages/${def.fileName}`;
      const bytes = statMediaFile(rel);
      return {
        fileName: def.fileName,
        label: def.labels[locale],
        localeScope: def.scope,
        href: `/media/${rel}`,
        sizeLabel: formatBytes(bytes),
        bytes,
      };
    })
    .filter((entry) => entry.bytes > 0);

  const socialCards = [
    { fileName: 'WHITEWAKE_SOCIAL_1080x1080_INSTITUTIONAL.png', dims: '1080×1080', ratio: '1:1' },
    { fileName: 'WHITEWAKE_SOCIAL_1080x1080_SYDNEY_SMOKE.png', dims: '1080×1080', ratio: '1:1' },
    { fileName: 'WHITEWAKE_SOCIAL_1080x1350_VOLUME_I.png', dims: '1080×1350', ratio: '4:5' },
    { fileName: 'WHITEWAKE_SOCIAL_1080x1920_STORY_SYDNEY.png', dims: '1080×1920', ratio: '9:16' },
    { fileName: 'WHITEWAKE_SOCIAL_1920x1080_ASTERRA_WIDE.png', dims: '1920×1080', ratio: '16:9' },
    { fileName: 'WHITEWAKE_SOCIAL_1200x630_OG_PORTAL.png', dims: '1200×630', ratio: '1.91:1' },
    { fileName: 'WHITEWAKE_SOCIAL_1500x500_BANNER_HEADER.png', dims: '1500×500', ratio: '3:1' },
  ]
    .map((card) => {
      const bytes = statMediaFile(`social/${card.fileName}`);
      return {
        ...card,
        href: `/media/social/${card.fileName}`,
        sizeLabel: formatBytes(bytes),
        bytes,
      };
    })
    .filter((c) => c.bytes > 0);

  const qrCodes = [
    {
      label: 'Standard High-Legibility',
      pngHref: '/media/qr/WHITEWAKE_OFFICIAL_PORTAL_QR.png',
      svgHref: '/media/qr/WHITEWAKE_OFFICIAL_PORTAL_QR.svg',
      pngBytes: statMediaFile('qr/WHITEWAKE_OFFICIAL_PORTAL_QR.png'),
    },
    {
      label: 'Editorial Frame',
      pngHref: '/media/qr/WHITEWAKE_OFFICIAL_PORTAL_QR_EDITORIAL.png',
      svgHref: '/media/qr/WHITEWAKE_OFFICIAL_PORTAL_QR_EDITORIAL.svg',
      pngBytes: statMediaFile('qr/WHITEWAKE_OFFICIAL_PORTAL_QR_EDITORIAL.png'),
    },
  ].filter((q) => q.pngBytes > 0);

  return {
    locale,
    locTag,
    sydney,
    volumeOne,
    galleryItems,
    pdfs,
    brandLogos,
    packages,
    socialCards,
    qrCodes,
    primaryZipHref:
      packages.find((p) => p.fileName === `WHITEWAKE_PRESS_KIT_${locTag}_V1.0.zip`)?.href ??
      '/media/packages/WHITEWAKE_PRESS_KIT_EN_V1.0.zip',
  };
}
