import { defineConfig, devices } from '@playwright/test';

const liveBaseUrl = process.env.LIVE_BASE_URL?.trim();
const port = Number(process.env.E2E_PORT || 4321);
const baseURL = liveBaseUrl || `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: /.*\.spec\.mjs$/,
  timeout: 30_000,
  expect: {
    timeout: 8_000,
  },
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        ...(process.env.CI ? {} : { channel: 'chrome' }),
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
  webServer: liveBaseUrl
    ? undefined
    : {
        command: 'node tests/e2e/static-server.mjs',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 15_000,
      },
});

