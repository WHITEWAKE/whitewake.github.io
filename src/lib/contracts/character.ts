import type { Locale } from '../localization';

export const CHARACTER_SCHEMA_VERSION = '1.0.0' as const;

export type CharacterFactId =
  | 'name'
  | 'age'
  | 'height'
  | 'weight'
  | 'species'
  | 'universe'
  | 'hair'
  | 'eyes'
  | 'racialTraits'
  | 'manifestation';

export type CharacterEditorialStatus = 'published' | 'draft' | 'withheld';

export interface CharacterFact {
  id: CharacterFactId;
  label: string;
  value: string;
}

export interface CharacterMediaAsset {
  id: string;
  src: string;
  srcset?: string;
  width: number;
  height: number;
  aspectRatio: string;
  objectPosition?: string;
  alt: Record<Locale, string>;
}

export interface CharacterVisualCollectionRefs {
  heroArtworkId?: string;
  showcaseArtworkIds: readonly string[];
  referenceSheetIds: readonly string[];
  signatureArtworkId?: string;
  studyArtworkIds: readonly string[];
}

export interface CharacterAppearanceProfile {
  palette: readonly string[];
  distinguishingTraits: Record<Locale, readonly string[]>;
}

export interface CharacterWardrobeSlot {
  id: string;
  status: CharacterEditorialStatus;
  asset: CharacterMediaAsset;
  labels: Record<Locale, { title: string; notes: string }>;
}

export interface CharacterExpressionSlot {
  id: string;
  status: CharacterEditorialStatus;
  asset: CharacterMediaAsset;
  labels: Record<Locale, string>;
}

export interface CharacterNarrativeLink {
  type: 'archive-book' | 'release-group' | 'external-dossier';
  targetId: string;
  url?: string;
}

export interface CharacterSeoMeta {
  entityId: string;
  sameAs: readonly string[];
  schemaDescription: Record<Locale, string>;
}

export interface CharacterEditorialPermissions {
  allowInShowcase: boolean;
  allowInStructuredData: boolean;
  allowExternalSync: boolean;
}

export interface CharacterLocaleData {
  name: string;
  roleTitle: string;
  speciesLabel: string;
  universeLabel: string;
  summary: string;
  manifestationNote: string;
  portraitAlt: string;
  heroImageAlt?: string;
  facts: readonly CharacterFact[];
  visualTags: readonly string[];
}

export interface CharacterEntry {
  schemaVersion: string;
  id: string;
  slug: string;
  status: CharacterEditorialStatus;
  permissions: CharacterEditorialPermissions;
  portraitSrc: string;
  portraitSrcSet: string;
  portraitWidth: number;
  portraitHeight: number;
  keyArtSrc: string;
  keyArtWidth: number;
  keyArtHeight: number;
  compactFactIds: readonly CharacterFactId[];
  visuals: CharacterVisualCollectionRefs;
  profileRoutes: Record<Locale, string>;
  dossierUrl: string;
  seo: CharacterSeoMeta;
  locales: Record<Locale, CharacterLocaleData>;
  appearance?: CharacterAppearanceProfile;
  wardrobe?: readonly CharacterWardrobeSlot[];
  expressions?: readonly CharacterExpressionSlot[];
  narrativeLinks?: readonly CharacterNarrativeLink[];
}

