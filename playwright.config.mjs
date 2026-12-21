import { defineConfig } from '@playwright/test';

// Локально — установленный Microsoft Edge (браузеры Playwright не качаем), в CI — Chromium.
const port = 8197;
export default defineConfig({
  testDir: 'e2e',
  workers: 2,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://127.0.0.1:${port}`, channel: process.env.CI ? undefined : 'msedge', headless: true },
  webServer: { command: 'node server.mjs', url: `http://127.0.0.1:${port}/`, env: { PORT: String(port) }, reuseExistingServer: false },
});
