export function initMediaCenter(): void {
  const root = document.querySelector<HTMLElement>('[data-media-center-root]');
  if (!root || root.dataset.wwMcInit === 'true') return;
  root.dataset.wwMcInit = 'true';

  const copiedLabel = root.dataset.copiedLabel || 'Copied';
  const copyDefaultLabel = root.dataset.copyDefaultLabel || 'Copy';

  // 1. Logo contrast stage toggle
  const stage = root.querySelector<HTMLElement>('#mc-logo-stage');
  root.querySelectorAll<HTMLButtonElement>('[data-mc-logo-bg]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!stage) return;
      const mode = btn.getAttribute('data-mc-logo-bg') || 'dark';
      stage.dataset.bg = mode;
      root.querySelectorAll<HTMLButtonElement>('[data-mc-logo-bg]').forEach((sibling) => {
        sibling.setAttribute('aria-pressed', String(sibling === btn));
      });
    });
  });

  // 2. Copyable boilerplate & token buttons
  root.querySelectorAll<HTMLButtonElement>('[data-mc-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-mc-copy') || '';
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(text);
        }
      } catch {
        // Ignore permission blocks in non-HTTPS or sandboxed environments
      }
      btn.textContent = copiedLabel;
      window.setTimeout(() => {
        btn.textContent = copyDefaultLabel;
      }, 1500);
    });
  });

  // 3. Artwork category filter & local search
  let activeCategory = 'all';
  const searchInput = root.querySelector<HTMLInputElement>('#mc-art-search');
  const cards = [...root.querySelectorAll<HTMLElement>('[data-mc-art-card]')];
  const emptyBox = root.querySelector<HTMLElement>('#mc-art-empty');

  const applyFilter = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    let visible = 0;
    cards.forEach((card) => {
      const cat = card.getAttribute('data-category') || '';
      const haystack = card.getAttribute('data-search') || '';
      const show = (activeCategory === 'all' || cat === activeCategory) && (!q || haystack.includes(q));
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (emptyBox) {
      emptyBox.hidden = visible > 0;
    }
  };

  root.querySelectorAll<HTMLButtonElement>('[data-mc-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-mc-cat') || 'all';
      root.querySelectorAll<HTMLButtonElement>('[data-mc-cat]').forEach((sibling) => {
        sibling.setAttribute('aria-pressed', String(sibling === btn));
      });
      applyFilter();
    });
  });

  searchInput?.addEventListener('input', applyFilter);

  // 4. Native HTMLDialogElement Lightbox for PUBLIC_VIEW_ONLY artwork inspection
  const dialog = document.querySelector<HTMLDialogElement>('#mc-art-dialog');
  const dlgImg = dialog?.querySelector<HTMLImageElement>('#mc-dialog-img');
  const dlgTitle = dialog?.querySelector<HTMLElement>('#mc-dialog-title');
  const dlgDesc = dialog?.querySelector<HTMLElement>('#mc-dialog-desc');
  const dlgClose = dialog?.querySelector<HTMLButtonElement>('#mc-dialog-close');

  root.querySelectorAll<HTMLButtonElement>('[data-mc-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!dialog || !dlgImg || !dlgTitle || !dlgDesc) return;
      dlgImg.src = btn.getAttribute('data-src') || '';
      dlgImg.alt = btn.getAttribute('data-title') || '';
      dlgTitle.textContent = btn.getAttribute('data-title') || '';
      dlgDesc.textContent = btn.getAttribute('data-desc') || '';
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
      dlgClose?.focus();
    });
  });

  dlgClose?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

initMediaCenter();

