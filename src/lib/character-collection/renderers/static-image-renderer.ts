import type { CharacterRendererConfig } from '../contracts/character';
import type { ExperiencePreset } from '../contracts/design-tokens';
import type {
  CharacterStageRenderer,
  RendererAssetInput,
  RendererFraming,
  RendererInitOptions,
  RendererSnapshot,
} from '../contracts/renderer';

/**
 * Anchor-calibrated 2D character stage renderer.
 * Fits `.cc-sprite-anchor-box` cleanly to the exact aspect ratio of the active
 * asset inside `.cc-stage-frame` so transparent standing sprites (2000x3600 / 5:9),
 * facial expressions (1:1), and runtime effect layers share exact coordinate space
 * across resize, zoom, pan, fullscreen, mobile, and debug calibration guides.
 */
export class StaticImageRenderer implements CharacterStageRenderer {
  public readonly type = 'STATIC_IMAGE' as const;
  public readonly isImplemented = true;

  private container: HTMLElement | null = null;
  private frameEl: HTMLElement | null = null;
  private anchorBoxEl: HTMLElement | null = null;
  private imgEl: HTMLImageElement | null = null;
  private debugOverlayEl: HTMLElement | null = null;

  private currentAsset: RendererAssetInput | null = null;
  private motionProfile: ExperiencePreset = 'balanced';
  private zoom = 1;
  private panX = 0;
  private panY = 0;
  private suspended = false;
  private loadStatus: RendererSnapshot['loadStatus'] = 'idle';
  private loadSeq = 0;
  private onStateChange?: (state: RendererSnapshot) => void;
  private onLoadError?: (assetId: string) => void;
  private onAnchorBoxResize?: () => void;

  private resizeObserver: ResizeObserver | null = null;
  private dragging = false;
  private pointerStartX = 0;
  private pointerStartY = 0;
  private panStartX = 0;
  private panStartY = 0;
  private activePointers = new Map<number, { x: number; y: number }>();
  private pinchStartDist = 0;
  private pinchStartZoom = 1;
  private decodedCache = new Map<string, Promise<boolean>>();

  public setAnchorResizeListener(fn: () => void): void {
    this.onAnchorBoxResize = fn;
  }

  public init(container: HTMLElement, options: RendererInitOptions): void {
    this.container = container;
    this.frameEl = container.querySelector<HTMLElement>('.cc-stage-frame');
    this.anchorBoxEl = container.querySelector<HTMLElement>('[data-cc-anchor-box]');
    this.debugOverlayEl = container.querySelector<HTMLElement>('[data-cc-debug-overlay]');
    this.motionProfile = options.motionProfile;
    this.onStateChange = options.onStateChange;
    this.onLoadError = options.onLoadError;

    const existingImg = container.querySelector<HTMLImageElement>('[data-cc-stage-img]');
    if (!existingImg) {
      throw new Error('Stage image element [data-cc-stage-img] not found inside container.');
    }
    this.imgEl = existingImg;
    this.bindPointerEvents(container);

    if (typeof ResizeObserver !== 'undefined' && this.frameEl) {
      this.resizeObserver = new ResizeObserver(() => {
        this.syncAnchorBoxDimensions();
        this.clampPan();
        this.applyTransform(true);
        this.onAnchorBoxResize?.();
      });
      this.resizeObserver.observe(this.frameEl);
    }

    if (
      existingImg.getAttribute('src') === options.initialAsset.src &&
      existingImg.complete &&
      existingImg.naturalWidth > 0
    ) {
      this.currentAsset = options.initialAsset;
      this.loadStatus = 'ready';
      existingImg.dataset.assetId = options.initialAsset.id;
      this.syncAssetAttributes(options.initialAsset);
      this.syncAnchorBoxDimensions();
      this.applyTransform(true);
      this.emitState();
      return;
    }
    void this.load(options.initialAsset);
  }

