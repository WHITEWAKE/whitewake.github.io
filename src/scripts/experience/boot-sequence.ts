const BOOT_KEY = 'ww_boot_seen';
let initialized = false;

export function initBootSequence(): void {
  if (initialized) return;
  initialized = true;

  const root = document.documentElement;
  const boot = document.getElementById('ww-boot-sequence');
  const bootSkip = document.getElementById('ww-boot-skip');
  let bootDone = root.dataset.wwBoot !== 'active';

  const finishBoot = () => {
    if (bootDone) return;
    bootDone = true;
    try {
      window.sessionStorage.setItem(BOOT_KEY, '1');
    } catch {
      // ignore storage errors
    }
    if (boot) {
      boot.classList.add('is-fading');
      window.setTimeout(() => {
        root.dataset.wwBoot = 'done';
      }, 480);
    } else {
      root.dataset.wwBoot = 'done';
    }
  };

  if (boot && !bootDone) {
    const autoTimer = window.setTimeout(finishBoot, 1450);
    bootSkip?.addEventListener('click', () => {
      window.clearTimeout(autoTimer);
      finishBoot();
    });
    document.addEventListener(
      'keydown',
      (ev) => {
        if (!bootDone && ev.key === 'Escape') {
          window.clearTimeout(autoTimer);
          finishBoot();
        }
      },
      { passive: true }
    );
  }
}

