import { expect, test } from '@playwright/test';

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

test.describe('WHITEWAKE Integrated Media Center (V2.1.2)', () => {
  test('Footer navigation opens localized Media Center routes with clean SEO and zero console errors', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        window.sessionStorage.setItem('ww_boot_seen', '1');
      } catch {}
    });
    for (const [homeUrl, mediaPath, expectedHeading] of [
      ['/', '/imprensa.html', 'Central Oficial de Imprensa WHITEWAKE'],
      ['/en/', '/en/media-center.html', 'WHITEWAKE Official Media Center'],
      ['/ru/', '/ru/media-center.html', 'Официальный Пресс-центр WHITEWAKE'],
    ]) {
      const errors = trackCleanErrors(page);
      await page.goto(homeUrl, { waitUntil: 'networkidle' });
      const footerLink = page.locator(`footer a[href="${mediaPath}"]`).first();
      await footerLink.scrollIntoViewIfNeeded();
      await expect(footerLink).toBeVisible();
      await Promise.all([
        page.waitForURL(new RegExp(`${mediaPath.replace('.', '\\.')}$`)),
        footerLink.click(),
      ]);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('main h1')).toContainText(expectedHeading);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://whitewake.github.io${mediaPath}`
      );
      expect(errors).toEqual([]);
    }
  });

  test('Artwork category filters, local search, Lightbox, logo contrast switcher, and releases work cleanly', async ({ page }) => {
    const errors = trackCleanErrors(page);
    await page.goto('/en/media-center.html', { waitUntil: 'networkidle' });

    const allCards = page.locator('[data-mc-art-card]');
    expect(await allCards.count()).toBe(13);

    await page.locator('[data-mc-cat="key-art"]').click();
    expect(await page.locator('[data-mc-art-card]:not([hidden])').count()).toBe(3);

    await page.locator('[data-mc-cat="all"]').click();
    await page.locator('#mc-art-search').fill('Sydney');
    expect(await page.locator('[data-mc-art-card]:not([hidden])').count()).toBeGreaterThanOrEqual(5);
    await page.locator('#mc-art-search').fill('NON_MATCHING_XYZ_123');
    await expect(page.locator('#mc-art-empty')).toBeVisible();
    await page.locator('#mc-art-search').fill('');

    // Lightbox open & Escape close
    await page.locator('[data-mc-inspect]').first().click();
    await expect(page.locator('#mc-art-dialog')).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(page.locator('#mc-art-dialog')).not.toHaveAttribute('open', '');

    // Logo stage dark/light switcher
    await page.locator('[data-mc-logo-bg="light"]').click();
    await expect(page.locator('#mc-logo-stage')).toHaveAttribute('data-bg', 'light');
    await page.locator('[data-mc-logo-bg="dark"]').click();
    await expect(page.locator('#mc-logo-stage')).toHaveAttribute('data-bg', 'dark');

    // Expand PR-01 release card
    await page.locator('.ww-mc-release summary').first().click();
    await expect(page.locator('.ww-mc-release').first()).toHaveAttribute('open', '');

    expect(errors).toEqual([]);
  });

  test('Every public /media/ PDF, ZIP, QR, markdown release, logo, and social asset returns HTTP 200', async ({ page, request }) => {
    const seen = new Set();
    for (const route of ['/imprensa.html', '/en/media-center.html', '/ru/media-center.html']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const hrefs = await page.locator('a[download]').evaluateAll((els) =>
        els.map((el) => el.getAttribute('href')).filter(Boolean)
      );
      expect(hrefs.length).toBeGreaterThan(20);
      for (const href of hrefs) {
        if (seen.has(href)) continue;
        seen.add(href);
        const res = await request.head(href);
        expect(res.status(), `Broken public media download: ${href}`).toBe(200);
        const len = Number(res.headers()['content-length'] || '0');
        expect(len, `Zero-byte download target: ${href}`).toBeGreaterThan(0);
      }
    }
    expect(seen.size).toBeGreaterThan(45);
  });

  test('Homepage remains route-isolated from Media Center modules and zero overflow holds from 320px to 1920px', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();

    const homeRequests = [];
    page.on('request', (req) => homeRequests.push(req.url()));
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(homeRequests.some((u) => /\.pdf$|\.zip$|media-center/i.test(u))).toBe(false);

    for (const width of [320, 390, 768, 1280, 1920]) {
      await page.setViewportSize({ width, height: 860 });
      for (const route of ['/imprensa.html', '/en/media-center.html', '/ru/media-center.html']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow, `Overflow on ${route} at ${width}px`).toBeLessThanOrEqual(1);
      }
    }

    await ctx.close();
  });
});

