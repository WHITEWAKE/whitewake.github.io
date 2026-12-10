import type { Locale } from '../contracts/character';
import type { ExperiencePreset } from '../contracts/design-tokens';

export interface ExperiencePreferences {
  preset: ExperiencePreset;
  particles: boolean;
  parallax: boolean;
  uiSound: boolean;
  locale: Locale;
}

const STORAGE_KEY = 'ww_cc_prefs_v1';
const PORTAL_MODE_KEY = 'ww_experience_mode';

function isPreset(v: unknown): v is ExperiencePreset {
  return v === 'cinematic' || v === 'balanced' || v === 'reduced';
}

export class PreferencesManager {
  private prefs: ExperiencePreferences;
  private listeners = new Set<(prefs: ExperiencePreferences) => void>();
  private audioCtx: AudioContext | null = null;
  private mediaQuery: MediaQueryList | null = null;
  private onMediaChange = (ev: MediaQueryListEvent) => {
    if (ev.matches) {
      this.applyPreset('reduced');
    }
  };

  constructor(defaultLocale: Locale) {
    this.mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    const osReduced = Boolean(this.mediaQuery?.matches);
    const saved = this.loadFromStorage();
    const portalMode = this.loadPortalMode();

    const fallbackPreset: ExperiencePreset = osReduced
      ? 'reduced'
      : portalMode ?? 'balanced';

    const base: ExperiencePreferences = {
      preset: fallbackPreset,
      particles: fallbackPreset !== 'reduced',
      parallax: fallbackPreset !== 'reduced',
      uiSound: false,
      locale: defaultLocale,
    };

    if (saved) {
      const effectivePreset = osReduced ? 'reduced' : portalMode ?? saved.preset ?? base.preset;
      this.prefs = {
        preset: effectivePreset,
        particles: effectivePreset === 'reduced' ? false : (saved.particles ?? base.particles),
        parallax: effectivePreset === 'reduced' ? false : (saved.parallax ?? base.parallax),
        uiSound: saved.uiSound ?? base.uiSound,
        locale: defaultLocale,
      };
    } else {
      this.prefs = base;
    }

    this.mediaQuery?.addEventListener('change', this.onMediaChange);
    this.syncDocumentAttributes();
  }

  public get(): ExperiencePreferences {
    return { ...this.prefs };
  }

  public isOsReducedMotion(): boolean {
    return Boolean(this.mediaQuery?.matches);
  }

  public subscribe(fn: (prefs: ExperiencePreferences) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public applyPreset(preset: ExperiencePreset): void {
    const next: ExperiencePreferences = {
      ...this.prefs,
      preset,
      particles: preset !== 'reduced',
      parallax: preset === 'cinematic',
    };
    if (preset === 'balanced' && !this.isOsReducedMotion()) {
      next.parallax = true;
      next.particles = true;
    }
    this.commit(next);
  }

  public update(partial: Partial<ExperiencePreferences>): void {
    const next: ExperiencePreferences = { ...this.prefs, ...partial };
    if (partial.particles === false && partial.parallax === false && partial.preset === undefined) {
      next.preset = 'reduced';
    }
    this.commit(next);
  }

  public playUiTick(): void {
    if (!this.prefs.uiSound || typeof window === 'undefined') return;
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    try {
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtor();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Audio playback may be restricted cleanly without breaking interaction.
    }
  }

  public destroy(): void {
    this.mediaQuery?.removeEventListener('change', this.onMediaChange);
    this.listeners.clear();
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {});
      this.audioCtx = null;
    }
  }

  private commit(next: ExperiencePreferences): void {
    this.prefs = next;
    this.saveToStorage(next);
    this.syncPortalMode(next.preset);
    this.syncDocumentAttributes();
    for (const fn of this.listeners) {
      fn(this.get());
    }
  }

  private syncDocumentAttributes(): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.ccPreset = this.prefs.preset;
    root.dataset.ccParticles = String(this.prefs.particles);
    root.dataset.ccParallax = String(this.prefs.parallax);
    root.dataset.wwMode = this.prefs.preset;
  }

  private loadPortalMode(): ExperiencePreset | null {
    try {
      const raw = window.localStorage.getItem(PORTAL_MODE_KEY);
      return isPreset(raw) ? raw : null;
    } catch {
      return null;
    }
  }

  private syncPortalMode(preset: ExperiencePreset): void {
    try {
      window.localStorage.setItem(PORTAL_MODE_KEY, preset);
    } catch {
      // Ignore storage quota failures cleanly.
    }
  }

  private loadFromStorage(): Partial<ExperiencePreferences> | null {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<ExperiencePreferences>;
      if (!parsed || typeof parsed !== 'object' || !isPreset(parsed.preset)) return null;
      return {
        preset: parsed.preset,
        particles: Boolean(parsed.particles),
        parallax: Boolean(parsed.parallax),
        uiSound: Boolean(parsed.uiSound),
      };
    } catch {
      return null;
    }
  }

  private saveToStorage(prefs: ExperiencePreferences): void {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          preset: prefs.preset,
          particles: prefs.particles,
          parallax: prefs.parallax,
          uiSound: prefs.uiSound,
        })
      );
    } catch {
      // Ignore storage quota / privacy mode failures cleanly.
    }
  }
}

