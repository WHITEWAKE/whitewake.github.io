/**
 * WHITEWAKE Official Portal v2.0 — Client Interactions
 * Progressive enhancement only; zero synchronous layout reads/writes.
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

// 2. Accessible Native <dialog> Mobile Navigation Drawer
const menuBtn = document.querySelector<HTMLButtonElement>('#menu-open');
const drawer = document.querySelector<HTMLDialogElement>('#mobile-drawer');
const drawerCloseBtn = document.querySelector<HTMLButtonElement>('#drawer-close');

if (menuBtn && drawer && typeof drawer.showModal === 'function') {
  const openDrawer = () => {
    drawer.showModal();
    menuBtn.setAttribute('aria-expanded', 'true');
  };

  const closeDrawer = () => {
    if (drawer.open) {
      drawer.close();
    }
  };

  menuBtn.addEventListener('click', openDrawer);
  drawerCloseBtn?.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) {
      closeDrawer();
    }
  });

  drawer.querySelectorAll<HTMLAnchorElement>('.ww-drawer-nav a').forEach((link) => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });

  drawer.addEventListener('close', () => {
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.focus();
  });
}

// 3. Non-intrusive Out-of-Flow Language Suggestion Overlay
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

// 4. Release Category Filter (Releases Center Page)
const filterRoot = document.querySelector<HTMLElement>('[data-release-filter-root]');
if (filterRoot) {
  const buttons = filterRoot.querySelectorAll<HTMLButtonElement>('[data-filter-cat]');
  const cards = filterRoot.querySelectorAll<HTMLElement>('[data-release-card]');
  const emptyState = filterRoot.querySelector<HTMLElement>('[data-release-empty]');
  const resetBtn = filterRoot.querySelector<HTMLButtonElement>('[data-filter-reset]');

  const applyCategoryFilter = (category: string) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.filterCat === category;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    let visibleCount = 0;
    cards.forEach((card) => {
      const match = category === 'all' || card.dataset.releaseCat === category;
      card.hidden = !match;
      if (match) visibleCount += 1;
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

  resetBtn?.addEventListener('click', () => {
    applyCategoryFilter('all');
  });
}

// 5. Progressive Character Roster Selector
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
        panel.hidden = panel.dataset.charPanel !== targetId;
      });
    });
  });
}

// 6. Keep progressive sections visible without post-FCP style invalidation
document.querySelectorAll<HTMLElement>('.ww-reveal').forEach((el) => {
  el.dataset.reveal = 'visible';
});

// 7. Gallery Category Filter + Accessible Native <dialog> Lightbox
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
      if (matches) count += 1;
    });

    if (emptyState) {
      emptyState.hidden = count > 0;
    }
  };

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyGalleryFilter(btn.dataset.galleryCat || 'all');
    });
  });

  resetBtn?.addEventListener('click', () => {
    applyGalleryFilter('all');
  });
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
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeVisibleTriggers = triggers.filter((t) => !t.closest<HTMLElement>('[data-gallery-item]')?.hidden);
      if (activeVisibleTriggers.length === 0) activeVisibleTriggers = triggers;
      const startIndex = Math.max(0, activeVisibleTriggers.indexOf(btn));
      lastFocusedTrigger = btn;
      syncSlide(startIndex);
      lightboxDialog.showModal();
    });
  });

  prevBtn?.addEventListener('click', () => syncSlide(currentIdx - 1));
  nextBtn?.addEventListener('click', () => syncSlide(currentIdx + 1));
  closeBtn?.addEventListener('click', () => {
    if (lightboxDialog.open) lightboxDialog.close();
  });

  lightboxDialog.addEventListener('click', (event) => {
    if (event.target === lightboxDialog) {
      lightboxDialog.close();
    }
  });

  lightboxDialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      syncSlide(currentIdx - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      syncSlide(currentIdx + 1);
    }
  });

  lightboxDialog.addEventListener('close', () => {
    lastFocusedTrigger?.focus();
  });
}

// 8. Narrative Archive 2D Editorial Chapter Selector
const archiveReader = document.querySelector<HTMLElement>('[data-archive-reader]');
if (archiveReader) {
  const chapterBtns = [...archiveReader.querySelectorAll<HTMLButtonElement>('[data-archive-tab]')];
  const panels = [...archiveReader.querySelectorAll<HTMLElement>('[data-archive-chapter]')];
  const prevChapterBtn = archiveReader.querySelector<HTMLButtonElement>('#archive-prev');
  const nextChapterBtn = archiveReader.querySelector<HTMLButtonElement>('#archive-next');
  const chapterCounter = archiveReader.querySelector<HTMLElement>('#archive-counter');
  let activeChapter = 0;

  const setArchiveChapter = (index: number) => {
    if (panels.length === 0) return;
    activeChapter = Math.max(0, Math.min(panels.length - 1, index));

    chapterBtns.forEach((btn, idx) => {
      const selected = idx === activeChapter;
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    panels.forEach((panel, idx) => {
      panel.hidden = idx !== activeChapter;
    });

    if (prevChapterBtn) prevChapterBtn.disabled = activeChapter === 0;
    if (nextChapterBtn) nextChapterBtn.disabled = activeChapter === panels.length - 1;
    if (chapterCounter) {
      chapterCounter.textContent = `${activeChapter + 1} / ${panels.length}`;
    }
  };

  chapterBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => setArchiveChapter(idx));
  });

  prevChapterBtn?.addEventListener('click', () => setArchiveChapter(activeChapter - 1));
  nextChapterBtn?.addEventListener('click', () => setArchiveChapter(activeChapter + 1));
}
