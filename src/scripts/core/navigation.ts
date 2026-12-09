import { closeTopLayer } from './dom';
import { getActiveMode, playSubtleChime } from './preferences';

let initialized = false;

export function initNavigation(): void {
  if (initialized) return;
  initialized = true;

  const header = document.querySelector<HTMLElement>('.ww-header');
  const sentinel = document.querySelector<HTMLElement>('[data-scroll-sentinel]');
  if (header && sentinel && 'IntersectionObserver' in window) {
    const headerObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        header.classList.toggle('is-solid', !entry.isIntersecting);
      },
      { threshold: 0 }
    );
    headerObserver.observe(sentinel);
  }

  const menuBtn = document.querySelector<HTMLButtonElement>('#menu-open');
  const drawer = document.querySelector<HTMLDialogElement>('#mobile-drawer');
  const drawerCloseBtn = document.querySelector<HTMLButtonElement>('#drawer-close');

  if (menuBtn && drawer && typeof drawer.showModal === 'function') {
    menuBtn.addEventListener('click', () => {
      drawer.removeAttribute('data-closing');
      drawer.showModal();
      menuBtn.setAttribute('aria-expanded', 'true');
    });

    drawerCloseBtn?.addEventListener('click', () => {
      void closeTopLayer(drawer);
    });

    drawer.addEventListener('cancel', (event) => {
      event.preventDefault();
      void closeTopLayer(drawer);
    });

    drawer.addEventListener('click', (event) => {
      if (event.target === drawer) {
        void closeTopLayer(drawer);
      }
    });

    drawer.querySelectorAll<HTMLAnchorElement>('.ww-drawer-nav a').forEach((link) => {
      link.addEventListener('click', () => {
        void closeTopLayer(drawer);
      });
    });

    drawer.addEventListener('close', () => {
      drawer.removeAttribute('data-closing');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus();
    });
  }

  const backTopBtn = document.getElementById('ww-back-top') as HTMLButtonElement | null;
  backTopBtn?.addEventListener('click', () => {
    playSubtleChime(659);
    const behavior = getActiveMode() === 'reduced' ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
  });

  if ('onpagereveal' in window) {
    window.addEventListener('pagereveal', (event: Event) => {
      const vt = (event as Event & { viewTransition?: { types?: Set<string> } }).viewTransition;
      const nav = (
        window as Window & {
          navigation?: {
            activation?: {
              navigationType?: string;
              from?: { index?: number };
              entry?: { index?: number };
            };
          };
        }
      ).navigation;
      if (!vt?.types || !nav?.activation) return;
      const { from, entry, navigationType } = nav.activation;
      if (
        navigationType === 'traverse' &&
        typeof from?.index === 'number' &&
        typeof entry?.index === 'number'
      ) {
        vt.types.add(entry.index < from.index ? 'back' : 'forward');
      } else {
        vt.types.add('forward');
      }
    });
  }
}

