export interface ArtworkSourceOptions {
  src: string;
  srcset?: string;
  sizes?: string;
  alt: string;
  width?: number | string;
  height?: number | string;
  aspectVariant?: string;
  objectPosition?: string;
}

function parsePositiveDimension(value?: number | string): number | undefined {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : undefined;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  }
  return undefined;
}

/**
 * Synchronously updates image source, responsive variants, intrinsic dimensions,
 * and framing metadata without leaving stale sizing attributes.
 */
export function applyArtworkSource(
  img: HTMLImageElement,
  options: ArtworkSourceOptions
): void {
  img.decoding = 'sync';
  if (options.sizes !== undefined) {
    if (options.sizes) {
      img.sizes = options.sizes;
    } else {
      img.removeAttribute('sizes');
    }
  }
  img.srcset = options.srcset ?? '';
  img.src = options.src;
  img.alt = options.alt;

  const w = parsePositiveDimension(options.width);
  const h = parsePositiveDimension(options.height);
  if (w !== undefined) {
    img.width = w;
  }
  if (h !== undefined) {
    img.height = h;
  }
  if (w !== undefined && h !== undefined) {
    img.style.setProperty('--ww-art-aspect', `${w} / ${h}`);
  } else {
    img.style.removeProperty('--ww-art-aspect');
  }

  if (options.aspectVariant) {
    img.dataset.aspectVariant = options.aspectVariant;
  } else {
    delete img.dataset.aspectVariant;
  }

  if (options.objectPosition) {
    img.style.objectPosition = options.objectPosition;
  } else if (options.objectPosition === '') {
    img.style.removeProperty('object-position');
  }
}

export function preloadImageUrl(src?: string): void {
  if (!src) return;
  const pre = new Image();
  pre.decoding = 'async';
  pre.src = src;
}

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

export function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

export async function closeTopLayer(dialog: HTMLDialogElement): Promise<void> {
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

export function triggerFilterEnter(el: HTMLElement): void {
  el.classList.remove('is-filter-entering');
  el.setAttribute('data-reveal-state', 'visible');
  requestAnimationFrame(() => {
    el.classList.add('is-filter-entering');
  });
}

