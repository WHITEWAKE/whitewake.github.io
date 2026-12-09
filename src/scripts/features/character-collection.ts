import { applyArtworkSource, preloadImageUrl } from '../core/dom';
import { playSubtleChime } from '../core/preferences';

export function initCharacterCollection(): void {
  document.querySelectorAll<HTMLElement>('[data-collection-stage]').forEach((stage) => {
    if (stage.dataset.wwCollectionInit === 'true') return;
    stage.dataset.wwCollectionInit = 'true';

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

      applyArtworkSource(mainImg, {
        src,
        srcset,
        sizes: mainImg.getAttribute('sizes') || undefined,
        alt,
        width,
        height,
      });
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
}

initCharacterCollection();

