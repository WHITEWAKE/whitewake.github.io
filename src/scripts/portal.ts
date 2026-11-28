/**
 * WHITEWAKE Official Portal v2.0 (RC02) — Client Interactions & Motion Engine
 * Progressive enhancement only; batched DOM reads/writes; accessible fallbacks.
 */

// 1. Header solid backdrop via IntersectionObserver sentinel (zero scroll listeners)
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

// 2. Top-Layer Transition Helpers (progressive fallback when browser lacks display transition)
let supportsDisplayTransition: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    supportsDisplayTransition = false;
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

async function closeTopLayer(dialog: HTMLDialogElement): Promise<void> {
  if (!dialog.open) return;
  if (!supportsTopLayerExit()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 600)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }
  if (dialog.open) {
    dialog.close();
  }
}

// 3. Accessible Native <dialog> Mobile Navigation Drawer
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

// 4. Non-intrusive Out-of-Flow Language Suggestion Overlay
const localeBanner = document.querySelector<HTMLElement>('[data-locale-banner]');
if (localeBanner) {
  const STORAGE_KEY = 'ww_locale_choice';
  const currentLocale = localeBanner.dataset.currentLocale || 'pt-BR';
  const savedChoice = (() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  })();

  const detectPreferredLocale = (): 'pt-BR' | 'en' | 'ru' | null => {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const raw of langs) {
      const norm = (raw || '').toLowerCase();
      if (norm.startsWith('pt')) return 'pt-BR';
      if (norm.startsWith('ru')) return 'ru';
      if (norm.startsWith('en')) return 'en';
    }
    return null;
  };

  if (!savedChoice) {
    const preferred = detectPreferredLocale();
    if (preferred && preferred !== currentLocale) {
      const keySuffix = preferred === 'pt-BR' ? 'Pt' : preferred === 'en' ? 'En' : 'Ru';
      const targetUrl = localeBanner.dataset[`url${keySuffix}`];
      const promptText = localeBanner.dataset[`prompt${keySuffix}`];
      const actionLabel = localeBanner.dataset[`action${keySuffix}`];

      const textEl = localeBanner.querySelector<HTMLElement>('[data-banner-text]');
      const actionEl = localeBanner.querySelector<HTMLAnchorElement>('[data-banner-action]');
      const dismissEl = localeBanner.querySelector<HTMLButtonElement>('[data-banner-dismiss]');

      if (targetUrl && promptText && actionLabel && textEl && actionEl) {
        textEl.textContent = promptText;
        actionEl.textContent = actionLabel;
        actionEl.href = targetUrl;
        actionEl.hreflang = preferred;
        localeBanner.hidden = false;

        actionEl.addEventListener('click', () => {
          try {
            window.localStorage.setItem(STORAGE_KEY, preferred);
          } catch {
            // ignore storage errors
          }
        });

        dismissEl?.addEventListener('click', () => {
          localeBanner.hidden = true;
          try {
            window.localStorage.setItem(STORAGE_KEY, currentLocale);
          } catch {
            // ignore storage errors
          }
        });
      }
    }
  }

  document.querySelectorAll<HTMLAnchorElement>('[data-locale-switch]').forEach((link) => {
    link.addEventListener('click', () => {
      const chosen = link.dataset.localeSwitch;
      if (!chosen) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, chosen);
      } catch {
        // ignore storage errors
      }
    });
  });
}

