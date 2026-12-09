import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

function discoverBuiltMusicPath() {
  if (process.env.WHITEWAKE_TEST_MUSIC_URL) {
    return process.env.WHITEWAKE_TEST_MUSIC_URL;
  }
  const rDir = path.resolve('dist', 'r');
  if (!fs.existsSync(rDir)) return null;
  const dirs = fs.readdirSync(rDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  if (dirs.length === 0) return null;
  return `/r/${dirs[0].name}/`;
}

const MUSIC_PATH = discoverBuiltMusicPath();

test.describe('WHITEWAKE Exclusive Music Experience Verification', () => {
  test.skip(!MUSIC_PATH, 'No built music route present in current dist/ (institutional CI mode).');

  test('Music route enforces noindex, loads track metadata, supports controls, modes, and HTTP Range', async ({
    page,
    request,
  }) => {
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (
          text.includes('kaspersky-labs.com') ||
          text.includes("directive 'base-uri' contains 'script-src-elem'") ||
          text.includes("directive 'base-uri' contains the keyword 'none' alongside")
        ) {
          return;
        }
        errors.push(`console: ${text}`);
      }
    });
    page.on('pageerror', (err) => {
      errors.push(`pageerror: ${err.message}`);
    });

    const resp = await page.goto(MUSIC_PATH, { waitUntil: 'networkidle' });
    expect(resp?.status()).toBe(200);

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex,nofollow,noarchive,nosnippet,noimageindex'
    );
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');

    const root = page.locator('#music-experience');
    await expect(root).toBeVisible();
    await expect(page.locator('#control-play')).toBeEnabled();

    await page.locator('[data-view="lyrics"]').click();
    await expect(root).toHaveAttribute('data-mode', 'lyrics');

    await page.locator('[data-view="immersive"]').click();
    await expect(root).toHaveAttribute('data-mode', 'immersive');

    await page.locator('[data-view="now"]').click();
    await expect(root).toHaveAttribute('data-mode', 'now');

    const repeatBtn = page.locator('#control-repeat');
    await repeatBtn.click();
    await expect(repeatBtn).toHaveAttribute('aria-pressed', 'true');

    const motionBtn = page.locator('#motion-button');
    await motionBtn.click();
    await expect(motionBtn).toHaveAttribute('aria-pressed', 'true');

    const audioUrl = new URL('track.mp3', page.url()).toString();
    const rangeResp = await request.get(audioUrl, {
      headers: { Range: 'bytes=0-1023' },
    });
    expect([200, 206]).toContain(rangeResp.status());
    if (rangeResp.status() === 206) {
      expect(rangeResp.headers()['accept-ranges']).toBe('bytes');
    }

    await page.setViewportSize({ width: 320, height: 740 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
});