  public preload(src: string, srcset?: string, sizes?: string): Promise<boolean> {
    if (!src) return Promise.resolve(false);
    const key = `${src}|${srcset || ''}`;
    const cached = this.decodedCache.get(key);
    if (cached) return cached;

    const p = new Promise<boolean>((resolve) => {
      const im = new Image();
      im.decoding = 'async';
      if (srcset) im.srcset = srcset;
      if (sizes) im.sizes = sizes;
      im.src = src;

      const finish = async () => {
        try {
          if (typeof im.decode === 'function') {
            await im.decode();
          }
        } catch {
          // decode() can reject safely if browser decodes lazily
        }
        resolve(im.naturalWidth > 0);
      };

      if (im.complete && im.naturalWidth > 0) {
        void finish();
        return;
      }
      im.onload = () => void finish();
      im.onerror = () => resolve(false);
    });
    if (this.decodedCache.size >= 18) {
      const oldestKey = this.decodedCache.keys().next().value;
      if (oldestKey) this.decodedCache.delete(oldestKey);
    }
    this.decodedCache.set(key, p);
    return p;
  }

  public async load(asset: RendererAssetInput): Promise<void> {
    if (!this.imgEl) return;
    const token = ++this.loadSeq;
    const prevAsset = this.currentAsset;
    this.currentAsset = asset;
    this.loadStatus = 'loading';
    this.container?.setAttribute('data-loading', 'true');
    this.container?.removeAttribute('data-error');
    this.emitState();

    const loaded = await this.preload(asset.src, asset.srcset, asset.sizes);
    if (token !== this.loadSeq || !this.imgEl) return;

    if (!loaded) {
      this.currentAsset = prevAsset;
      this.loadStatus = 'error';
      this.container?.removeAttribute('data-loading');
      this.container?.setAttribute('data-error', 'true');
      this.onLoadError?.(asset.id);
      this.emitState();
      return;
    }

    const img = this.imgEl;
    if (this.motionProfile !== 'reduced') {
      img.classList.add('is-swapping');
    }

    if (asset.srcset) {
      img.setAttribute('srcset', asset.srcset);
    } else {
      img.removeAttribute('srcset');
    }
    if (asset.sizes) {
      img.setAttribute('sizes', asset.sizes);
    } else {
      img.removeAttribute('sizes');
    }
    img.src = asset.src;
    img.width = asset.width;
    img.height = asset.height;
    img.alt = asset.alt;
    img.style.objectPosition = asset.objectPosition || '50% 50%';
    img.dataset.assetId = asset.id;

    this.syncAssetAttributes(asset);
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.syncAnchorBoxDimensions();
    this.applyTransform(true);

    this.loadStatus = 'ready';
    this.container?.removeAttribute('data-loading');
    this.container?.removeAttribute('data-error');
    this.emitState();
    this.onAnchorBoxResize?.();

    window.setTimeout(() => {
      if (token === this.loadSeq) {
        img.classList.remove('is-swapping');
      }
    }, 180);
  }

  public async setVariant(asset: RendererAssetInput): Promise<void> {
    await this.load(asset);
  }

  public resize(_width: number, _height: number): void {
    this.syncAnchorBoxDimensions();
    this.clampPan();
    this.applyTransform(true);
    this.onAnchorBoxResize?.();
  }

  public syncAnchorBoxDimensions(): void {
    if (!this.frameEl || !this.anchorBoxEl || !this.currentAsset) return;
    const rect = this.frameEl.getBoundingClientRect();
    const cs = window.getComputedStyle(this.frameEl);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const availW = Math.max(80, rect.width - padX);
    const availH = Math.max(80, rect.height - padY);
    const ar = Math.max(0.25, this.currentAsset.width / Math.max(1, this.currentAsset.height));

    let boxW: number;
    let boxH: number;
    if (availW / availH > ar) {
      boxH = availH;
      boxW = availH * ar;
    } else {
      boxW = availW;
      boxH = availW / ar;
    }
    this.anchorBoxEl.style.width = `${boxW.toFixed(2)}px`;
    this.anchorBoxEl.style.height = `${boxH.toFixed(2)}px`;
    this.anchorBoxEl.style.setProperty('--cc-box-ar', `${this.currentAsset.width} / ${this.currentAsset.height}`);
  }

