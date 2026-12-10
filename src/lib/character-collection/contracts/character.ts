export const COLLECTION_SCHEMA_VERSION = '1.0.0' as const;

export type Locale = 'pt-BR' | 'en' | 'ru';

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

export type CharacterCategoryId =
  | 'identity'
  | 'appearance'
  | 'wardrobe'
  | 'expressions'
  | 'manifestation'
  | 'archive'
  | 'voice'
  | 'connections';

export type ArchiveFilterCategory =
  | 'all'
  | 'key-art'
  | 'portraits'
  | 'sheets'
  | 'manifestation'
  | 'scenes';

export interface CharacterFact {
  id: CharacterFactId;
  label: string;
  value: string;
}

export type VisualDisplayMode = 'transparent-sprite' | 'expression-portrait' | 'illustration';

export interface SpriteAnchorSpec {
  canvasAspectRatio: string;
  bbox: readonly [number, number, number, number];
  headCenter: { x: number; y: number };
  eyeLine: { y: number };
  bodyCenter: { x: number; y: number };
  groundLine: { y: number };
  handOrigin?: { x: number; y: number };
  faceProtectionArea?: { x: number; y: number; rx: number; ry: number };
  foregroundSafeArea?: { xMin: number; xMax: number; yMin: number; yMax: number };
}

export interface CharacterVisualAsset {
  id: string;
  src: string;
  thumbSrc: string;
  srcset?: string;
  width: number;
  height: number;
  aspectRatio: string;
  hasAlpha: boolean;
  displayMode?: VisualDisplayMode;
  anchors?: SpriteAnchorSpec;
  objectPosition: string;
  archiveCategory: Exclude<ArchiveFilterCategory, 'all'>;
  editorialStatus: CharacterEditorialStatus;
  localized: Record<
    Locale,
    {
      tag: string;
      title: string;
      caption: string;
      alt: string;
    }
  >;
}

export interface AppearanceFocusPoint {
  id: string;
  assetId: string;
  focusXPercent: number;
  focusYPercent: number;
  recommendedZoom: number;
  maxSafeZoom: number;
  resolutionWarning?: boolean;
  localized: Record<
    Locale,
    {
      title: string;
      subtitle: string;
      detail: string;
      zoomNote: string;
    }
  >;
}

export interface CharacterWardrobePose {
  id: string;
  assetId: string;
  framingKind: 'portrait' | 'full-body' | 'reference-sheet' | 'scene';
  localized: Record<Locale, { label: string }>;
}

export interface CharacterWardrobeItem {
  id: string;
  category: 'ceremonial' | 'streetwear' | 'technical' | 'manifestation' | 'other';
  editorialStatus: CharacterEditorialStatus;
  presentationKind?: 'interactive-sprite' | 'official-illustration';
  primaryAssetId: string;
  referenceArtworkId?: string;
  paletteSwatches?: readonly string[];
  isDefault?: boolean;
  addedDate?: string;
  poses: readonly CharacterWardrobePose[];
  localized: Record<
    Locale,
    {
      name: string;
      description: string;
      paletteNote: string;
    }
  >;
}

export interface CharacterExpressionItem {
  id: string;
  editorialStatus: CharacterEditorialStatus;
  assetId: string;
  localized: Record<
    Locale,
    {
      name: string;
      description: string;
    }
  >;
}

export interface CharacterVoiceLine {
  id: string;
  locale: Locale;
  category: 'greeting' | 'battle-free' | 'monologue' | 'system';
  editorialStatus: CharacterEditorialStatus;
  title: string;
  transcript: string;
  audioSrc: string;
  durationSec: number;
  credits?: string;
}

export interface CharacterNarrativeLink {
  id: string;
  type: 'volume' | 'portal-profile' | 'archive' | 'encyclopedia' | 'essay';
  url: string;
  isExternal: boolean;
  coverSrc?: string;
  editorialStatus: CharacterEditorialStatus;
  localized: Record<
    Locale,
    {
      eyebrow: string;
      title: string;
      summary: string;
      ctaLabel: string;
      meta?: string;
    }
  >;
}

export interface CharacterPresentationTheme {
  id: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  mistColor: string;
  mistGlowColor: string;
  particleCountDesktop: number;
  particleCountMobile: number;
  orbitalRingOpacity: number;
  ambientDirection: string;
}

export interface CharacterRendererConfig {
  defaultMode: 'STATIC_IMAGE' | 'LAYERED_2D' | 'LIVE2D_MODEL';
  preferredPortraitAssetId: string;
  preferredSpriteAssetId?: string;
  preferredFullBodyAssetId?: string;
  preferredHeroAssetId: string;
  layered2DReady: boolean;
  live2DReady: boolean;
  notes?: string;
}

export interface CharacterManifestationEffects {
  handSmokeSrc: string;
  rearSmokeSrc: string;
  foregroundSmokeSrc: string;
  wispSrcs: readonly string[];
  handSmokeWidthRatio: number;
  rearScale: number;
  foreScale: number;
}

