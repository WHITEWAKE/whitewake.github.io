let initialized = false;

export function initScrollReveal(): void {
  if (initialized) return;
  initialized = true;

  const revealNodes = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
  if (revealNodes.length === 0) return;

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => {
      el.setAttribute('data-reveal-state', 'visible');
    });
    return;
  }

  const vh = window.innerHeight || 800;
  const measurements = revealNodes.map((el) => ({
    el,
    rect: el.getBoundingClientRect(),
  }));

  const pendingNodes: HTMLElement[] = [];
  for (const { el, rect } of measurements) {
    if (rect.top < vh * 0.96) {
      el.setAttribute('data-reveal-state', 'visible');
    } else {
      el.setAttribute('data-reveal-state', 'pending');
      pendingNodes.push(el);
    }
  }

  if (pendingNodes.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          const target = entry.target as HTMLElement;
          target.setAttribute('data-reveal-state', 'visible');
          observer.unobserve(target);
        }
      }
    },
    {
      threshold: 0.06,
      rootMargin: '0px 0px -5% 0px',
    }
  );

  for (const el of pendingNodes) {
    observer.observe(el);
  }
}

