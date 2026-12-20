import { defineConfig } from '@playwright/test';

const port = Number(process.env.STUDIO_PORT) || 4173;
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  use: { baseURL: `http://localhost:${port}`, viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npm run build && npm run preview -- --strictPort', port, reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
