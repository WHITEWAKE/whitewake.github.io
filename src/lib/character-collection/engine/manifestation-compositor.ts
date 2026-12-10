import type { CharacterManifestationEffects, SpriteAnchorSpec } from '../contracts/character';
import type { ExperiencePreset } from '../contracts/design-tokens';
import type { AmbientCompositorContract } from '../contracts/renderer';

export type ManifestationIntensity = 'dormant' | 'active' | 'intensified';

interface WispParticle {
  img: HTMLImageElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fanVx: number;
  phase1: number;
  phase2: number;
  freq1: number;
  freq2: number;
  swayAmp: number;
  size: number;
  scaleStart: number;
  scaleEnd: number;
  flipX: 1 | -1;
  rot: number;
  vrot: number;
  age: number;
  life: number;
  maxAlpha: number;
}

export interface ManifestationMetrics extends AmbientCompositorContract {
  activeLoop: boolean;
  particleCount: number;
  handOrigin: { x: number; y: number };
  framesRendered: number;
}

const DEFAULT_HAND_ORIGIN = { x: 0.1827, y: 0.2223 };
const DEFAULT_FACE_AREA = { x: 0.5, y: 0.167, rx: 0.18, ry: 0.14 };

/**
 * Data-driven multi-layer atmospheric compositor anchored inside the stage's
 * `.cc-sprite-anchor-box`, synchronizing Z-20 rear mist, Z-40 palm emission,
 * Z-50 face-protected foreground veils, and Z-60 Canvas 2D textured particles
 * under pan, zoom, resize, fullscreen, cinematic mode, and mobile viewports.
 */
export class ManifestationCompositor implements AmbientCompositorContract {
  public isActive = false;
  public intensity: ManifestationIntensity = 'active';
  public paused = false;

  private hostEl: HTMLElement;
  private rearEl: HTMLImageElement;
  private handWrapEl: HTMLElement;
  private handEl: HTMLImageElement;
  private foreEl: HTMLImageElement;
  private wispCanvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;

  private preset: ExperiencePreset = 'balanced';
  private particlesEnabled = true;
  private handOrigin = { ...DEFAULT_HAND_ORIGIN };
  private faceArea = { ...DEFAULT_FACE_AREA };
  private pendingEffects: CharacterManifestationEffects | undefined;
  private loadedConfigKey = '';

  private wispImgs: HTMLImageElement[] = [];
  private particles: WispParticle[] = [];
  private rafId: number | null = null;
  private lastTick = 0;
  private framesRendered = 0;
  private suspendedByVisibility = false;
  private destroyed = false;

  private cssW = 540;
  private cssH = 820;
  private dpr = 1;

  private onVisibilityChange = () => {
    this.suspendedByVisibility = typeof document !== 'undefined' && document.hidden;
    this.syncLoop();
  };

  constructor(anchorBoxEl: HTMLElement) {
    this.hostEl = anchorBoxEl;

    this.rearEl = document.createElement('img');
    this.rearEl.className = 'cc-mfx-layer cc-mfx-rear';
    this.rearEl.alt = '';
    this.rearEl.decoding = 'async';
    this.rearEl.setAttribute('aria-hidden', 'true');
    this.rearEl.dataset.ccMfxLayer = 'z20';

    this.handWrapEl = document.createElement('div');
    this.handWrapEl.className = 'cc-mfx-hand-wrap';
    this.handWrapEl.setAttribute('aria-hidden', 'true');
    this.handWrapEl.dataset.ccMfxLayer = 'z40';

    this.handEl = document.createElement('img');
    this.handEl.className = 'cc-mfx-hand';
    this.handEl.alt = '';
    this.handEl.decoding = 'async';
    this.handWrapEl.appendChild(this.handEl);

    this.foreEl = document.createElement('img');
    this.foreEl.className = 'cc-mfx-layer cc-mfx-fore';
    this.foreEl.alt = '';
    this.foreEl.decoding = 'async';
    this.foreEl.setAttribute('aria-hidden', 'true');
    this.foreEl.dataset.ccMfxLayer = 'z50';

    this.wispCanvas = document.createElement('canvas');
    this.wispCanvas.className = 'cc-mfx-layer cc-mfx-wisps';
    this.wispCanvas.setAttribute('aria-hidden', 'true');
    this.wispCanvas.dataset.ccMfxLayer = 'z60';
    this.ctx = this.wispCanvas.getContext('2d', { alpha: true });

    // Mount Z-20 behind sprite DOM slot, Z-40..Z-60 above sprite DOM slot
    this.hostEl.prepend(this.rearEl);
    this.hostEl.append(this.handWrapEl, this.foreEl, this.wispCanvas);

    if (typeof document !== 'undefined') {
      this.suspendedByVisibility = document.hidden;
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    }
    this.syncAttributes();
  }

