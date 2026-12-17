import { defineConfig } from '@playwright/test';

const artifactDirectory = process.env.SPFX_TEXTCONTROL_ARTIFACTS ?? 'test-results/text-control';
const baseURL = 'http://127.0.0.1:5188';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/text-control-fonts.spec.ts',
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
      name: 'chromium-desktop',
      use: {
        browserName: 'chromium',
        viewport: { width: 1600, height: 1000 },
      },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5188 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
});