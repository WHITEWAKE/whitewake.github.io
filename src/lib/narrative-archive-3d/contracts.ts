import type { Locale } from '../localization';

export type ArchiveEditorialStatus = 'draft' | 'published' | 'archived';

export type Archive3DAssetAvailability = 'not-configured' | 'pending-author-asset' | 'ready';

export interface Archive3DVector3 {
  x: number;
  y: number;
  z: number;
}

export interface Archive3DCameraPreset {
  libraryPosition: Archive3DVector3;
  libraryTarget: Archive3DVector3;
  readingPosition: Archive3DVector3;
  readingTarget: Archive3DVector3;
  fovDeg: number;
  nearClip: number;
  farClip: number;
}

export interface Archive3DLightingPreset {
  atmosphere: 'obsidian-institutional';
  ambientColorHex: string;
  ambientIntensity: number;
  keyLightColorHex: string;
  keyLightIntensity: number;
  keyLightPosition: Archive3DVector3;
  rimLightColorHex: string;
  rimLightIntensity: number;
  rimLightPosition: Archive3DVector3;
}

export type Archive3DAnimationSlot =
  | 'idleClosed'
  | 'select'
  | 'open'
  | 'idleOpen'
  | 'turnPageForward'
  | 'turnPageBackward'
  | 'close'
  | 'return';

/**
 * Author-configurable map between logical portal interaction slots and actual
 * clip/Action names exported inside the official Blender GLB file.
 */
export type Archive3DAnimationMap = Partial<Record<Archive3DAnimationSlot, string>>;

export interface Archive3DInteractionConfig {
  supportsPointerDrag: boolean;
  supportsKeyboardTurn: boolean;
  allowSkipAnimation: boolean;
  transitionTimeoutMs: number;
}

export interface Archive3DFallbackConfig {
  mode: '2d-html';
  preserveFullTextInDom: true;
  autoFallbackOnMissingClip: boolean;
  autoFallbackOnContextLoss: true;
}

/**
 * Optional 3D asset integration contract attached per book entry.
 * Absence of `modelPath` or `availability !== 'ready'` guarantees seamless
 * fallback to the semantic 2D HTML edition with zero runtime errors.
 */
export interface Archive3DAssetConfig {
  availability: Archive3DAssetAvailability;
  modelPath: string | null;
  scale?: Archive3DVector3;
  orientationEulerRad?: Archive3DVector3;
  initialPosition?: Archive3DVector3;
  camera?: Archive3DCameraPreset;
  lighting?: Archive3DLightingPreset;
  animations?: Archive3DAnimationMap;
  interaction?: Archive3DInteractionConfig;
  fallback2D: Archive3DFallbackConfig;
}

export interface ArchiveBookChapter {
  id: string;
  code: string;
  localized: Record<
    Locale,
    {
      title: string;
      summary: string;
      paragraphs: string[];
      canonicalRef: string;
    }
  >;
}

export interface ArchiveBookRecord {
  id: string;
  characterId: string;
  romanIndex: string;
  editorialStatus: ArchiveEditorialStatus;
  availableLocales: readonly Locale[];
  cover2D?: {
    src: string;
    width: number;
    height: number;
    srcSet?: string;
  };
  localized: Record<
    Locale,
    {
      title: string;
      subtitle: string;
      description: string;
      speciesAndWorld: string;
    }
  >;
  relatedNarrativeIds: readonly string[];
  chapters: readonly ArchiveBookChapter[];
  threeD?: Archive3DAssetConfig;
}

/**
 * Future on-demand adapter contract (FASE 04+ / FASE 06) implemented strictly
 * via dynamic `import()` when official Blender GLB models are supplied.
 */
export interface Archive3DRendererAdapter {
  mount(container: HTMLElement, book: ArchiveBookRecord, locale: Locale): Promise<void>;
  loadBook(book: ArchiveBookRecord): Promise<void>;
  goToChapter(index: number, direction: 'forward' | 'backward'): Promise<void>;
  exitTo2D(): Promise<void>;
  dispose(): void;
}

