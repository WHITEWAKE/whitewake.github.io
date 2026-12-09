import { triggerFilterEnter } from '../core/dom';
import { playSubtleChime } from '../core/preferences';

export function initGalleryFeature(): void {
  const galleryRoot = document.querySelector<HTMLElement>('[data-gallery-filter-root]');
  if (!galleryRoot || galleryRoot.dataset.wwGalleryInit === 'true') return;
  galleryRoot.dataset.wwGalleryInit = 'true';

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

initGalleryFeature();

