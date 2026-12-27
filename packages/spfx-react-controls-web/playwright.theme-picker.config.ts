import { defineConfig } from '@playwright/test';

const artifactDirectory = process.env.SPFX_THEME_PICKER_ARTIFACTS ?? 'test-results/theme-picker';
const baseURL = 'http://127.0.0.1:5198';

export default defineConfig({
  testDir: './e2e',
  testMatch: ['**/theme-picker.spec.ts'],
  outputDir: `${artifactDirectory}/artifacts`,
  reporter: [['list'], ['json', { outputFile: `${artifactDirectory}/results.json` }]],
  retries: 0,
  workers: 1,
  use: {
    baseURL,
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'narrow-widths',
      use: {
        browserName: 'chromium',
        // Mobile-class widths from the acceptance criteria.
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5198 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
});