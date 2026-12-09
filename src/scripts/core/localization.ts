const STORAGE_KEY = 'ww_locale_choice';
let initialized = false;

function detectPreferredLocale(): 'pt-BR' | 'en' | 'ru' | null {
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    const norm = (raw || '').toLowerCase();
    if (norm.startsWith('pt')) return 'pt-BR';
    if (norm.startsWith('ru')) return 'ru';
    if (norm.startsWith('en')) return 'en';
  }
  return null;
}

export function initLocalization(): void {
  if (initialized) return;
  initialized = true;

  const localeBanner = document.querySelector<HTMLElement>('[data-locale-banner]');
  if (localeBanner) {
    const currentLocale = localeBanner.dataset.currentLocale || 'pt-BR';
    const savedChoice = (() => {
      try {
        return window.localStorage.getItem(STORAGE_KEY);
      } catch {
        return null;
      }
    })();

    if (!savedChoice) {
      const preferred = detectPreferredLocale();
      if (preferred && preferred !== currentLocale) {
        const keySuffix = preferred === 'pt-BR' ? 'Pt' : preferred === 'en' ? 'En' : 'Ru';
        const targetUrl = localeBanner.dataset[`url${keySuffix}`];
        const promptText = localeBanner.dataset[`prompt${keySuffix}`];
        const actionLabel = localeBanner.dataset[`cta${keySuffix}`];

        const msgEl = localeBanner.querySelector<HTMLElement>('[data-locale-msg]');
        const actionEl = localeBanner.querySelector<HTMLAnchorElement>('[data-locale-action]');
        const dismissEl = localeBanner.querySelector<HTMLButtonElement>('[data-locale-dismiss]');

        if (targetUrl && promptText && actionLabel && msgEl && actionEl) {
          msgEl.textContent = promptText;
          actionEl.textContent = actionLabel;
          actionEl.href = targetUrl;
          actionEl.hreflang = preferred;
          localeBanner.hidden = false;

          actionEl.addEventListener('click', () => {
            try {
              window.localStorage.setItem(STORAGE_KEY, preferred);
            } catch {
              // ignore storage errors
            }
          });

          dismissEl?.addEventListener('click', () => {
            localeBanner.hidden = true;
            try {
              window.localStorage.setItem(STORAGE_KEY, currentLocale);
            } catch {
              // ignore storage errors
            }
          });
        }
      }
    }
  }

  document.querySelectorAll<HTMLAnchorElement>('[data-locale-switch]').forEach((link) => {
    link.addEventListener('click', () => {
      const chosen = link.dataset.localeSwitch;
      if (!chosen) return;
      try {
        window.localStorage.setItem(STORAGE_KEY, chosen);
      } catch {
        // ignore storage errors
      }
    });
  });
}

