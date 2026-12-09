/**
 * WHITEWAKE Official Portal v2.1 — Client Interactions & Motion Engine
 * Progressive enhancement only; batched DOM reads/writes; accessible fallbacks.
 */
import { initExperienceSystem, playSubtleChime } from './ambient';

initExperienceSystem();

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
  const countEl = filterRoot.querySelector<HTMLElement>('[data-release-count]');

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

    if (countEl) {
      countEl.textContent = `${visibleCount} ${countEl.dataset.suffix || ''}`.trim();
    }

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

// Shared image swap helper: immediate attribute sync with synchronous decode priority
function applyArtworkSource(
  img: HTMLImageElement,
  src: string,
  srcset: string,
  alt: string,
  width?: string,
  height?: string
): void {
  img.decoding = 'sync';
  img.srcset = srcset;
  img.src = src;
  img.alt = alt;
  if (width) img.width = Number(width);
  if (height) img.height = Number(height);
}

function preloadImageUrl(src?: string): void {
  if (!src) return;
  const pre = new Image();
  pre.decoding = 'async';
  pre.src = src;
}

// 7b. Character Key-Visual Selector Tabs (EXP-04)
document.querySelectorAll<HTMLElement>('[data-char-visual-stage]').forEach((stage) => {
  const mainImg = stage.querySelector<HTMLImageElement>('[data-char-main-img]');
  const tabs = [...stage.querySelectorAll<HTMLButtonElement>('[data-char-kv]')];
  if (!mainImg || tabs.length === 0) return;

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextSrc = btn.dataset.kvSrc;
      const nextSrcset = btn.dataset.kvSrcset || '';
      const nextAlt = btn.dataset.kvAlt || mainImg.alt;
      if (!nextSrc) return;

      tabs.forEach((t) => t.setAttribute('aria-pressed', t === btn ? 'true' : 'false'));
      applyArtworkSource(mainImg, nextSrc, nextSrcset, nextAlt);
      playSubtleChime(540);
    });
  });
});

