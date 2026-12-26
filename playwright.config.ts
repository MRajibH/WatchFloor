import { defineConfig } from '@playwright/test';

/** Tests the finished files in out/, served like a normal website. Run `npm run build` first. */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 3,
  timeout: 30_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:3000', channel: 'chrome', viewport: { width: 1280, height: 900 } },
  webServer: { command: 'node scripts/serve.ts', url: 'http://localhost:3000', reuseExistingServer: true },
});
