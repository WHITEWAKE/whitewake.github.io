import { triggerFilterEnter } from '../core/dom';

export function initReleaseFilters(): void {
  const filterRoot = document.querySelector<HTMLElement>('[data-release-filter-root]');
  if (!filterRoot || filterRoot.dataset.wwReleaseFilterInit === 'true') return;
  filterRoot.dataset.wwReleaseFilterInit = 'true';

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

initReleaseFilters();

