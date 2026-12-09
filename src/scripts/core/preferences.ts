export type ExperienceMode = 'cinematic' | 'balanced' | 'reduced';

const MODE_KEY = 'ww_experience_mode';
const SOUND_KEY = 'ww_ui_sound';
export const MODE_CHANGE_EVENT = 'ww:mode-change';

let audioCtx: AudioContext | undefined;
let initialized = false;

export function getSavedMode(): ExperienceMode {
  try {
    const raw = window.localStorage.getItem(MODE_KEY);
    if (raw === 'cinematic' || raw === 'balanced' || raw === 'reduced') return raw;
  } catch {
    // ignore storage failures
  }
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return reduced ? 'reduced' : 'cinematic';
}

export function getActiveMode(): ExperienceMode {
  const mode = document.documentElement.dataset.wwMode;
  if (mode === 'cinematic' || mode === 'balanced' || mode === 'reduced') return mode;
  return getSavedMode();
}

export function getSoundEnabled(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on';
  } catch {
    return false;
  }
}

export function playSubtleChime(freq = 528): void {
  if (!getSoundEnabled()) return;
  const Ctx =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = (audioCtx ??= new Ctx());
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.14);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  } catch {
    // non-fatal audio fallback
  }
}

export function initPreferences(): void {
  if (initialized) return;
  initialized = true;

  const root = document.documentElement;
  let currentMode: ExperienceMode = getSavedMode();
  let soundEnabled = getSoundEnabled();

  const modeButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-exp-mode]')];
  const soundButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]')];

  const syncModeUi = (mode: ExperienceMode) => {
    currentMode = mode;
    root.dataset.wwMode = mode;
    for (const btn of modeButtons) {
      btn.setAttribute('aria-pressed', btn.dataset.expMode === mode ? 'true' : 'false');
    }
  };

  const syncSoundUi = (enabled: boolean) => {
    soundEnabled = enabled;
    for (const btn of soundButtons) {
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      const label = enabled ? btn.dataset.labelOff : btn.dataset.labelOn;
      if (label) {
        btn.setAttribute('aria-label', label);
        btn.title = label;
      }
    }
  };

  syncModeUi(currentMode);
  syncSoundUi(soundEnabled);

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.expMode as ExperienceMode | undefined;
      if (!next) return;
      try {
        window.localStorage.setItem(MODE_KEY, next);
      } catch {
        // ignore storage failures
      }
      syncModeUi(next);
      window.dispatchEvent(new CustomEvent(MODE_CHANGE_EVENT, { detail: { mode: next } }));
      playSubtleChime(next === 'cinematic' ? 587 : next === 'balanced' ? 494 : 392);
    });
  });

  soundButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !soundEnabled;
      try {
        window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
      } catch {
        // ignore storage failures
      }
      syncSoundUi(next);
      if (next) playSubtleChime(587);
    });
  });
}

