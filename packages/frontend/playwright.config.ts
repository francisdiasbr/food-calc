import { defineConfig, devices } from '@playwright/test';

/**
 * E2E do frontend. A API é toda simulada por e2e/support/mockApi.ts (fixtures sintéticas), então o
 * backend não precisa estar no ar; o relógio do navegador fica fixo em 15/10/2026 (ver e2e/support/test.ts).
 */
export default defineConfig({
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { height: 900, width: 1280 } } }],
  reporter: process.env.CI ? 'line' : 'list',
  retries: process.env.CI ? 1 : 0,
  testDir: './e2e',
  use: { baseURL: 'http://localhost:5173', trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev', reuseExistingServer: true, url: 'http://localhost:5173' },
});
