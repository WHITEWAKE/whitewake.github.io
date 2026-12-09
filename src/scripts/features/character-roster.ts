import { applyArtworkSource, triggerFilterEnter } from '../core/dom';
import { playSubtleChime } from '../core/preferences';

export function initCharacterRoster(): void {
  document.querySelectorAll<HTMLElement>('[data-character-roster]').forEach((rosterRoot) => {
    if (rosterRoot.dataset.wwRosterInit === 'true') return;
    rosterRoot.dataset.wwRosterInit = 'true';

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
  });

  document.querySelectorAll<HTMLElement>('[data-char-visual-stage]').forEach((stage) => {
    if (stage.dataset.wwVisualStageInit === 'true') return;
    stage.dataset.wwVisualStageInit = 'true';

    const mainImg = stage.querySelector<HTMLImageElement>('[data-char-main-img]');
    const tabs = [...stage.querySelectorAll<HTMLButtonElement>('[data-char-kv]')];
    if (!mainImg || tabs.length === 0) return;

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextSrc = btn.dataset.kvSrc;
        if (!nextSrc) return;

        tabs.forEach((t) => t.setAttribute('aria-pressed', t === btn ? 'true' : 'false'));
        applyArtworkSource(mainImg, {
          src: nextSrc,
          srcset: btn.dataset.kvSrcset || '',
          sizes: btn.dataset.kvSizes || mainImg.getAttribute('sizes') || undefined,
          alt: btn.dataset.kvAlt || mainImg.alt,
          width: btn.dataset.kvWidth,
          height: btn.dataset.kvHeight,
          aspectVariant: btn.dataset.kvAspect,
          objectPosition: btn.dataset.kvObjectPosition,
        });
        playSubtleChime(540);
      });
    });
  });
}

initCharacterRoster();