  public configure(effects: CharacterManifestationEffects | undefined, anchors?: SpriteAnchorSpec): void {
    if (anchors?.handOrigin) {
      this.handOrigin = { ...anchors.handOrigin };
    } else {
      this.handOrigin = { ...DEFAULT_HAND_ORIGIN };
    }
    if (anchors?.faceProtectionArea) {
      this.faceArea = { ...anchors.faceProtectionArea };
    } else {
      this.faceArea = { ...DEFAULT_FACE_AREA };
    }

    this.handWrapEl.style.left = `${(this.handOrigin.x * 100).toFixed(2)}%`;
    this.handWrapEl.style.top = `${(this.handOrigin.y * 100).toFixed(2)}%`;

    if (!effects) {
      this.pendingEffects = undefined;
      this.loadedConfigKey = '';
      this.wispImgs = [];
      return;
    }

    this.pendingEffects = effects;
    this.handWrapEl.style.width = `${Math.round((effects.handSmokeWidthRatio || 0.28) * 100)}%`;
  }

  public preloadAssets(effects?: CharacterManifestationEffects): void {
    const target = effects ?? this.pendingEffects;
    if (!target) return;
    const configKey = `${target.handSmokeSrc}|${target.rearSmokeSrc}|${target.foregroundSmokeSrc}|${target.wispSrcs.join(',')}`;
    if (configKey === this.loadedConfigKey) return;
    this.loadedConfigKey = configKey;

    this.rearEl.src = target.rearSmokeSrc;
    this.handEl.src = target.handSmokeSrc;
    this.foreEl.src = target.foregroundSmokeSrc;
    this.wispImgs = target.wispSrcs.map((src) => {
      const im = new Image();
      im.decoding = 'async';
      im.src = src;
      return im;
    });
  }

  public activate(intensity: ManifestationIntensity = this.intensity): void {
    this.preloadAssets();
    this.isActive = true;
    this.intensity = intensity;
    this.resizeCanvas();
    this.syncAttributes();
    this.syncLoop();
  }

  public deactivate(): void {
    this.isActive = false;
    this.particles = [];
    this.stopLoop();
    this.ctx?.clearRect(0, 0, this.cssW, this.cssH);
    this.syncAttributes();
  }

  public setIntensity(intensity: ManifestationIntensity): void {
    this.intensity = intensity;
    if (intensity === 'dormant') {
      this.particles = [];
      this.ctx?.clearRect(0, 0, this.cssW, this.cssH);
    }
    this.syncAttributes();
    this.syncLoop();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.syncAttributes();
    this.syncLoop();
  }

  public setMotionSettings(preset: ExperiencePreset, particlesEnabled: boolean): void {
    this.preset = preset;
    this.particlesEnabled = particlesEnabled;
    if (preset === 'reduced' || !particlesEnabled) {
      this.particles = [];
      this.ctx?.clearRect(0, 0, this.cssW, this.cssH);
    }
    this.syncAttributes();
    this.syncLoop();
  }

