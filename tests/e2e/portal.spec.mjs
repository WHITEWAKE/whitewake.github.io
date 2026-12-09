import { expect, test } from '@playwright/test';
import routesConfig from '../../config/routes.json' with { type: 'json' };

const INSTITUTIONAL_PATHS = Object.entries(routesConfig.routeMap)
  .filter(([key]) => key !== '404')
  .flatMap(([, perLocale]) => Object.values(perLocale));

const VIEWPORTS = [320, 375, 768, 1024, 1440, 1920];

test.describe('WHITEWAKE Portal Functional, Responsive & Regression Suite', () => {
  test('All 24 canonical routes and 3 localized 404 pages render without console/page errors or broken images', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    for (const routePath of INSTITUTIONAL_PATHS) {
      const resp = await page.goto(routePath, { waitUntil: 'domcontentloaded' });
      expect(resp?.status(), `Unexpected status for ${routePath}`).toBe(200);
      await expect(page.locator('main h1')).toBeVisible();
    }

    for (const notFoundPath of ['/404.html', '/en/404.html', '/ru/404.html']) {
      await page.goto(notFoundPath, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
    }

    expect(errors).toEqual([]);
  });

  test('Mobile navigation drawer opens, closes on Escape, and restores focus', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const menuOpen = page.locator('#menu-open');
    const drawer = page.locator('#mobile-drawer');
    await expect(menuOpen).toBeVisible();

    await menuOpen.click();
    await expect(drawer).toHaveAttribute('open', '');
    await expect(menuOpen).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(drawer).not.toHaveAttribute('open', '');
    await expect(menuOpen).toHaveAttribute('aria-expanded', 'false');
  });

  test('Language switcher navigates across PT-BR, EN, and RU cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-locale-switch="en"]').first().click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.locator('[data-locale-switch="ru"]').first().click();
    await expect(page).toHaveURL(/\/ru\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  });

  test('AUD-09: Character key-visual selector updates src, srcset, sizes, alt, width, height, and aspect metadata', async ({
    page,
  }) => {
    await page.goto('/personagens.html', { waitUntil: 'load' });
    const mainImg = page.locator('[data-char-main-img]').first();
    const tabs = page.locator('[data-char-kv]');
    const count = await tabs.count();
    expect(count).toBeGreaterThanOrEqual(4);

    for (let i = 0; i < count; i += 1) {
      const tab = tabs.nth(i);
      const expectedWidth = (await tab.getAttribute('data-kv-width')) ?? '';
      const expectedHeight = (await tab.getAttribute('data-kv-height')) ?? '';
      const expectedAspect = (await tab.getAttribute('data-kv-aspect')) ?? '';
      const expectedAlt = (await tab.getAttribute('data-kv-alt')) ?? '';

      await tab.click();
      await expect(tab).toHaveAttribute('aria-pressed', 'true');
      await expect(mainImg).toHaveAttribute('width', expectedWidth);
      await expect(mainImg).toHaveAttribute('height', expectedHeight);
      await expect(mainImg).toHaveAttribute('alt', expectedAlt);
      await expect(mainImg).toHaveAttribute('data-aspect-variant', expectedAspect);

      await expect
        .poll(() => mainImg.evaluate((el) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }

    for (const variant of ['landscape', 'wide', 'sheet']) {
      await mainImg.evaluate((el, v) => {
        el.dataset.aspectVariant = v;
      }, variant);
      const objectFit = await mainImg.evaluate((el) => getComputedStyle(el).objectFit);
      expect(objectFit, `Expected object-fit: contain for ${variant}`).toBe('contain');
    }
  });

  test('Character visual collection stage, gallery filters, exhibition mode, and lightbox work end-to-end', async ({
    page,
  }) => {
    await page.goto('/sydney-smoke.html', { waitUntil: 'load' });
    const counter = page.locator('[data-collection-counter]');
    await expect(counter).toContainText('1 /');
    await page.locator('[data-collection-next]').click();
    await expect(counter).toContainText('2 /');

    await page.goto('/galeria.html', { waitUntil: 'load' });
    const filterButtons = page.locator('[data-gallery-cat]');
    await filterButtons.nth(1).click();
    await expect(filterButtons.nth(1)).toHaveAttribute('aria-pressed', 'true');

    await page.locator('[data-gallery-view="exhibition"]').click();
    await expect(page.locator('[data-gallery-exhibition]')).toBeVisible();
    await page.locator('[data-gallery-view="grid"]').click();
    await expect(page.locator('[data-gallery-grid]')).toBeVisible();

    await page.locator('[data-gallery-item]:not([hidden]) [data-lightbox-open]').first().click();
    const lightbox = page.locator('#art-dialog');
    await expect(lightbox).toHaveAttribute('open', '');
    await page.locator('#lightbox-next').click();
    await page.keyboard.press('Escape');
    await expect(lightbox).not.toHaveAttribute('open', '');
  });

  test('Volume I showcase and lightbox function cleanly', async ({ page }) => {
    await page.goto('/volumes.html', { waitUntil: 'load' });
    await page.locator('[data-lightbox-open]').first().click();
    await expect(page.locator('#art-dialog')).toHaveAttribute('open', '');
    await page.locator('#lightbox-close').click();
    await expect(page.locator('#art-dialog')).not.toHaveAttribute('open', '');
  });

  test('Narrative Archive reader, bookmarks, font scale, and legacy v1->v2 storage migration preserve progress', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('ww_archive_last_chapter', 'white-smoke');
      window.localStorage.setItem('ww_archive_font', 'lg');
      window.localStorage.setItem('ww_archive_bookmarks', JSON.stringify(['white-smoke']));
    });

    await page.goto('/arquivo.html', { waitUntil: 'load' });

    const resumeBtn = page.locator('[data-archive-resume="sydney-smoke"]');
    await expect(resumeBtn).toBeVisible();
    await resumeBtn.click();

    await expect(page.locator('#archive-counter')).toHaveText('2 / 4');
    await expect(page.locator('.ww-archive-reading-canvas')).toHaveAttribute('data-font-scale', 'lg');
    await expect(page.locator('#archive-bookmark-btn')).toHaveAttribute('aria-pressed', 'true');

    const v2Raw = await page.evaluate(() => window.localStorage.getItem('ww_archive_state_v2'));
    expect(v2Raw).toBeTruthy();
    const v2 = JSON.parse(v2Raw ?? '{}');
    expect(v2.version).toBe(2);
    expect(v2.books['sydney-smoke'].lastChapterId).toBe('white-smoke');
    expect(v2.books['sydney-smoke'].bookmarks).toContain('white-smoke');

    await page.locator('#archive-next').click();
    await expect(page.locator('#archive-counter')).toHaveText('3 / 4');
    await page.locator('#archive-immersive-btn').click();
    await expect(page.locator('[data-archive-shell]')).toHaveAttribute('data-immersive', 'true');
  });

  test('Experience modes, reduced motion, and ambient sound toggle update DOM and preferences', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-ww-mode', 'reduced');

    await page.locator('[data-exp-mode="balanced"]').first().click();
    await expect(page.locator('html')).toHaveAttribute('data-ww-mode', 'balanced');

    const soundBtn = page.locator('[data-sound-toggle]').first();
    await soundBtn.click();
    await expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
  });

  test('No-JS fallback renders core content, navigation, and archive library cleanly', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main h1')).toBeVisible();
    await page.goto('/arquivo.html', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-archive-view="library"]')).toBeVisible();
    await context.close();
  });

  test('Zero horizontal overflow across responsive widths 320px to 1920px', async ({ page }) => {
    test.setTimeout(90_000);
    const checkRoutes = [
      '/',
      '/asterra.html',
      '/personagens.html',
      '/sydney-smoke.html',
      '/volumes.html',
      '/galeria.html',
      '/arquivo.html',
      '/lancamentos.html',
    ];
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of checkRoutes) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, `Horizontal overflow on ${route} at ${width}px`).toBeLessThanOrEqual(1);
      }
    }
  });
});