// 5. Batched-Read / Batched-Write Cinematic Scroll-Reveal Engine
function initScrollReveal(): void {
  const revealNodes = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
  if (revealNodes.length === 0) return;

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => {
      el.setAttribute('data-reveal-state', 'visible');
    });
    return;
  }

  // Batch read geometry BEFORE any DOM attribute writes to avoid forced synchronous reflow
  const vh = window.innerHeight || 800;
  const measurements = revealNodes.map((el) => ({
    el,
    rect: el.getBoundingClientRect(),
  }));

  const pendingNodes: HTMLElement[] = [];
  for (const { el, rect } of measurements) {
    // Elements already in or above the initial viewport reveal cleanly right away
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

initScrollReveal();

// Helper for smooth filter re-entrance animation without layout shifts
function triggerFilterEnter(el: HTMLElement): void {
  el.classList.remove('is-filter-entering');
  el.setAttribute('data-reveal-state', 'visible');
  requestAnimationFrame(() => {
    el.classList.add('is-filter-entering');
  });
}

// 6. Release Category Filter (Releases Center Page)
const filterRoot = document.querySelector<HTMLElement>('[data-release-filter-root]');
if (filterRoot) {
  const buttons = filterRoot.querySelectorAll<HTMLButtonElement>('[data-filter-cat]');
  const cards = filterRoot.querySelectorAll<HTMLElement>('[data-release-card]');
  const emptyState = filterRoot.querySelector<HTMLElement>('[data-release-empty]');
  const resetBtn = filterRoot.querySelector<HTMLButtonElement>('[data-filter-reset]');

  const applyCategoryFilter = (category: string) => {
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.filterCat === category ? 'true' : 'false');
    });

    let visibleCount = 0;
    cards.forEach((card) => {
      const match = category === 'all' || card.dataset.releaseCat === category;
      card.hidden = !match;
      if (match) {
        visibleCount += 1;
        triggerFilterEnter(card);
      }
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyCategoryFilter(btn.dataset.filterCat || 'all');
    });
  });

  resetBtn?.addEventListener('click', () => applyCategoryFilter('all'));
}

// 7. Progressive Character Roster Selector
const rosterRoot = document.querySelector<HTMLElement>('[data-character-roster]');
if (rosterRoot) {
  const buttons = rosterRoot.querySelectorAll<HTMLButtonElement>('[data-char-select]');
  const panels = rosterRoot.querySelectorAll<HTMLElement>('[data-char-panel]');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.charSelect;
      if (!targetId) return;

      buttons.forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.charSelect === targetId ? 'true' : 'false');
      });

      panels.forEach((panel) => {
        const show = panel.dataset.charPanel === targetId;
        panel.hidden = !show;
        if (show) {
          triggerFilterEnter(panel);
        }
      });
    });
  });
}

// 8. Gallery Category Filter + Filtered Native <dialog> Lightbox
const galleryRoot = document.querySelector<HTMLElement>('[data-gallery-filter-root]');
if (galleryRoot) {
  const catButtons = galleryRoot.querySelectorAll<HTMLButtonElement>('[data-gallery-cat]');
  const cards = galleryRoot.querySelectorAll<HTMLElement>('[data-gallery-item]');
  const emptyState = galleryRoot.querySelector<HTMLElement>('[data-gallery-empty]');
  const resetBtn = galleryRoot.querySelector<HTMLButtonElement>('[data-gallery-reset]');

  const applyGalleryFilter = (category: string) => {
    catButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.galleryCat === category ? 'true' : 'false');
    });

    let count = 0;
    cards.forEach((card) => {
      const matches = category === 'all' || card.dataset.galleryCat === category;
      card.hidden = !matches;
      if (matches) {
        count += 1;
        triggerFilterEnter(card);
      }
    });

    if (emptyState) {
      emptyState.hidden = count > 0;
    }
  };

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyGalleryFilter(btn.dataset.galleryCat || 'all'));
  });

  resetBtn?.addEventListener('click', () => applyGalleryFilter('all'));
}

