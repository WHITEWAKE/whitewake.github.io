/**
 * WHITEWAKE V2.1 — Ambient Interface, Boot Sequence, Hero Depth & Interactive Tilt
 * Zero external dependencies; compositor-safe; respects reduced motion & visibility.
 */

export type ExperienceMode = 'cinematic' | 'balanced' | 'reduced';

const MODE_KEY = 'ww_experience_mode';
const SOUND_KEY = 'ww_ui_sound';
const BOOT_KEY = 'ww_boot_seen';

let audioCtx: AudioContext | undefined;

function getSavedMode(): ExperienceMode {
  try {
    const raw = window.localStorage.getItem(MODE_KEY);
    if (raw === 'cinematic' || raw === 'balanced' || raw === 'reduced') return raw;
  } catch {
    // ignore storage failures
  }
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return reduced ? 'reduced' : 'cinematic';
}

function getSoundEnabled(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) === 'on';
  } catch {
    return false;
  }
}

export function playSubtleChime(freq = 528): void {
  if (!getSoundEnabled()) return;
  const Ctx = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

export function initExperienceSystem(): void {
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
        // ignore
      }
      syncModeUi(next);
      updateAmbientCanvas();
      playSubtleChime(next === 'cinematic' ? 587 : next === 'balanced' ? 494 : 392);
    });
  });

  soundButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = !soundEnabled;
      try {
        window.localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
      } catch {
        // ignore
      }
      syncSoundUi(next);
      if (next) playSubtleChime(587);
    });
  });

  // EXP-01: Cinematic Boot Sequence
  const boot = document.getElementById('ww-boot-sequence');
  const bootSkip = document.getElementById('ww-boot-skip');
  let bootDone = root.dataset.wwBoot !== 'active';

  const finishBoot = () => {
    if (bootDone) return;
    bootDone = true;
    try {
      window.sessionStorage.setItem(BOOT_KEY, '1');
    } catch {
      // ignore
    }
    if (boot) {
      boot.classList.add('is-fading');
      window.setTimeout(() => {
        root.dataset.wwBoot = 'done';
      }, 480);
    } else {
      root.dataset.wwBoot = 'done';
    }
  };

  if (boot && !bootDone) {
    const autoTimer = window.setTimeout(finishBoot, 1450);
    bootSkip?.addEventListener('click', () => {
      window.clearTimeout(autoTimer);
      finishBoot();
    });
    document.addEventListener(
      'keydown',
      (ev) => {
        if (!bootDone && ev.key === 'Escape') {
          window.clearTimeout(autoTimer);
          finishBoot();
        }
      },
      { passive: true }
    );
  }

  // EXP-03: Scroll Progress Fallback + Back-to-Top
  const progressEl = document.getElementById('ww-scroll-progress');
  const supportsTimeline = Boolean(window.CSS?.supports?.('animation-timeline', 'scroll()'));
  const backTopBtn = document.getElementById('ww-back-top') as HTMLButtonElement | null;

  let scrollTicking = false;
  const onScrollUpdate = () => {
    scrollTicking = false;
    const y = window.scrollY || 0;
    if (backTopBtn) {
      backTopBtn.classList.toggle('is-visible', y > 480);
    }
    if (progressEl && !supportsTimeline && currentMode !== 'reduced') {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, y / max));
      progressEl.style.transform = `scaleX(${ratio})`;
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollUpdate);
      }
    },
    { passive: true }
  );
  onScrollUpdate();

  backTopBtn?.addEventListener('click', () => {
    playSubtleChime(659);
    const behavior = currentMode === 'reduced' ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  });

  // EXP-03: Progressive Directional Cross-Document View Transitions
  if ('onpagereveal' in window) {
    window.addEventListener('pagereveal', (event: Event) => {
      const vt = (event as Event & { viewTransition?: { types?: Set<string> } }).viewTransition;
      const nav = (window as Window & { navigation?: { activation?: { navigationType?: string; from?: { index?: number }; entry?: { index?: number } } } }).navigation;
      if (!vt?.types || !nav?.activation) return;
      const { from, entry, navigationType } = nav.activation;
      if (navigationType === 'traverse' && typeof from?.index === 'number' && typeof entry?.index === 'number') {
        vt.types.add(entry.index < from.index ? 'back' : 'forward');
      } else {
        vt.types.add('forward');
      }
    });
  }

  // EXP-02: Dynamic Hero Pointer Parallax (on atmospheric veil/orbits only)
  const hero = document.querySelector<HTMLElement>('.ww-hero');
  if (hero && window.matchMedia?.('(pointer: fine)').matches) {
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const tickHero = () => {
      rafId = 0;
      if (currentMode === 'reduced') return;
      curX += (targetX - curX) * 0.1;
      curY += (targetY - curY) * 0.1;
      hero.style.setProperty('--hero-px', `${curX.toFixed(2)}px`);
      hero.style.setProperty('--hero-py', `${curY.toFixed(2)}px`);
      if (Math.abs(targetX - curX) > 0.08 || Math.abs(targetY - curY) > 0.08) {
        rafId = requestAnimationFrame(tickHero);
      }
    };

    hero.addEventListener(
      'pointermove',
      (e) => {
        if (currentMode === 'reduced') return;
        const rect = hero.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        const mult = currentMode === 'cinematic' ? 18 : 9;
        targetX = nx * mult;
        targetY = ny * mult;
        if (!rafId) rafId = requestAnimationFrame(tickHero);
      },
      { passive: true }
    );

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId && currentMode !== 'reduced') rafId = requestAnimationFrame(tickHero);
    });
  }

  // EXP-07: Subtle 3D Perspective Tilt & Gold Specular Sheen on Volume I Cover
  document.querySelectorAll<HTMLElement>('[data-tilt-stage]').forEach((stage) => {
    const card = stage.querySelector<HTMLElement>('.ww-volume-plate-cover');
    if (!card || !window.matchMedia?.('(pointer: fine)').matches) return;

    stage.addEventListener(
      'pointermove',
      (e) => {
        if (currentMode === 'reduced') return;
        const rect = card.getBoundingClientRect();
        const rx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        const ry = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
        const limit = currentMode === 'cinematic' ? 6 : 3;
        card.style.setProperty('--tilt-ry', `${(rx * limit).toFixed(2)}deg`);
        card.style.setProperty('--tilt-rx', `${(-ry * limit).toFixed(2)}deg`);
        card.style.setProperty('--sheen-x', `${((rx * 0.5 + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty('--sheen-y', `${((ry * 0.5 + 0.5) * 100).toFixed(1)}%`);
        card.style.setProperty('--sheen-o', '1');
      },
      { passive: true }
    );

    stage.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-ry', '0deg');
      card.style.setProperty('--tilt-rx', '0deg');
      card.style.setProperty('--sheen-o', '0');
    });
  });

  // EXP-11: Atmospheric Canvas Particle & Orbital Drift Engine
  const canvas = document.getElementById('ww-ambient-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const motionMQ = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let animFrame = 0;
  let particles: Array<{ x: number; y: number; r: number; vx: number; vy: number; a: number; gold: boolean }> = [];
  let cw = 0;
  let ch = 0;

  const isAsterra = document.body.dataset.pageTheme === 'asterra';

  const seedParticles = () => {
    const cores = navigator.hardwareConcurrency || 4;
    const baseCount = currentMode === 'cinematic' ? (cores <= 2 ? 16 : 28) : 12;
    const count = cw < 720 ? Math.round(baseCount * 0.65) : baseCount;
    particles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * cw,
      y: Math.random() * ch,
      r: 0.7 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.12 - Math.random() * 0.26,
      a: 0.14 + Math.random() * 0.34,
      gold: idx % 4 === 0,
    }));
  };

  const resizeCanvas = () => {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
  };

  let lastDraw = 0;
  const drawFrame = (now: number) => {
    animFrame = requestAnimationFrame(drawFrame);
    if (!ctx || !canvas) return;
    if (now - lastDraw < 32) return; // ~30 fps cap to protect battery & TBT
    lastDraw = now;

    ctx.clearRect(0, 0, cw, ch);

    // Subtle orbital hairline arc in cinematic mode
    if (currentMode === 'cinematic') {
      ctx.save();
      ctx.strokeStyle = isAsterra ? 'rgba(154, 174, 214, 0.065)' : 'rgba(191, 160, 106, 0.055)';
      ctx.lineWidth = 1;
      const cx = cw * 0.82;
      const cy = ch * 0.26;
      const radius = Math.min(cw, ch) * 0.42;
      const sweep = (now * 0.00004) % (Math.PI * 2);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, sweep, sweep + Math.PI * 0.72);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -8) {
        p.y = ch + 8;
        p.x = Math.random() * cw;
      }
      if (p.x < -8) p.x = cw + 8;
      if (p.x > cw + 8) p.x = -8;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold
        ? `rgba(212, 183, 130, ${p.a})`
        : isAsterra
          ? `rgba(186, 204, 240, ${p.a * 0.78})`
          : `rgba(245, 243, 239, ${p.a * 0.72})`;
      ctx.fill();
    }
  };

  function updateAmbientCanvas(): void {
    if (!canvas || !ctx) return;
    const shouldRun =
      !document.hidden &&
      currentMode !== 'reduced' &&
      !(motionMQ?.matches ?? false);

    if (shouldRun && !animFrame) {
      if (!cw) resizeCanvas();
      animFrame = requestAnimationFrame(drawFrame);
    } else if (!shouldRun && animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = 0;
      ctx.clearRect(0, 0, cw, ch);
    }
  }

  if (canvas && ctx) {
    window.addEventListener('resize', resizeCanvas, { passive: true });
    document.addEventListener('visibilitychange', updateAmbientCanvas);
    motionMQ?.addEventListener?.('change', updateAmbientCanvas);
    updateAmbientCanvas();
  }
}