  public resizeCanvas(): void {
    const rect = this.wispCanvas.getBoundingClientRect();
    if (rect.width > 20 && rect.height > 20) {
      this.cssW = Math.round(rect.width);
      this.cssH = Math.round(rect.height);
    }
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const pxW = Math.max(120, Math.round(this.cssW * this.dpr));
    const pxH = Math.max(160, Math.round(this.cssH * this.dpr));
    if (this.wispCanvas.width !== pxW || this.wispCanvas.height !== pxH) {
      this.wispCanvas.width = pxW;
      this.wispCanvas.height = pxH;
    }
    this.ctx?.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  public getMetrics(): ManifestationMetrics {
    return {
      isActive: this.isActive,
      intensity: this.intensity,
      paused: this.paused,
      activeLoop: this.rafId !== null,
      particleCount: this.particles.length,
      handOrigin: { ...this.handOrigin },
      framesRendered: this.framesRendered,
    };
  }

  public destroy(): void {
    this.destroyed = true;
    this.deactivate();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
    this.rearEl.remove();
    this.handWrapEl.remove();
    this.foreEl.remove();
    this.wispCanvas.remove();
  }

  private syncAttributes(): void {
    this.hostEl.dataset.ccManifestation = this.isActive ? 'active' : 'off';
    this.hostEl.dataset.ccManifestationIntensity = this.intensity;
    this.hostEl.dataset.ccManifestationPaused = String(this.paused);
  }

  private shouldRunLoop(): boolean {
    if (this.destroyed || !this.isActive || this.paused || this.suspendedByVisibility) return false;
    if (this.intensity === 'dormant') return false;
    if (this.preset === 'reduced' || !this.particlesEnabled) return false;
    return Boolean(this.ctx);
  }

  private syncLoop(): void {
    if (this.shouldRunLoop()) {
      if (this.rafId === null) {
        this.lastTick = performance.now();
        this.rafId = window.requestAnimationFrame(this.tick);
      }
    } else {
      this.stopLoop();
    }
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number) => {
    if (!this.shouldRunLoop() || !this.ctx) {
      this.rafId = null;
      return;
    }
    const dt = Math.min(48, Math.max(8, now - this.lastTick)) / 16.667;
    this.lastTick = now;
    this.stepAndDraw(dt);
    this.framesRendered += 1;
    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private spawnParticle(): void {
    const ready = this.wispImgs.filter((im) => im.complete && im.naturalWidth > 0);
    if (ready.length === 0) return;

    const img = ready[Math.floor(Math.random() * ready.length)];
    // Map normalized anchor-box space into wispCanvas (-35%..135% X, -22%..106% Y)
    const originX = this.cssW * ((0.35 + this.handOrigin.x) / 1.7);
    const originY = this.cssH * ((0.22 + this.handOrigin.y) / 1.28);
    const isNarrow = window.innerWidth < 768;
    const sizeScale = isNarrow ? 0.62 : 1.0;
    const launchSpread = (Math.random() - 0.52) * 1.15;

    this.particles.push({
      img,
      x: originX + (Math.random() - 0.5) * 16 * sizeScale,
      y: originY + (Math.random() - 0.5) * 12 * sizeScale,
      vx: (-0.16 + launchSpread * 0.26) * sizeScale,
      vy: -(0.34 + Math.random() * 0.48) * sizeScale,
      fanVx: launchSpread * 0.42 * sizeScale,
      phase1: Math.random() * Math.PI * 2,
      phase2: Math.random() * Math.PI * 2,
      freq1: 0.022 + Math.random() * 0.018,
      freq2: 0.044 + Math.random() * 0.024,
      swayAmp: (0.14 + Math.random() * 0.16) * sizeScale,
      size: (42 + Math.random() * 64) * sizeScale,
      scaleStart: 0.64 + Math.random() * 0.14,
      scaleEnd: 1.28 + Math.random() * 0.36,
      flipX: Math.random() < 0.5 ? 1 : -1,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.0065,
      age: 0,
      life: 145 + Math.random() * 120,
      maxAlpha: this.intensity === 'intensified' ? 0.62 : 0.42,
    });
  }

  private stepAndDraw(dt: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.cssW, this.cssH);

    const isMobile = window.innerWidth < 768;
    const baseMax = this.intensity === 'intensified' ? 14 : 8;
    const presetFactor = this.preset === 'cinematic' ? 1 : 0.65;
    const maxParticles = Math.max(3, Math.round(baseMax * presetFactor * (isMobile ? 0.55 : 1)));

    if (
      this.particles.length < maxParticles &&
      Math.random() < (this.intensity === 'intensified' ? 0.11 : 0.072)
    ) {
      this.spawnParticle();
    }

    const faceX = this.cssW * ((0.35 + this.faceArea.x) / 1.7);
    const faceY = this.cssH * ((0.22 + this.faceArea.y) / 1.28);
    const faceRx = this.cssW * (this.faceArea.rx / 1.7);
    const faceRy = this.cssH * (this.faceArea.ry / 1.28);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      const t = p.age / p.life;
      if (t >= 1) {
        this.particles.splice(i, 1);
        continue;
      }

      // Multi-harmonic organic drift + gradual outward fanning so wisps never form a rigid vertical column
      const curl =
        Math.sin(p.age * p.freq1 + p.phase1) * p.swayAmp +
        Math.cos(p.age * p.freq2 + p.phase2) * (p.swayAmp * 0.52);
      p.x += (p.vx + p.fanVx * t + curl) * dt;
      p.y += p.vy * (1 - t * 0.24) * dt;
      p.rot += p.vrot * dt;

      // Soft radial face attenuation so wispy particles never obscure her eyes or facial silhouette
      const distNorm = Math.hypot((p.x - faceX) / Math.max(1, faceRx), (p.y - faceY) / Math.max(1, faceRy));
      const faceAtten = Math.min(1, Math.max(0.08, (distNorm - 0.55) / 0.85));

      // Asymmetric ethereal opacity envelope: smooth palm emerge, soft crest, long tail dissipation
      let envelope: number;
      if (t < 0.18) {
        const u = t / 0.18;
        envelope = u * u * (3 - 2 * u);
      } else if (t <= 0.45) {
        envelope = 1;
      } else {
        envelope = Math.pow(Math.max(0, 1 - (t - 0.45) / 0.55), 1.55);
      }

      const drawSize = p.size * (p.scaleStart + (p.scaleEnd - p.scaleStart) * Math.pow(t, 0.82));
      ctx.save();
      ctx.globalAlpha = envelope * p.maxAlpha * faceAtten;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(p.flipX, 1);
      ctx.drawImage(p.img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }
  }
}