const lightboxDialog = document.querySelector<HTMLDialogElement>('#art-dialog');
if (lightboxDialog && typeof lightboxDialog.showModal === 'function') {
  const triggers = [...document.querySelectorAll<HTMLButtonElement>('[data-lightbox-open]')];
  const imgEl = lightboxDialog.querySelector<HTMLImageElement>('#lightbox-img');
  const captionEl = lightboxDialog.querySelector<HTMLElement>('#lightbox-caption');
  const counterEl = lightboxDialog.querySelector<HTMLElement>('#lightbox-counter');
  const prevBtn = lightboxDialog.querySelector<HTMLButtonElement>('#lightbox-prev');
  const nextBtn = lightboxDialog.querySelector<HTMLButtonElement>('#lightbox-next');
  const closeBtn = lightboxDialog.querySelector<HTMLButtonElement>('#lightbox-close');

  let activeVisibleTriggers: HTMLButtonElement[] = triggers;
  let currentIdx = 0;
  let lastFocusedTrigger: HTMLButtonElement | null = null;

  const syncSlide = (index: number) => {
    if (activeVisibleTriggers.length === 0) return;
    currentIdx = (index + activeVisibleTriggers.length) % activeVisibleTriggers.length;
    const item = activeVisibleTriggers[currentIdx];
    if (imgEl && item) {
      imgEl.src = item.dataset.artSrc || '';
      imgEl.alt = item.dataset.artAlt || '';
      if (item.dataset.artWidth) imgEl.width = Number(item.dataset.artWidth);
      if (item.dataset.artHeight) imgEl.height = Number(item.dataset.artHeight);
    }
    if (captionEl && item) {
      captionEl.textContent = item.dataset.artCaption || '';
    }
    if (counterEl) {
      counterEl.textContent = `${currentIdx + 1} / ${activeVisibleTriggers.length}`;
      counterEl.hidden = activeVisibleTriggers.length <= 1;
    }
    const singleItem = activeVisibleTriggers.length <= 1;
    if (prevBtn) prevBtn.hidden = singleItem;
    if (nextBtn) nextBtn.hidden = singleItem;
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeVisibleTriggers = triggers.filter((t) => {
        const card = t.closest<HTMLElement>('[data-gallery-item]');
        return !card || !card.hidden;
      });
      if (activeVisibleTriggers.length === 0) activeVisibleTriggers = triggers;
      const startIndex = Math.max(0, activeVisibleTriggers.indexOf(btn));
      lastFocusedTrigger = btn;
      syncSlide(startIndex);
      lightboxDialog.removeAttribute('data-closing');
      lightboxDialog.showModal();
    });
  });

  prevBtn?.addEventListener('click', () => syncSlide(currentIdx - 1));
  nextBtn?.addEventListener('click', () => syncSlide(currentIdx + 1));
  closeBtn?.addEventListener('click', () => {
    void closeTopLayer(lightboxDialog);
  });

  lightboxDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    void closeTopLayer(lightboxDialog);
  });

  lightboxDialog.addEventListener('click', (event) => {
    if (event.target === lightboxDialog) {
      void closeTopLayer(lightboxDialog);
    }
  });

  lightboxDialog.addEventListener('keydown', (event) => {
    if (activeVisibleTriggers.length <= 1) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      syncSlide(currentIdx - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      syncSlide(currentIdx + 1);
    }
  });

  lightboxDialog.addEventListener('close', () => {
    lightboxDialog.removeAttribute('data-closing');
    lastFocusedTrigger?.focus();
  });
}