  public setFraming(framing: Partial<RendererFraming>): void {
    const nextZoom =
      typeof framing.zoom === 'number' ? Math.min(3.0, Math.max(1.0, framing.zoom)) : this.zoom;
    this.zoom = Number(nextZoom.toFixed(2));

    if (
      typeof framing.focusXPercent === 'number' &&
      typeof framing.focusYPercent === 'number' &&
      this.anchorBoxEl
    ) {
      const rect = this.anchorBoxEl.getBoundingClientRect();
      const baseW = rect.width / Math.max(1, this.zoom);
      const baseH = rect.height / Math.max(1, this.zoom);
      const offsetX = (50 - framing.focusXPercent) * 0.01 * baseW * (this.zoom - 1) * 0.85;
      const offsetY = (50 - framing.focusYPercent) * 0.01 * baseH * (this.zoom - 1) * 0.85;
      this.panX = offsetX;
      this.panY = offsetY;
    } else {
      if (typeof framing.panX === 'number') this.panX = framing.panX;
      if (typeof framing.panY === 'number') this.panY = framing.panY;
    }

    this.clampPan();
    this.applyTransform(Boolean(framing.immediate));
    this.emitState();
  }

  public resetFraming(): void {
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.applyTransform(false);
    this.emitState();
  }

  public setMotionProfile(profile: ExperiencePreset): void {
    this.motionProfile = profile;
  }

  public suspend(): void {
    this.suspended = true;
    this.emitState();
  }

  public resume(): void {
    this.suspended = false;
    this.emitState();
  }

  public retryCurrent(): void {
    if (this.currentAsset) {
      void this.load(this.currentAsset);
    }
  }

  public getSnapshot(): RendererSnapshot {
    return {
      type: this.type,
      isImplemented: this.isImplemented,
      currentAssetId: this.currentAsset?.id ?? '',
      zoom: this.zoom,
      panX: Math.round(this.panX),
      panY: Math.round(this.panY),
      suspended: this.suspended,
      loadStatus: this.loadStatus,
    };
  }

  public destroy(): void {
    this.loadSeq++;
    this.resizeObserver?.disconnect();
    this.unbindPointerEvents();
    this.container = null;
    this.frameEl = null;
    this.anchorBoxEl = null;
    this.imgEl = null;
    this.debugOverlayEl = null;
  }

  private syncAssetAttributes(asset: RendererAssetInput): void {
    const mode = asset.displayMode ?? 'illustration';
    this.container?.setAttribute('data-stage-mode', mode);
    if (this.anchorBoxEl) {
      this.anchorBoxEl.dataset.stageMode = mode;
    }
    this.updateDebugAnchors(asset);
  }

  private updateDebugAnchors(asset: RendererAssetInput): void {
    if (!this.debugOverlayEl) return;
    const anchors = asset.anchors;
    const handDot = this.debugOverlayEl.querySelector<HTMLElement>('[data-cc-debug-hand]');
    const faceRing = this.debugOverlayEl.querySelector<HTMLElement>('[data-cc-debug-face]');
    const groundBar = this.debugOverlayEl.querySelector<HTMLElement>('[data-cc-debug-ground]');

    if (handDot) {
      if (anchors?.handOrigin) {
        handDot.hidden = false;
        handDot.style.left = `${(anchors.handOrigin.x * 100).toFixed(2)}%`;
        handDot.style.top = `${(anchors.handOrigin.y * 100).toFixed(2)}%`;
      } else {
        handDot.hidden = true;
      }
    }
    if (faceRing) {
      const f = anchors?.faceProtectionArea;
      if (f) {
        faceRing.hidden = false;
        faceRing.style.left = `${(f.x * 100).toFixed(2)}%`;
        faceRing.style.top = `${(f.y * 100).toFixed(2)}%`;
        faceRing.style.width = `${(f.rx * 200).toFixed(2)}%`;
        faceRing.style.height = `${(f.ry * 200).toFixed(2)}%`;
      } else if (anchors?.headCenter) {
        faceRing.hidden = false;
        faceRing.style.left = `${(anchors.headCenter.x * 100).toFixed(2)}%`;
        faceRing.style.top = `${(anchors.headCenter.y * 100).toFixed(2)}%`;
        faceRing.style.width = '32%';
        faceRing.style.height = '24%';
      } else {
        faceRing.hidden = true;
      }
    }
    if (groundBar) {
      if (anchors?.groundLine) {
        groundBar.hidden = false;
        groundBar.style.top = `${(anchors.groundLine.y * 100).toFixed(2)}%`;
      } else {
        groundBar.hidden = true;
      }
    }
  }

