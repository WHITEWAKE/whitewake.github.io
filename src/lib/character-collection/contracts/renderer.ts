import type { SpriteAnchorSpec, VisualDisplayMode } from './character';
import type { ExperiencePreset } from './design-tokens';

export type RendererType = 'STATIC_IMAGE' | 'LAYERED_2D' | 'LIVE2D_MODEL';

export interface RendererAssetInput {
  id: string;
  src: string;
  srcset?: string;
  sizes?: string;
  width: number;
  height: number;
  alt: string;
  objectPosition?: string;
  displayMode?: VisualDisplayMode;
  anchors?: SpriteAnchorSpec;
  crossfade?: boolean;
  label?: string;
}

export interface AmbientCompositorContract {
  readonly isActive: boolean;
  readonly intensity: 'dormant' | 'active' | 'intensified';
  readonly paused: boolean;
}

export interface RendererFraming {
  zoom: number;
  panX: number;
  panY: number;
  focusXPercent?: number;
  focusYPercent?: number;
  immediate?: boolean;
}

export interface RendererInitOptions {
  initialAsset: RendererAssetInput;
  motionProfile: ExperiencePreset;
  onStateChange?: (state: RendererSnapshot) => void;
  onLoadError?: (assetId: string) => void;
}

export interface RendererSnapshot {
  type: RendererType;
  isImplemented: boolean;
  currentAssetId: string;
  zoom: number;
  panX: number;
  panY: number;
  suspended: boolean;
  loadStatus: 'idle' | 'loading' | 'ready' | 'error';
}

export interface Layered2DLayerSpec {
  id: string;
  name: string;
  blendMode: 'normal' | 'screen' | 'multiply';
  depthOffset: number;
  pivotX: number;
  pivotY: number;
}

export interface Layered2DConfig {
  type: 'LAYERED_2D';
  implemented: false;
  psdRequired: true;
  layers: readonly Layered2DLayerSpec[];
}

export interface Live2DModelConfig {
  type: 'LIVE2D_MODEL';
  implemented: false;
  modelJsonPath?: string;
  cubismVersion?: '4.0' | '5.0';
  licenseNotice: string;
  expressions: readonly string[];
  motions: readonly string[];
}

/**
 * Decoupled stage renderer contract (CC-16).
 * Active implementation in V1.0-rc.1: StaticImageRenderer (`STATIC_IMAGE`).
 * `LAYERED_2D` and `LIVE2D_MODEL` remain typed architectural contracts awaiting
 * layered PSD / rigged Cubism runtime assets.
 */
export interface CharacterStageRenderer {
  readonly type: RendererType;
  readonly isImplemented: boolean;
  init(container: HTMLElement, options: RendererInitOptions): void;
  load(asset: RendererAssetInput): Promise<void>;
  resize(width: number, height: number): void;
  setFraming(framing: Partial<RendererFraming>): void;
  resetFraming(): void;
  setVariant(asset: RendererAssetInput): Promise<void>;
  setMotionProfile(profile: ExperiencePreset): void;
  suspend(): void;
  resume(): void;
  destroy(): void;
  getSnapshot(): RendererSnapshot;
}