// 9. Narrative Archive Two-Stage Experience (Library <-> Reader + Stable Hash Deep-Links)
const archiveRoot = document.querySelector<HTMLElement>('[data-archive-shell]');
if (archiveRoot) {
  const libraryView = archiveRoot.querySelector<HTMLElement>('[data-archive-view="library"]');
  const readerView = archiveRoot.querySelector<HTMLElement>('[data-archive-view="reader"]');
  const enterReaderBtns = [...archiveRoot.querySelectorAll<HTMLElement>('[data-archive-enter]')];
  const backLibraryBtns = [...archiveRoot.querySelectorAll<HTMLElement>('[data-archive-back]')];
  const readerHeading = archiveRoot.querySelector<HTMLElement>('#archive-reader-heading');

  const chapterBtns = [...archiveRoot.querySelectorAll<HTMLButtonElement>('[data-archive-tab]')];
  const panels = [...archiveRoot.querySelectorAll<HTMLElement>('[data-archive-chapter]')];
  const prevChapterBtn = archiveRoot.querySelector<HTMLButtonElement>('#archive-prev');
  const nextChapterBtn = archiveRoot.querySelector<HTMLButtonElement>('#archive-next');
  const chapterCounter = archiveRoot.querySelector<HTMLElement>('#archive-counter');
  const progressBar = archiveRoot.querySelector<HTMLElement>('#archive-progress-fill');
  const progressWrap = archiveRoot.querySelector<HTMLElement>('[role="progressbar"]');

  let activeChapter = 0;
  let lastLibraryTrigger: HTMLElement | null = enterReaderBtns[0] || null;

  const setArchiveChapter = (index: number, updateHash = true) => {
    if (panels.length === 0) return;
    activeChapter = Math.max(0, Math.min(panels.length - 1, index));

    chapterBtns.forEach((btn, idx) => {
      btn.setAttribute('aria-pressed', idx === activeChapter ? 'true' : 'false');
    });

    panels.forEach((panel, idx) => {
      const show = idx === activeChapter;
      panel.hidden = !show;
      if (show) {
        triggerFilterEnter(panel);
      }
    });

    if (prevChapterBtn) prevChapterBtn.disabled = activeChapter === 0;
    if (nextChapterBtn) nextChapterBtn.disabled = activeChapter === panels.length - 1;
    if (chapterCounter) {
      chapterCounter.textContent = `${activeChapter + 1} / ${panels.length}`;
    }
    if (progressWrap) {
      progressWrap.setAttribute('aria-valuenow', String(activeChapter + 1));
    }
    if (progressBar) {
      const ratio = (activeChapter + 1) / panels.length;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (updateHash && panels[activeChapter]?.id) {
      try {
        window.history.replaceState(null, '', `#${panels[activeChapter].id}`);
      } catch {
        // ignore history error
      }
    }
  };

  const showLibraryView = (restoreFocus = false) => {
    if (libraryView) libraryView.hidden = false;
    if (readerView) readerView.hidden = true;
    try {
      window.history.replaceState(null, '', '#library');
    } catch {
      // ignore
    }
    if (restoreFocus) {
      lastLibraryTrigger?.focus();
    }
  };

  const showReaderView = (chapterIdx = activeChapter, focusHeading = true) => {
    if (libraryView) libraryView.hidden = true;
    if (readerView) {
      readerView.hidden = false;
      triggerFilterEnter(readerView);
    }
    setArchiveChapter(chapterIdx, true);
    if (focusHeading) {
      readerHeading?.focus();
    }
  };

  enterReaderBtns.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      lastLibraryTrigger = btn;
      showReaderView(activeChapter, true);
    });
  });

  backLibraryBtns.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      showLibraryView(true);
    });
  });

  chapterBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setArchiveChapter(idx, true));
  });

  prevChapterBtn?.addEventListener('click', () => setArchiveChapter(activeChapter - 1, true));
  nextChapterBtn?.addEventListener('click', () => setArchiveChapter(activeChapter + 1, true));

  // Initial route state: default to Library view unless URL hash targets Reader or specific chapter
  const initialHash = window.location.hash.replace('#', '');
  const hashChapterIdx = panels.findIndex(
    (p) => p.id === initialHash || p.dataset.archiveChapter === initialHash
  );
  if (hashChapterIdx >= 0) {
    showReaderView(hashChapterIdx, false);
  } else if (initialHash === 'sydney-smoke' || initialHash === 'reader') {
    showReaderView(0, false);
  } else {
    showLibraryView(false);
    setArchiveChapter(0, false);
  }
}
