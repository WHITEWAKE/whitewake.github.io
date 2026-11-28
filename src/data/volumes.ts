import type { Locale } from '../lib/localization';

export type VolumeEditorialStage =
  | 'manuscript'
  | 'development'
  | 'editorial-production'
  | 'published';

export interface VolumeEntry {
  id: string;
  romanIndex: string;
  order: number;
  status: 'public' | 'withheld';
  stage: VolumeEditorialStage;
  coverAsset: string | null;
  coverThumbSrc: string | null;
  coverSrcSet: string | null;
  coverWidth: number;
  coverHeight: number;
  coverAlt: Record<Locale, string>;
  localized: Record<
    Locale,
    {
      seriesEyebrow: string;
      title: string;
      stageLabel: string;
      lead: string;
      description: string;
      coverNote: string;
      authorizedSynopsis?: string;
    }
  >;
}

export const VOLUMES: readonly VolumeEntry[] = [
  {
    id: 'volume-1',
    romanIndex: 'I',
    order: 1,
    status: 'public',
    stage: 'development',
    coverAsset: '/assets/images/whitewake-volume-01-cover.png',
    coverThumbSrc: '/assets/images/responsive/whitewake-volume-01-cover-640.webp',
    coverSrcSet:
      '/assets/images/responsive/whitewake-volume-01-cover-400.webp 400w, /assets/images/responsive/whitewake-volume-01-cover-640.webp 640w, /assets/images/responsive/whitewake-volume-01-cover-960.webp 960w',
    coverWidth: 1009,
    coverHeight: 1559,
    coverAlt: {
      'pt-BR': 'Capa oficial de WHITEWAKE — Volume I apresentando Sydney Smoke',
      en: 'Official cover artwork of WHITEWAKE — Volume I featuring Sydney Smoke',
      ru: 'Официальная обложка WHITEWAKE — Том I с портретом Sydney Smoke',
    },
    localized: {
      'pt-BR': {
        seriesEyebrow: 'OBRA LITERÁRIA I',
        title: 'WHITEWAKE — VOLUME I',
        stageLabel: 'Em desenvolvimento',
        lead: 'O primeiro volume literário ambientado no universo de Asterra.',
        description:
          'Atualmente em etapa de desenvolvimento, este primeiro volume inaugura a narrativa principal de WHITEWAKE entre os mistérios da memória, da identidade e da existência.',
        coverNote:
          'Capa oficial autorizada. Informações de edição e lançamento serão divulgadas oportunamente pelos canais oficiais.',
      },
      en: {
        seriesEyebrow: 'LITERARY WORK I',
        title: 'WHITEWAKE — VOLUME I',
        stageLabel: 'In development',
        lead: 'The opening literary volume set in the universe of Asterra.',
        description:
          'Currently in development, this first volume inaugurates the main narrative of WHITEWAKE across mysteries of memory, identity, and existence.',
        coverNote:
          'Authorized official cover artwork. Publication details will follow exclusively through official WHITEWAKE channels.',
      },
      ru: {
        seriesEyebrow: 'ЛИТЕРАТУРНОЕ ИЗДАНИЕ I',
        title: 'WHITEWAKE — VOLUME I',
        stageLabel: 'В разработке',
        lead: 'Первый литературный том во вселенной Asterra.',
        description:
          'Том I находится в стадии разработки и открывает основную историю WHITEWAKE о памяти, идентичности и существовании.',
        coverNote:
          'Официальная обложка представлена автором. Подробности выхода издания будут объявлены на официальных ресурсах.',
      },
    },
  },
] as const;

export function getPublicVolumes(): VolumeEntry[] {
  return VOLUMES.filter((v) => v.status === 'public').sort((a, b) => a.order - b.order);
}

