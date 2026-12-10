const BOOT_SESSION_KEY = 'ww_cc_boot_seen_v1';
const PORTAL_BOOT_KEY = 'ww_boot_seen';

export interface BootSequenceHandle {
  dismiss: () => void;
  destroy: () => void;
}

/**
 * Skippable opening reveal that coordinates with the official portal boot flag
 * (`ww_boot_seen`) and internal same-origin navigation so transitions from Characters
 * or Sydney Smoke never force a second intro screen.
 */
export function initBootSequence(
  overlayEl: HTMLElement | null,
  primaryAssetSrc: string,
  reducedMotion: boolean
): BootSequenceHandle {
  if (!overlayEl) {
    return { dismiss: () => {}, destroy: () => {} };
  }

  let finished = false;
  let maxTimer: number | null = null;
  let removeTimer: number | null = null;

  const dismiss = () => {
    if (finished) return;
    finished = true;
    if (maxTimer !== null) window.clearTimeout(maxTimer);
    overlayEl.classList.add('is-leaving');
    overlayEl.setAttribute('aria-hidden', 'true');
    try {
      window.sessionStorage.setItem(BOOT_SESSION_KEY, '1');
      window.sessionStorage.setItem(PORTAL_BOOT_KEY, '1');
    } catch {
      // Ignore storage errors cleanly.
    }
    removeTimer = window.setTimeout(() => {
      overlayEl.hidden = true;
    }, reducedMotion ? 20 : 380);
  };

  let alreadySeen = false;
  let internalEntry = false;
  try {
    alreadySeen =
      window.sessionStorage.getItem(BOOT_SESSION_KEY) === '1' ||
      window.sessionStorage.getItem(PORTAL_BOOT_KEY) === '1';
    if (typeof document !== 'undefined' && document.referrer) {
      internalEntry = new URL(document.referrer).origin === window.location.origin;
    }
  } catch {
    alreadySeen = false;
    internalEntry = false;
  }

  if (reducedMotion || alreadySeen || internalEntry) {
    try {
      window.sessionStorage.setItem(BOOT_SESSION_KEY, '1');
    } catch {
      // ignore
    }
    overlayEl.hidden = true;
    overlayEl.setAttribute('aria-hidden', 'true');
    return { dismiss: () => {}, destroy: () => {} };
  }

  const skipBtn = overlayEl.querySelector<HTMLButtonElement>('[data-cc-boot-skip]');
  const onSkip = () => dismiss();
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      dismiss();
    }
  };
  skipBtn?.addEventListener('click', onSkip);
  overlayEl.addEventListener('click', (e) => {
    if (e.target === overlayEl) dismiss();
  });
  window.addEventListener('keydown', onKeyDown, { once: true });

  if (primaryAssetSrc) {
    const img = new Image();
    img.src = primaryAssetSrc;
    const onReady = () => {
      window.setTimeout(dismiss, 240);
    };
    if (img.complete) {
      onReady();
    } else {
      img.addEventListener('load', onReady, { once: true });
      img.addEventListener('error', onReady, { once: true });
    }
  }
  maxTimer = window.setTimeout(dismiss, 900);

  return {
    dismiss,
    destroy: () => {
      if (maxTimer !== null) window.clearTimeout(maxTimer);
      if (removeTimer !== null) window.clearTimeout(removeTimer);
      skipBtn?.removeEventListener('click', onSkip);
      window.removeEventListener('keydown', onKeyDown);
    },
  };
}

