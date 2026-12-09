import {
  getBookProgress,
  loadArchiveStorageState,
  saveArchiveStorageState,
  setArchiveFontScale,
  setBookLastChapter,
  toggleBookBookmark,
  type ArchiveFontScale,
} from '../../lib/archive/storage';
import { triggerFilterEnter } from '../core/dom';
import { playSubtleChime } from '../core/preferences';

export function initNarrativeArchive(): void {
  const archiveRoot = document.querySelector<HTMLElement>('[data-archive-shell]');
  if (!archiveRoot || archiveRoot.dataset.wwArchiveInit === 'true') return;
  archiveRoot.dataset.wwArchiveInit = 'true';

  const libraryView = archiveRoot.querySelector<HTMLElement>('[data-archive-view="library"]');
  const readerViews = [
    ...archiveRoot.querySelectorAll<HTMLElement>('[data-archive-book-reader]'),
  ];
  if (readerViews.length === 0) return;

  const isSingleBook = readerViews.length === 1;
  const primaryBookId = readerViews[0]?.dataset.archiveBookReader || 'sydney-smoke';
  let storageState = loadArchiveStorageState(window.localStorage, primaryBookId);

  let activeBookId = primaryBookId;
  let lastLibraryTrigger: HTMLElement | null =
    archiveRoot.querySelector<HTMLElement>('[data-archive-enter]') || null;

  const applyFontScaleGlobally = (scale: ArchiveFontScale) => {
    archiveRoot.querySelectorAll<HTMLElement>('.ww-archive-reading-canvas').forEach((canvas) => {
      canvas.dataset.fontScale = scale;
    });
    archiveRoot.querySelectorAll<HTMLButtonElement>('[data-archive-font]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.archiveFont === scale ? 'true' : 'false');
    });
  };

  applyFontScaleGlobally(storageState.fontScale);

  const bookControllers = new Map<
    string,
    {
      readerEl: HTMLElement;
      panels: HTMLElement[];
      setChapter: (idx: number, updateHash?: boolean) => void;
      getActiveChapterIndex: () => number;
    }
  >();

  const showLibraryView = (restoreFocus = false) => {
    if (libraryView) libraryView.hidden = false;
    readerViews.forEach((rv) => {
      rv.hidden = true;
    });
    try {
      window.history.replaceState(null, '', '#library');
    } catch {
      // ignore history errors
    }
    if (restoreFocus) {
      lastLibraryTrigger?.focus();
    }
  };

  const showReaderView = (bookId: string, chapterIdx = 0, focusHeading = true) => {
    const controller = bookControllers.get(bookId) ?? bookControllers.get(primaryBookId);
    if (!controller) return;
    activeBookId = controller.readerEl.dataset.archiveBookReader || primaryBookId;

    if (libraryView) libraryView.hidden = true;
    readerViews.forEach((rv) => {
      const match = rv === controller.readerEl;
      rv.hidden = !match;
      if (match) {
        triggerFilterEnter(rv);
      }
    });

    controller.setChapter(chapterIdx, true);
    if (focusHeading) {
      controller.readerEl.querySelector<HTMLElement>('[data-archive-reader-heading]')?.focus();
    }
  };

  for (const readerView of readerViews) {
    const bookId = readerView.dataset.archiveBookReader || primaryBookId;
    const chapterBtns = [
      ...readerView.querySelectorAll<HTMLButtonElement>('[data-archive-tab]'),
    ];
    const panels = [...readerView.querySelectorAll<HTMLElement>('[data-archive-chapter]')];
    const prevChapterBtn = readerView.querySelector<HTMLButtonElement>('[data-archive-prev]');
    const nextChapterBtn = readerView.querySelector<HTMLButtonElement>('[data-archive-next]');
    const chapterCounter = readerView.querySelector<HTMLElement>('[data-archive-counter]');
    const progressBar = readerView.querySelector<HTMLElement>('[data-archive-progress-fill]');
    const progressWrap = readerView.querySelector<HTMLElement>('[role="progressbar"]');
    const immersiveBtn = readerView.querySelector<HTMLButtonElement>(
      '[data-archive-immersive-btn]'
    );
    const bookmarkBtn = readerView.querySelector<HTMLButtonElement>(
      '[data-archive-bookmark-btn]'
    );
    const fontBtns = [...readerView.querySelectorAll<HTMLButtonElement>('[data-archive-font]')];
    const bookmarkMarks = [...readerView.querySelectorAll<HTMLElement>('[data-bookmark-mark]')];
    const backLibraryBtns = [...readerView.querySelectorAll<HTMLElement>('[data-archive-back]')];

    let activeChapter = 0;

    const syncBookmarkUi = () => {
      const progress = getBookProgress(storageState, bookId);
      const curId = panels[activeChapter]?.dataset.archiveChapter || '';
      const isSaved = progress.bookmarks.includes(curId);
      if (bookmarkBtn) {
        bookmarkBtn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
        bookmarkBtn.textContent = isSaved
          ? bookmarkBtn.dataset.labelRemove || 'Saved'
          : bookmarkBtn.dataset.labelAdd || 'Bookmark';
      }
      bookmarkMarks.forEach((mark) => {
        mark.hidden = !progress.bookmarks.includes(mark.dataset.bookmarkMark || '');
      });
    };

    const setChapter = (index: number, updateHash = true) => {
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
        storageState = setBookLastChapter(storageState, bookId, chId);
        saveArchiveStorageState(window.localStorage, storageState, primaryBookId);
      }
      syncBookmarkUi();

      if (updateHash && panels[activeChapter]?.id) {
        const targetHash = isSingleBook
          ? `#${panels[activeChapter].id}`
          : `#${bookId}/${chId}`;
        try {
          window.history.replaceState(null, '', targetHash);
        } catch {
          // ignore history errors
        }
      }
    };

    immersiveBtn?.addEventListener('click', () => {
      const next = archiveRoot.dataset.immersive !== 'true';
      archiveRoot.dataset.immersive = String(next);
      archiveRoot
        .querySelectorAll<HTMLButtonElement>('[data-archive-immersive-btn]')
        .forEach((b) => {
          b.setAttribute('aria-pressed', String(next));
          b.textContent = next
            ? b.dataset.labelExit || 'Exit'
            : b.dataset.labelEnter || 'Immersive';
        });
      playSubtleChime(next ? 587 : 494);
    });

    fontBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const scale = (btn.dataset.archiveFont || 'md') as ArchiveFontScale;
        storageState = setArchiveFontScale(storageState, scale);
        applyFontScaleGlobally(storageState.fontScale);
        saveArchiveStorageState(window.localStorage, storageState, primaryBookId);
      });
    });

    bookmarkBtn?.addEventListener('click', () => {
      const chId = panels[activeChapter]?.dataset.archiveChapter;
      if (!chId) return;
      storageState = toggleBookBookmark(storageState, bookId, chId);
      saveArchiveStorageState(window.localStorage, storageState, primaryBookId);
      syncBookmarkUi();
      playSubtleChime(659);
    });

    chapterBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => setChapter(idx, true));
    });

    prevChapterBtn?.addEventListener('click', () => setChapter(activeChapter - 1, true));
    nextChapterBtn?.addEventListener('click', () => setChapter(activeChapter + 1, true));

    backLibraryBtns.forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        showLibraryView(true);
      });
    });

    const enterBtns = [
      ...archiveRoot.querySelectorAll<HTMLElement>(`[data-archive-enter="${bookId}"]`),
    ];
    enterBtns.forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        lastLibraryTrigger = btn;
        showReaderView(bookId, activeChapter, true);
      });
    });

    const resumeBtn = archiveRoot.querySelector<HTMLButtonElement>(
      `[data-archive-resume="${bookId}"]`
    );
    const savedLastChapter = getBookProgress(storageState, bookId).lastChapterId;
    const savedIdx = savedLastChapter
      ? panels.findIndex((p) => p.dataset.archiveChapter === savedLastChapter)
      : -1;
    if (resumeBtn && savedIdx >= 0) {
      resumeBtn.hidden = false;
      resumeBtn.addEventListener('click', () => {
        lastLibraryTrigger = resumeBtn;
        showReaderView(bookId, savedIdx, true);
      });
    }

    syncBookmarkUi();
    bookControllers.set(bookId, {
      readerEl: readerView,
      panels,
      setChapter,
      getActiveChapterIndex: () => activeChapter,
    });
  }

  // Resolve initial URL hash across single-book & multi-book deep links
  const initialHash = window.location.hash.replace('#', '');
  let matched = false;

  if (initialHash.includes('/')) {
    const [hashBookId, hashChapterId] = initialHash.split('/');
    const ctrl = bookControllers.get(hashBookId);
    if (ctrl) {
      const chIdx = ctrl.panels.findIndex((p) => p.dataset.archiveChapter === hashChapterId);
      showReaderView(hashBookId, Math.max(0, chIdx), false);
      matched = true;
    }
  }

  if (!matched && initialHash) {
    for (const [bookId, ctrl] of bookControllers.entries()) {
      const chIdx = ctrl.panels.findIndex(
        (p) => p.id === initialHash || p.dataset.archiveChapter === initialHash
      );
      if (chIdx >= 0) {
        showReaderView(bookId, chIdx, false);
        matched = true;
        break;
      }
      if (initialHash === bookId || (initialHash === 'reader' && bookId === primaryBookId)) {
        showReaderView(bookId, 0, false);
        matched = true;
        break;
      }
    }
  }

  if (!matched) {
    showLibraryView(false);
    bookControllers.get(activeBookId)?.setChapter(0, false);
  }
}

initNarrativeArchive();