export interface CharacterCollectionEntry {
  schemaVersion: string;
  id: string;
  slug: string;
  publicationStatus: CharacterEditorialStatus;
  identity: {
    codeName: string;
    canonicalName: string;
    species: string;
    universe: string;
    portalProfileUrl: Record<Locale, string>;
  };
  localizedContent: Record<
    Locale,
    {
      name: string;
      roleTitle: string;
      speciesLabel: string;
      universeLabel: string;
      summary: string;
      heroQuote: string;
      manifestationTitle: string;
      manifestationSummary: string;
      manifestationDisclaimer: string;
      facts: readonly CharacterFact[];
      visualTags: readonly string[];
    }
  >;
  appearance: {
    palette: readonly { hex: string; role: Record<Locale, string> }[];
    focusPoints: readonly AppearanceFocusPoint[];
  };
  visualAssets: readonly CharacterVisualAsset[];
  wardrobe: readonly CharacterWardrobeItem[];
  expressions: readonly CharacterExpressionItem[];
  manifestations: {
    primaryAssetId: string;
    relatedAssetIds: readonly string[];
    ambientPreset: 'white-smoke' | 'neutral';
    effectLayers?: CharacterManifestationEffects;
  };
  voiceArchive: readonly CharacterVoiceLine[];
  narrativeLinks: readonly CharacterNarrativeLink[];
  presentationTheme: CharacterPresentationTheme;
  rendererConfiguration: CharacterRendererConfig;
}

const REQUIRED_FACT_IDS: readonly CharacterFactId[] = [
  'name',
  'age',
  'height',
  'weight',
  'species',
  'universe',
  'hair',
  'eyes',
  'racialTraits',
  'manifestation',
];

const RPG_FORBIDDEN_PATTERN = /\b(atk|def|hp|dps|ssr|sr|tier\s*list|combat\s*power|level\s*\d+)\b/i;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateCharacterEntry(entry: CharacterCollectionEntry): ValidationResult {
  const errors: string[] = [];

  if (!entry.id || !/^[a-z0-9-]+$/.test(entry.id)) {
    errors.push(`Invalid character id: ${entry.id}`);
  }
  if (entry.schemaVersion !== COLLECTION_SCHEMA_VERSION) {
    errors.push(`Unsupported schemaVersion ${entry.schemaVersion} for ${entry.id}`);
  }

  for (const locale of ['pt-BR', 'en', 'ru'] as const) {
    const lc = entry.localizedContent[locale];
    if (!lc) {
      errors.push(`Missing localizedContent[${locale}] for ${entry.id}`);
      continue;
    }
    const factIds = new Set(lc.facts.map((f) => f.id));
    for (const reqId of REQUIRED_FACT_IDS) {
      if (!factIds.has(reqId)) {
        errors.push(`Missing semantic fact "${reqId}" in ${entry.id}.${locale}`);
      }
    }
    for (const f of lc.facts) {
      if (RPG_FORBIDDEN_PATTERN.test(f.label) || RPG_FORBIDDEN_PATTERN.test(f.value)) {
        errors.push(`Forbidden RPG terminology in fact ${f.id} of ${entry.id}`);
      }
    }
  }

  const assetIds = new Set(entry.visualAssets.map((a) => a.id));
  if (!assetIds.has(entry.rendererConfiguration.preferredPortraitAssetId)) {
    errors.push(`Missing preferredPortraitAssetId in ${entry.id}`);
  }
  for (const w of entry.wardrobe) {
    if (!assetIds.has(w.primaryAssetId)) {
      errors.push(`Wardrobe ${w.id} references missing asset ${w.primaryAssetId}`);
    }
    for (const pose of w.poses) {
      if (!assetIds.has(pose.assetId)) {
        errors.push(`Wardrobe pose ${pose.id} references missing asset ${pose.assetId}`);
      }
    }
  }
  for (const fp of entry.appearance.focusPoints) {
    if (!assetIds.has(fp.assetId)) {
      errors.push(`Focus point ${fp.id} references missing asset ${fp.assetId}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function filterPublishedCollectionCharacters(
  entries: readonly CharacterCollectionEntry[]
): CharacterCollectionEntry[] {
  return entries.filter((c) => c.publicationStatus === 'published');
}

export function getAvailableCategories(entry: CharacterCollectionEntry): CharacterCategoryId[] {
  const cats: CharacterCategoryId[] = ['identity', 'appearance', 'wardrobe'];
  const hasExpressions = entry.expressions.some((e) => e.editorialStatus === 'published');
  if (hasExpressions) {
    cats.push('expressions');
  }
  cats.push('manifestation', 'archive');
  const hasVoice = entry.voiceArchive.some((v) => v.editorialStatus === 'published');
  if (hasVoice) {
    cats.push('voice');
  }
  cats.push('connections');
  return cats;
}

export function getCharacterFactMap(
  entry: CharacterCollectionEntry,
  locale: Locale
): Map<CharacterFactId, CharacterFact> {
  const facts = entry.localizedContent[locale]?.facts ?? entry.localizedContent['pt-BR'].facts;
  return new Map(facts.map((f) => [f.id, f] as const));
}