  private clampPan(): void {
    if (this.zoom <= 1.01) {
      this.panX = 0;
      this.panY = 0;
      return;
    }
    const rect = this.container?.getBoundingClientRect();
    const maxW = ((rect?.width || 900) * (this.zoom - 1)) / 2;
    const maxH = ((rect?.height || 720) * (this.zoom - 1)) / 2;
    this.panX = Math.max(-maxW, Math.min(maxW, this.panX));
    this.panY = Math.max(-maxH, Math.min(maxH, this.panY));
  }

  private applyTransform(immediate: boolean): void {
    const target = this.anchorBoxEl || this.imgEl;
    if (!target || !this.container) return;
    target.style.transitionDuration =
      immediate || this.motionProfile === 'reduced' ? '0ms' : '260ms';
    target.style.transform = `translate3d(${this.panX.toFixed(1)}px, ${this.panY.toFixed(1)}px, 0) scale(${this.zoom})`;
    this.container.dataset.zoomed = this.zoom > 1.02 ? 'true' : 'false';
  }

  private emitState(): void {
    this.onStateChange?.(this.getSnapshot());
  }

  private onPointerDown = (e: PointerEvent) => {
    if (!this.container) return;
    if ((e.target as HTMLElement)?.closest('button, a, input, select')) return;

    this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.activePointers.size === 2) {
      const pts = Array.from(this.activePointers.values());
      this.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      this.pinchStartZoom = this.zoom;
      this.dragging = false;
      return;
    }

    if (this.zoom <= 1.02) return;
    this.dragging = true;
    this.pointerStartX = e.clientX;
    this.pointerStartY = e.clientY;
    this.panStartX = this.panX;
    this.panStartY = this.panY;
    this.container.setPointerCapture?.(e.pointerId);
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.activePointers.has(e.pointerId)) {
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (this.activePointers.size === 2 && this.pinchStartDist > 0) {
      const pts = Array.from(this.activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const ratio = dist / this.pinchStartDist;
      this.setFraming({ zoom: this.pinchStartZoom * ratio, immediate: true });
      return;
    }

    if (!this.dragging) return;
    const dx = e.clientX - this.pointerStartX;
    const dy = e.clientY - this.pointerStartY;
    this.setFraming({
      panX: this.panStartX + dx,
      panY: this.panStartY + dy,
      immediate: true,
    });
  };

  private onPointerUp = (e: PointerEvent) => {
    this.activePointers.delete(e.pointerId);
    if (this.activePointers.size < 2) {
      this.pinchStartDist = 0;
    }
    this.dragging = false;
  };

  private onWheel = (e: WheelEvent) => {
    if (!this.container) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.16 : -0.16;
    this.setFraming({ zoom: this.zoom + delta });
  };

  private onDblClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement)?.closest('button, a')) return;
    if (this.zoom > 1.05) {
      this.resetFraming();
    } else {
      this.setFraming({ zoom: 1.75 });
    }
  };

  private bindPointerEvents(el: HTMLElement): void {
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('pointercancel', this.onPointerUp);
    el.addEventListener('wheel', this.onWheel, { passive: false });
    el.addEventListener('dblclick', this.onDblClick);
  }

  private unbindPointerEvents(): void {
    const el = this.container;
    if (!el) return;
    el.removeEventListener('pointerdown', this.onPointerDown);
    el.removeEventListener('pointermove', this.onPointerMove);
    el.removeEventListener('pointerup', this.onPointerUp);
    el.removeEventListener('pointercancel', this.onPointerUp);
    el.removeEventListener('wheel', this.onWheel);
    el.removeEventListener('dblclick', this.onDblClick);
  }
}

export function describeRendererAvailability(config: CharacterRendererConfig) {
  return {
    activeRenderer: 'STATIC_IMAGE' as const,
    requestedMode: config.defaultMode,
    layered2DStatus: config.layered2DReady ? ('available' as const) : ('contract-only' as const),
    live2DStatus: config.live2DReady ? ('available' as const) : ('contract-only' as const),
  };
}

export function createStageRenderer(_config: CharacterRendererConfig): CharacterStageRenderer {
  return new StaticImageRenderer();
}
