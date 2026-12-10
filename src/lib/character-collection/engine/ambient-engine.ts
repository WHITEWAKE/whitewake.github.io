import type { CharacterPresentationTheme } from '../contracts/character';
import type { ExperiencePreset } from '../contracts/design-tokens';

interface MistMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  gold: boolean;
  phase: number;
}

export interface AmbientEngineMetrics {
  activeLoop: boolean;
  suspended: boolean;
  preset: ExperiencePreset;
  particlesEnabled: boolean;
  particleCount: number;
  framesRendered: number;
  manifestationBoost: boolean;
  themeId: string;
}

/**
 * CC-13 Ambient Visual Engine.
 * Renders subtle silver-white atmospheric mist and faint gold motes strictly
 * BEHIND character artwork, honors tab visibility, OS reduced motion, and
 * adaptive hardware particle budgets, and guarantees at most one active RAF loop.
 */
export class AmbientVisualEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private theme: CharacterPresentationTheme;
  private preset: ExperiencePreset = 'balanced';
  private particlesEnabled = true;
  private manifestationBoost = false;
  private suspendedByVisibility = false;
  private manualSuspended = false;
  private rafId: number | null = null;
  private motes: MistMote[] = [];
  private width = 1280;
  private height = 720;
  private dpr = 1;
  private framesRendered = 0;
  private lastTick = 0;
  private destroyed = false;

  private onVisibilityChange = () => {
    this.suspendedByVisibility = document.hidden;
    this.syncLoop();
  };

  private onResize = () => {
    this.resize();
  };

  constructor(canvas: HTMLCanvasElement, theme: CharacterPresentationTheme) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.theme = theme;
    this.resize();
    this.rebuildMotes();

    if (typeof document !== 'undefined') {
      this.suspendedByVisibility = document.hidden;
      document.addEventListener('visibilitychange', this.onVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', this.onResize, { passive: true });
    }
    this.syncLoop();
  }

  public setTheme(theme: CharacterPresentationTheme): void {
    this.theme = theme;
    this.rebuildMotes();
    this.renderSingleStaticFrame();
  }

  public setSettings(preset: ExperiencePreset, particlesEnabled: boolean): void {
    this.preset = preset;
    this.particlesEnabled = particlesEnabled;
    this.rebuildMotes();
    this.syncLoop();
    if (!this.shouldRunLoop()) {
      this.renderSingleStaticFrame();
    }
  }

  public setManifestationBoost(active: boolean): void {
    if (this.manifestationBoost === active) return;
    this.manifestationBoost = active;
    this.rebuildMotes();
    if (!this.shouldRunLoop()) {
      this.renderSingleStaticFrame();
    }
  }

  public suspend(): void {
    this.manualSuspended = true;
    this.syncLoop();
  }

  public resume(): void {
    this.manualSuspended = false;
    this.syncLoop();
  }

  public getMetrics(): AmbientEngineMetrics {
    return {
      activeLoop: this.rafId !== null,
      suspended: this.suspendedByVisibility || this.manualSuspended || !this.shouldRunLoop(),
      preset: this.preset,
      particlesEnabled: this.particlesEnabled,
      particleCount: this.motes.length,
      framesRendered: this.framesRendered,
      manifestationBoost: this.manifestationBoost,
      themeId: this.theme.id,
    };
  }

  public destroy(): void {
    this.destroyed = true;
    this.stopLoop();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.onResize);
    }
    this.motes = [];
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth || 1280));
    this.height = Math.max(320, Math.round(rect.height || window.innerHeight || 720));
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }

  private computeBudget(): number {
    if (this.preset === 'reduced' || !this.particlesEnabled) return 0;
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    const isNarrow = this.width < 800;
    const base = isNarrow ? this.theme.particleCountMobile : this.theme.particleCountDesktop;
    const presetFactor = this.preset === 'cinematic' ? 1 : 0.55;
    const hwFactor = cores <= 2 ? 0.5 : 1;
    const boostFactor = this.manifestationBoost ? 1.4 : 1;
    return Math.min(72, Math.max(8, Math.round(base * presetFactor * hwFactor * boostFactor)));
  }

  private rebuildMotes(): void {
    const count = this.computeBudget();
    this.motes = [];
    for (let i = 0; i < count; i++) {
      this.motes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: (this.manifestationBoost ? 1.4 : 1.0) + Math.random() * (i % 5 === 0 ? 3.2 : 2.1),
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(0.12 + Math.random() * (this.manifestationBoost ? 0.48 : 0.28)),
        alpha: 0.14 + Math.random() * (this.manifestationBoost ? 0.42 : 0.26),
        gold: i % 6 === 0,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private shouldRunLoop(): boolean {
    if (this.destroyed || this.manualSuspended || this.suspendedByVisibility) return false;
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

    this.drawFrame(dt, now * 0.001);
    this.framesRendered += 1;
    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private renderSingleStaticFrame(): void {
    if (!this.ctx) return;
    this.drawFrame(0, 0);
  }

  private drawFrame(dt: number, elapsedSec: number): void {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    // Subtle atmospheric radial depth behind the character centerpiece
    const cx = this.width * 0.5;
    const cy = this.height * 0.46;
    const radius = Math.max(this.width, this.height) * (this.manifestationBoost ? 0.54 : 0.44);
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.06, cx, cy, radius);
    halo.addColorStop(0, this.manifestationBoost ? 'rgba(245, 243, 239, 0.16)' : 'rgba(245, 243, 239, 0.07)');
    halo.addColorStop(0.45, this.theme.mistGlowColor);
    halo.addColorStop(1, 'rgba(8, 8, 9, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, this.width, this.height);

    if (this.preset === 'reduced' || !this.particlesEnabled) return;

    for (const m of this.motes) {
      if (dt > 0) {
        m.x += (m.vx + Math.sin(elapsedSec * 0.65 + m.phase) * 0.14) * dt;
        m.y += m.vy * dt;
        if (m.y < -16) {
          m.y = this.height + 16;
          m.x = Math.random() * this.width;
        }
        if (m.x < -16) m.x = this.width + 16;
        if (m.x > this.width + 16) m.x = -16;
      }

      const flicker = 0.72 + Math.sin(elapsedSec * 1.4 + m.phase) * 0.28;
      const alpha = m.alpha * flicker;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = m.gold
        ? `rgba(191, 160, 106, ${alpha.toFixed(3)})`
        : `rgba(245, 243, 239, ${alpha.toFixed(3)})`;
      ctx.fill();

      if (this.manifestationBoost && m.r > 2.2) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 243, 239, ${(alpha * 0.16).toFixed(3)})`;
        ctx.fill();
      }
    }
  }
}

