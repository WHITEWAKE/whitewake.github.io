import { closeTopLayer } from '../core/dom';

export function initLightbox(): void {
  const lightboxDialog = document.querySelector<HTMLDialogElement>('#art-dialog');
  if (!lightboxDialog || typeof lightboxDialog.showModal !== 'function') return;
  if (lightboxDialog.dataset.wwLightboxInit === 'true') return;
  lightboxDialog.dataset.wwLightboxInit = 'true';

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

initLightbox();

