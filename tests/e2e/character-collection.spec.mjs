import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(import.meta.dirname, '..', '..', '.local', 'v2.2-qa-screenshots');

function trackCleanErrors(page) {
  const errors = [];
  page.on('pageerror', (err) => {
    if (/ViewTransition opt-in disabled/i.test(err.message)) return;
    errors.push(`pageerror: ${err.message}`);
  });
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/kaspersky-labs\.com|gc\.kes\./i.test(text)) return;
    errors.push(`console.error: ${text}`);
  });
  return errors;
}

function attachNetworkAudits(page) {
  const ccRequests = [];
  const art03Requests = [];
  page.on('request', (req) => {
    const url = req.url();
    if (/\/assets\/character-collection\//i.test(url)) ccRequests.push(url);
    if (/art03-/i.test(url)) art03Requests.push(url);
  });
  return { ccRequests, art03Requests };
}

test.describe('WHITEWAKE V2.2 — Native Character Collection Integration & Parity', () => {
  test('Portal entrypoints navigate cleanly into Character Collection and back to Portal', async ({ page }) => {
    test.setTimeout(60_000);
    const errors = trackCleanErrors(page);
    await page.addInitScript(() => {
      try {
        window.sessionStorage.setItem('ww_boot_seen', '1');
      } catch {}
    });

    // 1. Characters page entrypoint
    await page.goto('/personagens.html', { waitUntil: 'load' });
    const portalCta = page.locator('[data-cc-portal-entry]').first();
    await expect(portalCta).toBeVisible();
    await expect(portalCta).toHaveAttribute('href', /\/character-collection\/\?character=sydney-smoke/);
    await Promise.all([page.waitForURL(/\/character-collection\/\?character=sydney-smoke/), portalCta.click()]);
    await expect(page.locator('main h1')).toContainText('Sydney Smoke');

    // Return to official profile from left rail
    const profileLink = page.locator('[data-cc-profile-link]');
    await expect(profileLink).toHaveAttribute('href', '/sydney-smoke.html');
    await Promise.all([page.waitForURL(/\/sydney-smoke\.html$/), profileLink.click()]);

    // 2. Sydney profile page entrypoint
    const profileCta = page.locator('[data-cc-profile-entry]').first();
    await expect(profileCta).toBeVisible();
    await Promise.all([page.waitForURL(/\/character-collection\/\?character=sydney-smoke/), profileCta.click()]);
    await expect(page.locator('[data-cc-stage-img]')).toBeVisible();

    // Return to Characters catalog from topbar
    const backPortal = page.locator('[data-cc-back-portal]');
    await Promise.all([page.waitForURL(/\/personagens\.html$/), backPortal.click()]);

    // 3. Home entrypoint & topbar home return
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const homeEntry = page.locator('[data-cc-home-entry]').first();
    await homeEntry.scrollIntoViewIfNeeded();
    await expect(homeEntry).toBeVisible();
    await Promise.all([page.waitForURL(/\/character-collection\/\?character=sydney-smoke/), homeEntry.click()]);
    await Promise.all([page.waitForURL(/\/$/), page.locator('[data-cc-home-link]').click()]);

    expect(errors).toEqual([]);
  });

  test('Multilingual routes (PT-BR, EN, RU) validate SEO, Cyrillic rendering, and zero ART-03 requests', async ({ page }) => {
    test.setTimeout(60_000);
    const errors = trackCleanErrors(page);
    const { art03Requests } = attachNetworkAudits(page);

    for (const [route, lang, expectedCanon, expectedTitlePart] of [
      ['/character-collection/', 'pt-BR', 'https://whitewake.github.io/character-collection/', 'Sydney Smoke'],
      ['/en/character-collection/', 'en', 'https://whitewake.github.io/en/character-collection/', 'Sydney Smoke'],
      ['/ru/character-collection/', 'ru', 'https://whitewake.github.io/ru/character-collection/', 'Sydney Smoke'],
    ]) {
      const resp = await page.goto(route, { waitUntil: 'load' });
      expect(resp?.status(), `Unexpected status for ${route}`).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expectedCanon);
      expect(await page.locator('link[rel="alternate"][hreflang]').count()).toBe(4);

      const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
      expect(jsonLd).toContain('CollectionPage');
      expect(jsonLd).toContain('Sydney Smoke');

      const title = await page.title();
      expect(title).toContain(expectedTitlePart);
      if (lang === 'ru') {
        const metaDesc = (await page.locator('meta[name="description"]').getAttribute('content')) || '';
        expect(metaDesc).toMatch(/[\u0400-\u04FF]/);
        const bodyText = await page.locator('.cc-left-rail').innerText();
        expect(bodyText).toMatch(/Профиль|Внешность/i);
      }

      const stageImg = page.locator('[data-cc-stage-img]');
      await expect(stageImg).toHaveAttribute('src', /art01-ceremonial-1200w\.webp$/);
      await expect
        .poll(() => stageImg.evaluate((el) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }

    // Locale navigation via header links
    await page.goto('/character-collection/', { waitUntil: 'domcontentloaded' });
    await Promise.all([
      page.waitForURL(/\/en\/character-collection\/$/),
      page.locator('.cc-locale-link[hreflang="en"]').click(),
    ]);
    await Promise.all([
      page.waitForURL(/\/ru\/character-collection\/$/),
      page.locator('.cc-locale-link[hreflang="ru"]').click(),
    ]);

    expect(art03Requests).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Interactive Wardrobe, 5 Expressions, ART-04 White Smoke, ?debug=1 anchor calibration, Cinematic, Photo Mode, and Preferences work cleanly', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const errors = trackCleanErrors(page);
    const { art03Requests } = attachNetworkAudits(page);

    await page.goto('/character-collection/?debug=1', { waitUntil: 'load' });
    const stageImg = page.locator('[data-cc-stage-img]');
    const anchorBox = page.locator('[data-cc-anchor-box]');

    // Verify 1 interactive outfit + 4 official illustrations in Wardrobe
    await page.locator('.cc-left-rail [data-cc-category="wardrobe"]').click();
    const outfits = page.locator('[data-cc-outfit-id]');
    expect(await outfits.count()).toBe(5);
    await page.locator('[data-cc-outfit-id="urban-black-amber"]').click();
    await expect(stageImg).toHaveAttribute('src', /\/assets\/images\/img-07\.webp$/);
    await expect(page.locator('[data-cc-stage-viewport]')).toHaveAttribute('data-stage-mode', 'illustration');

    // Return to Ceremonial transparent sprite
    await page.locator('[data-cc-outfit-id="ceremonial-white-gold"]').click();
    await expect(stageImg).toHaveAttribute('src', /art01-ceremonial-1200w\.webp$/);
    await expect(page.locator('[data-cc-stage-viewport]')).toHaveAttribute('data-stage-mode', 'transparent-sprite');

    // Switch through all 5 expressions + verify leaving restores ceremonial sprite
    await page.locator('.cc-left-rail [data-cc-category="expressions"]').click();
    const exprBtns = page.locator('[data-cc-expr-id]');
    expect(await exprBtns.count()).toBe(5);
    for (const exprId of ['neutral', 'calm', 'guarded', 'sharp-gaze', 'soft-smile']) {
      await page.locator(`[data-cc-expr-id="${exprId}"]`).click();
      await expect(stageImg).toHaveAttribute('src', new RegExp(`art02-${exprId}-1024w\\.webp$`));
      await expect
        .poll(() => stageImg.evaluate((el) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }

    // Activate Manifestation tab -> verify ART-04 + smoke layers + ?debug=1 handOrigin <= 3px drift
    await page.locator('.cc-left-rail [data-cc-category="manifestation"]').click();
    await expect(anchorBox).toHaveAttribute('data-cc-manifestation', 'active');
    await expect(stageImg).toHaveAttribute('src', /art04-manifestation-1200w\.webp$/);
    await expect
      .poll(() => stageImg.evaluate((el) => el.complete && el.naturalWidth > 0))
      .toBe(true);

    expect(await page.locator('[data-cc-mfx-layer]').count()).toBe(4);

    // Check calibrated handOrigin (0.1827, 0.2223) alignment against debug marker
    const anchorDrift = await page.evaluate(() => {
      const box = document.querySelector('[data-cc-anchor-box]').getBoundingClientRect();
      const handMark = document.querySelector('[data-cc-debug-hand]').getBoundingClientRect();
      const expectedX = box.left + box.width * 0.1827;
      const expectedY = box.top + box.height * 0.2223;
      const actualX = handMark.left + handMark.width / 2;
      const actualY = handMark.top + handMark.height / 2;
      return {
        dx: Math.abs(actualX - expectedX),
        dy: Math.abs(actualY - expectedY),
        width: box.width,
        height: box.height,
      };
    });
    expect(anchorDrift.dx).toBeLessThanOrEqual(3);
    expect(anchorDrift.dy).toBeLessThanOrEqual(3);

    // Capture desktop manifestation QA screenshot
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-1440-manifestation.png') });

    // Switch intensities + pause FX
    await page.locator('[data-cc-intensity="intensified"]').click();
    await expect(anchorBox).toHaveAttribute('data-cc-manifestation-intensity', 'intensified');
    await page.locator('[data-cc-intensity="dormant"]').click();
    await expect(anchorBox).toHaveAttribute('data-cc-manifestation-intensity', 'dormant');
    await page.locator('[data-cc-intensity="active"]').click();
    await page.locator('[data-cc-toggle-smoke-pause]').click();
    await expect(anchorBox).toHaveAttribute('data-cc-manifestation-paused', 'true');
    await page.locator('[data-cc-toggle-smoke-pause]').click();

    // Leaving Manifestation restores Wardrobe sprite cleanly & deactivates compositor
    await page.locator('.cc-left-rail [data-cc-category="identity"]').click();
    await expect(anchorBox).toHaveAttribute('data-cc-manifestation', 'off');
    await expect(stageImg).toHaveAttribute('src', /art01-ceremonial-1200w\.webp$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const rear = document.querySelector('.cc-mfx-rear');
          return rear ? getComputedStyle(rear).opacity : '0';
        })
      )
      .toBe('0');

    // Capture desktop stage QA screenshot
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'desktop-1440-stage.png') });

    // Cinematic & Photo Mode (photo-outfits hidden because <= 1 interactive outfit)
    await page.locator('[data-cc-cinematic-toggle]').click();
    await expect(page.locator('[data-cc-app]')).toHaveAttribute('data-cinematic', 'true');
    await page.locator('.cc-cinematic-bar [data-cc-photo-toggle]').click();
    await expect(page.locator('[data-cc-app]')).toHaveAttribute('data-photo-mode', 'true');
    await expect(page.locator('[data-cc-photo-outfits]')).toBeHidden();

    // Hide Photo HUD & restore via restore button
    await page.locator('[data-cc-photo-hide-ui]').click();
    await expect(page.locator('[data-cc-app]')).toHaveAttribute('data-photo-ui-hidden', 'true');
    await page.locator('[data-cc-photo-restore]').click();
    await expect(page.locator('[data-cc-app]')).toHaveAttribute('data-photo-ui-hidden', 'false');
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-cc-app]')).toHaveAttribute('data-cinematic', 'false');

    // Settings sync with ww_experience_mode
    await page.locator('[data-cc-open-settings]').click();
    await page.locator('[data-cc-preset-btn="reduced"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-cc-preset', 'reduced');
    const portalMode = await page.evaluate(() => window.localStorage.getItem('ww_experience_mode'));
    expect(portalMode).toBe('reduced');
    await page.locator('[data-cc-preset-btn="balanced"]').click();
    await page.locator('[data-cc-close-settings]').click();

    expect(art03Requests).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Route performance isolation keeps existing Portal pages free of Character Collection runtime and art assets', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    for (const portalRoute of ['/', '/personagens.html', '/sydney-smoke.html', '/imprensa.html', '/arquivo.html']) {
      const { ccRequests, art03Requests } = attachNetworkAudits(page);
      await page.goto(portalRoute, { waitUntil: 'load' });
      expect(ccRequests, `Portal route ${portalRoute} must not download Character Collection assets`).toEqual([]);
      expect(art03Requests, `Portal route ${portalRoute} must not request ART-03`).toEqual([]);
      expect(await page.locator('.cc-shell').count()).toBe(0);
    }
  });

  test('Reduced motion OS preference suppresses particle loops cleanly', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/character-collection/', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('data-cc-preset', 'reduced');
    await context.close();
  });

  test('Responsive geometry holds across 9 viewports (320px to 2560px) and mobile category switches reset panel scroll', async ({
    page,
  }) => {
    const errors = trackCleanErrors(page);
    for (const [width, height] of [
      [320, 568],
      [360, 800],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
      [2560, 1440],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto('/character-collection/', { waitUntil: 'domcontentloaded' });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow, `Horizontal overflow at ${width}x${height}`).toBeLessThanOrEqual(1);
    }

    // Mobile drawer + category scroll reset behavior at 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/character-collection/', { waitUntil: 'load' });
    await page.locator('[data-cc-mobile-drawer-toggle]').click();
    await expect(page.locator('[data-cc-app]')).toHaveAttribute('data-mobile-drawer', 'expanded');
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-390-drawer.png') });

    await page.evaluate(() => {
      const p = document.querySelector('[data-cc-context-panel]');
      if (p) p.scrollTop = 120;
    });
    await page.locator('[data-cc-mobile-pills] [data-cc-category="wardrobe"]').click();
    const scrollAfterSwitch = await page.evaluate(() => {
      const p = document.querySelector('[data-cc-context-panel]');
      return p ? p.scrollTop : -1;
    });
    expect(scrollAfterSwitch).toBe(0);

    expect(errors).toEqual([]);
  });
});

