import { MODE_CHANGE_EVENT, getActiveMode } from '../core/preferences';

let initialized = false;

export function initAmbientExperience(): void {
  if (initialized) return;
  initialized = true;

  const progressEl = document.getElementById('ww-scroll-progress');
  const supportsTimeline = Boolean(window.CSS?.supports?.('animation-timeline', 'scroll()'));
  const backTopBtn = document.getElementById('ww-back-top') as HTMLButtonElement | null;

  let scrollTicking = false;
  const onScrollUpdate = () => {
    scrollTicking = false;
    const mode = getActiveMode();
    const y = window.scrollY || 0;
    if (backTopBtn) {
      backTopBtn.classList.toggle('is-visible', y > 480);
    }
    if (progressEl && !supportsTimeline && mode !== 'reduced') {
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

  // Dynamic Hero Pointer Parallax (atmospheric veil/orbits only)
  const hero = document.querySelector<HTMLElement>('.ww-hero');
  if (hero && window.matchMedia?.('(pointer: fine)').matches) {
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let rafId = 0;

    const tickHero = () => {
      rafId = 0;
      if (getActiveMode() === 'reduced') return;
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
        const mode = getActiveMode();
        if (mode === 'reduced') return;
        const rect = hero.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
        const mult = mode === 'cinematic' ? 18 : 9;
        targetX = nx * mult;
        targetY = ny * mult;
        if (!rafId) rafId = requestAnimationFrame(tickHero);
      },
      { passive: true }
    );

    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!rafId && getActiveMode() !== 'reduced') rafId = requestAnimationFrame(tickHero);
    });
  }

  // Subtle 3D Perspective Tilt & Gold Specular Sheen on Volume I Cover
  document.querySelectorAll<HTMLElement>('[data-tilt-stage]').forEach((stage) => {
    const card = stage.querySelector<HTMLElement>('.ww-volume-plate-cover');
    if (!card || !window.matchMedia?.('(pointer: fine)').matches) return;

    stage.addEventListener(
      'pointermove',
      (e) => {
        const mode = getActiveMode();
        if (mode === 'reduced') return;
        const rect = card.getBoundingClientRect();
        const rx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
        const ry = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
        const limit = mode === 'cinematic' ? 6 : 3;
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

  // Atmospheric Canvas Particle & Orbital Drift Engine
  const canvas = document.getElementById('ww-ambient-canvas') as HTMLCanvasElement | null;
  const ctx = canvas?.getContext('2d');
  const motionMQ = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let animFrame = 0;
  let particles: Array<{
    x: number;
    y: number;
    r: number;
    vx: number;
    vy: number;
    a: number;
    gold: boolean;
  }> = [];
  let cw = 0;
  let ch = 0;
  const isAsterra = document.body.dataset.pageTheme === 'asterra';

  const seedParticles = () => {
    const mode = getActiveMode();
    const cores = navigator.hardwareConcurrency || 4;
    const baseCount = mode === 'cinematic' ? (cores <= 2 ? 16 : 28) : 12;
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
    if (now - lastDraw < 32) return;
    lastDraw = now;

    ctx.clearRect(0, 0, cw, ch);

    if (getActiveMode() === 'cinematic') {
      ctx.save();
      ctx.strokeStyle = isAsterra
        ? 'rgba(154, 174, 214, 0.065)'
        : 'rgba(191, 160, 106, 0.055)';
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
      !document.hidden && getActiveMode() !== 'reduced' && !(motionMQ?.matches ?? false);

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
    window.addEventListener(MODE_CHANGE_EVENT, () => {
      seedParticles();
      updateAmbientCanvas();
    });
    motionMQ?.addEventListener?.('change', updateAmbientCanvas);
    updateAmbientCanvas();
  }
}

