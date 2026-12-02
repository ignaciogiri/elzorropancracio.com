import { defineConfig } from '@playwright/test'

// Own port, so a dev server of another project on :3000 is never reused.
const port = Number(process.env.E2E_PORT ?? 3100)
const baseURL = `http://localhost:${port}`

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: '**/play.e2e.ts',
      use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } },
    },
    {
      // Full Chromium on the machine's GPU: the headless shell's software
      // WebGL is too slow for the flights to land in time.
      name: 'webgl',
      testMatch: '**/play.e2e.ts',
      use: {
        browserName: 'chromium',
        channel: 'chromium',
        viewport: { width: 1440, height: 900 },
        launchOptions: {
          args: [
            ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []),
            '--enable-gpu',
            '--ignore-gpu-blocklist',
            '--autoplay-policy=no-user-gesture-required',
          ],
        },
      },
    },
  ],
  webServer: {
    // Production build: dev never exercises prerendering or the cache.
    command: `bun run start --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
