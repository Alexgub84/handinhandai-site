import { defineConfig, devices } from '@playwright/test';

// The sign-up flows (issue #323) on the built site: `npm run build` first. The
// spec starts its own `wrangler pages dev`, D1 and Sasha stub on free ports.
export default defineConfig({
  testDir: './tests',
  testMatch: '*.e2e.spec.ts',
  forbidOnly: !!process.env.CI,
  // No retry: a flow that passes only the second time is a fault to read.
  retries: 0,
  workers: 1,
  reporter: 'list',
  // Every D1 read starts wrangler again, a few seconds each on a CI runner.
  timeout: 90_000,
  use: {
    ...devices['Desktop Chrome'],
    // The page drops past dates on the visitor's clock; the server uses Israel's day.
    timezoneId: 'Asia/Jerusalem',
    trace: 'retain-on-failure',
  },
});
