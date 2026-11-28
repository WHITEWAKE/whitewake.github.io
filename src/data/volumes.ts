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
    coverAsset: null,
    coverAlt: {
      'pt-BR': 'Representação tipográfica de WHITEWAKE — Volume I',
      en: 'Typographic edition emblem for WHITEWAKE — Volume I',
      ru: 'Типографическая композиция WHITEWAKE — Том I',
    },
    localized: {
      'pt-BR': {
        seriesEyebrow: 'OBRA LITERÁRIA I',
        title: 'WHITEWAKE — VOLUME I',
        stageLabel: 'Em desenvolvimento',
        lead: 'O primeiro volume literário ambientado no universo de Asterra.',
        description:
          'Atualmente em etapa de desenvolvimento, este primeiro volume inaugura a narrativa principal de WHITEWAKE entre os mistérios da memória, da identidade e da existência.',
        coverNote: 'Capa oficial em criação — o livro será revelado integralmente junto ao anúncio de publicação.',
      },
      en: {
        seriesEyebrow: 'LITERARY WORK I',
        title: 'WHITEWAKE — VOLUME I',
        stageLabel: 'In development',
        lead: 'The opening literary volume set in the universe of Asterra.',
        description:
          'Currently in development, this first volume inaugurates the main narrative of WHITEWAKE across mysteries of memory, identity, and existence.',
        coverNote: 'Official cover in preparation — final edition details will follow through official channels.',
      },
      ru: {
        seriesEyebrow: 'ЛИТЕРАТУРНОЕ ИЗДАНИЕ I',
        title: 'WHITEWAKE — VOLUME I',
        stageLabel: 'В разработке',
        lead: 'Первый литературный том во вселенной Астерры.',
        description:
          'Том I находится в стадии разработки и открывает основную историю WHITEWAKE о памяти, идентичности и существовании.',
        coverNote: 'Официальная обложка готовится к представлению по мере готовности издания.',
      },
    },
  },
] as const;

export function getPublicVolumes(): VolumeEntry[] {
  return VOLUMES.filter((v) => v.status === 'public').sort((a, b) => a.order - b.order);
}