// 7c. Interactive Visual Collection & Exhibition Stages (EXP-05 & EXP-08)
document.querySelectorAll<HTMLElement>('[data-collection-stage]').forEach((stage) => {
  const mainImg = stage.querySelector<HTMLImageElement>('[data-collection-img]');
  const fullBtn = stage.querySelector<HTMLButtonElement>('[data-collection-fullscreen]');
  const tagEl = stage.querySelector<HTMLElement>('[data-collection-tag]');
  const titleEl = stage.querySelector<HTMLElement>('[data-collection-title]');
  const captionEl = stage.querySelector<HTMLElement>('[data-collection-caption]');
  const counterEl = stage.querySelector<HTMLElement>('[data-collection-counter]');
  const prevBtn = stage.querySelector<HTMLButtonElement>('[data-collection-prev]');
  const nextBtn = stage.querySelector<HTMLButtonElement>('[data-collection-next]');
  const viewport = stage.querySelector<HTMLElement>('[data-collection-viewport]');
  const thumbs = [...stage.querySelectorAll<HTMLButtonElement>('[data-collection-thumb]')];
  if (!mainImg || thumbs.length === 0) return;

  let activeIdx = 0;

  const selectArt = (index: number) => {
    activeIdx = (index + thumbs.length) % thumbs.length;
    const item = thumbs[activeIdx];
    if (!item) return;

    thumbs.forEach((t, i) => t.setAttribute('aria-pressed', i === activeIdx ? 'true' : 'false'));
    const src = item.dataset.itemSrc || '';
    const srcset = item.dataset.itemSrcset || '';
    const full = item.dataset.itemFull || src;
    const width = item.dataset.itemWidth || '';
    const height = item.dataset.itemHeight || '';
    const tag = item.dataset.itemTag || '';
    const title = item.dataset.itemTitle || '';
    const caption = item.dataset.itemCaption || '';
    const alt = item.dataset.itemAlt || '';
    const mood = item.dataset.itemMood || 'rgba(24, 22, 32, 0.55)';

    applyArtworkSource(mainImg, src, srcset, alt, width, height);
    preloadImageUrl(thumbs[(activeIdx + 1) % thumbs.length]?.dataset.itemSrc);
    preloadImageUrl(thumbs[(activeIdx - 1 + thumbs.length) % thumbs.length]?.dataset.itemSrc);

    stage.style.setProperty('--ww-stage-mood', mood);
    if (tagEl) tagEl.textContent = tag;
    if (titleEl) titleEl.textContent = title;
    if (captionEl) captionEl.textContent = caption;
    if (counterEl) counterEl.textContent = `${activeIdx + 1} / ${thumbs.length}`;

    if (fullBtn) {
      fullBtn.dataset.artSrc = full;
      fullBtn.dataset.artAlt = alt;
      fullBtn.dataset.artCaption = `${title} — ${caption}`;
      if (width) fullBtn.dataset.artWidth = width;
      if (height) fullBtn.dataset.artHeight = height;
      fullBtn.dataset.artMood = mood;
    }
  };

  thumbs.forEach((thumb, idx) => {
    thumb.addEventListener('click', () => {
      selectArt(idx);
      playSubtleChime(528);
    });
  });

  prevBtn?.addEventListener('click', () => {
    selectArt(activeIdx - 1);
    playSubtleChime(494);
  });
  nextBtn?.addEventListener('click', () => {
    selectArt(activeIdx + 1);
    playSubtleChime(587);
  });

  stage.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') {
      ev.preventDefault();
      selectArt(activeIdx - 1);
    } else if (ev.key === 'ArrowRight') {
      ev.preventDefault();
      selectArt(activeIdx + 1);
    }
  });

  if (viewport) {
    let startX = 0;
    viewport.addEventListener(
      'touchstart',
      (e) => {
        startX = e.changedTouches[0]?.clientX ?? 0;
      },
      { passive: true }
    );
    viewport.addEventListener(
      'touchend',
      (e) => {
        const dx = (e.changedTouches[0]?.clientX ?? 0) - startX;
        if (Math.abs(dx) > 42) {
          selectArt(dx > 0 ? activeIdx - 1 : activeIdx + 1);
        }
      },
      { passive: true }
    );
  }
});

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

  // EXP-08: Grid vs Exhibition Mode Toggle
  const viewBtns = galleryRoot.querySelectorAll<HTMLButtonElement>('[data-gallery-view]');
  const gridContainer = galleryRoot.querySelector<HTMLElement>('[data-gallery-grid]');
  const exhibitionStage = galleryRoot.querySelector<HTMLElement>('[data-gallery-exhibition]');
  if (viewBtns.length > 0 && gridContainer && exhibitionStage) {
    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.galleryView;
        const isExhibition = mode === 'exhibition';
        viewBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        gridContainer.hidden = isExhibition;
        exhibitionStage.hidden = !isExhibition;
        playSubtleChime(isExhibition ? 587 : 494);
      });
    });
  }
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
      if (item.dataset.artMood) {
        lightboxDialog.style.setProperty('--ww-lightbox-mood', item.dataset.artMood);
      } else {
        lightboxDialog.style.removeProperty('--ww-lightbox-mood');
      }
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

  let lbTouchStartX = 0;
  lightboxDialog.addEventListener(
    'touchstart',
    (e) => {
      lbTouchStartX = e.changedTouches[0]?.clientX ?? 0;
    },
    { passive: true }
  );
  lightboxDialog.addEventListener(
    'touchend',
    (e) => {
      if (activeVisibleTriggers.length <= 1) return;
      const dx = (e.changedTouches[0]?.clientX ?? 0) - lbTouchStartX;
      if (Math.abs(dx) > 48) {
        syncSlide(dx > 0 ? currentIdx - 1 : currentIdx + 1);
      }
    },
    { passive: true }
  );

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
  const immersiveBtn = archiveRoot.querySelector<HTMLButtonElement>('#archive-immersive-btn');
  const bookmarkBtn = archiveRoot.querySelector<HTMLButtonElement>('#archive-bookmark-btn');
  const fontBtns = [...archiveRoot.querySelectorAll<HTMLButtonElement>('[data-archive-font]')];
  const readingCanvas = archiveRoot.querySelector<HTMLElement>('.ww-archive-reading-canvas');
  const resumeBtn = archiveRoot.querySelector<HTMLButtonElement>('[data-archive-resume]');
  const bookmarkMarks = [...archiveRoot.querySelectorAll<HTMLElement>('[data-bookmark-mark]')];

  const ARCHIVE_LAST_KEY = 'ww_archive_last_chapter';
  const ARCHIVE_FONT_KEY = 'ww_archive_font';
  const ARCHIVE_BOOKMARKS_KEY = 'ww_archive_bookmarks';

  const readBookmarks = (): string[] => {
    try {
      const raw = window.localStorage.getItem(ARCHIVE_BOOKMARKS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  };

  let bookmarks = readBookmarks();

  const syncBookmarkUi = () => {
    const curId = panels[activeChapter]?.dataset.archiveChapter || '';
    const isSaved = bookmarks.includes(curId);
    if (bookmarkBtn) {
      bookmarkBtn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
      bookmarkBtn.textContent = isSaved
        ? bookmarkBtn.dataset.labelRemove || 'Saved'
        : bookmarkBtn.dataset.labelAdd || 'Bookmark';
    }
    bookmarkMarks.forEach((mark) => {
      mark.hidden = !bookmarks.includes(mark.dataset.bookmarkMark || '');
    });
  };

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
    const chId = panels[activeChapter]?.dataset.archiveChapter;
    if (updateHash && chId) {
      try {
        window.localStorage.setItem(ARCHIVE_LAST_KEY, chId);
      } catch {
        // ignore
      }
    }
    syncBookmarkUi();
    if (updateHash && panels[activeChapter]?.id) {
      try {
        window.history.replaceState(null, '', `#${panels[activeChapter].id}`);
      } catch {
        // ignore history error
      }
    }
  };

  // EXP-09: Immersive mode, Font Size, Bookmarks, Resume
  immersiveBtn?.addEventListener('click', () => {
    const next = archiveRoot.dataset.immersive !== 'true';
    archiveRoot.dataset.immersive = String(next);
    immersiveBtn.setAttribute('aria-pressed', String(next));
    immersiveBtn.textContent = next
      ? immersiveBtn.dataset.labelExit || 'Exit'
      : immersiveBtn.dataset.labelEnter || 'Immersive';
    playSubtleChime(next ? 587 : 494);
  });

  const applyFontScale = (scale: string) => {
    if (!readingCanvas) return;
    readingCanvas.dataset.fontScale = scale;
    fontBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.archiveFont === scale ? 'true' : 'false'));
  };

  try {
    const savedFont = window.localStorage.getItem(ARCHIVE_FONT_KEY);
    if (savedFont === 'sm' || savedFont === 'md' || savedFont === 'lg') applyFontScale(savedFont);
  } catch {
    // ignore
  }

  fontBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const scale = btn.dataset.archiveFont || 'md';
      applyFontScale(scale);
      try {
        window.localStorage.setItem(ARCHIVE_FONT_KEY, scale);
      } catch {
        // ignore
      }
    });
  });

  bookmarkBtn?.addEventListener('click', () => {
    const chId = panels[activeChapter]?.dataset.archiveChapter;
    if (!chId) return;
    bookmarks = bookmarks.includes(chId) ? bookmarks.filter((x) => x !== chId) : [...bookmarks, chId];
    try {
      window.localStorage.setItem(ARCHIVE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
    syncBookmarkUi();
    playSubtleChime(659);
  });

  try {
    const lastCh = window.localStorage.getItem(ARCHIVE_LAST_KEY);
    const lastIdx = lastCh ? panels.findIndex((p) => p.dataset.archiveChapter === lastCh) : -1;
    if (resumeBtn && lastIdx >= 0) {
      resumeBtn.hidden = false;
      resumeBtn.addEventListener('click', () => {
        lastLibraryTrigger = resumeBtn;
        showReaderView(lastIdx, true);
      });
    }
  } catch {
    // ignore
  }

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
