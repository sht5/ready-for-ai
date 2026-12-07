import { defineConfig } from '@playwright/test'

// E2E tests drive the BUILT app (`pnpm test:e2e` builds first) through
// Playwright's Electron support. On headless Linux wrap with `xvfb-run`.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    // Traces are expensive; record only when retrying a failure.
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
})
