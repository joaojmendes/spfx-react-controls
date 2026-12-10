import { defineConfig } from '@playwright/test';

const sizes = {
  desktop: { width: 1600, height: 1000 },
  tablet: { width: 1024, height: 900 },
  mobile: { width: 390, height: 844 },
};

const artifactDirectory = process.env.SPFX_DASHBOARD_ARTIFACTS ?? 'test-results/dashboard';
const baseURL = 'http://127.0.0.1:5187';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/dashboard.spec.ts',
  outputDir: `${artifactDirectory}/artifacts`,
  reporter: [['list'], ['json', { outputFile: `${artifactDirectory}/results.json` }]],
  retries: 0,
  workers: 3,
  use: {
    baseURL,
    locale: 'en-US',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: (['chromium', 'webkit'] as const).flatMap((browserName) =>
    Object.entries(sizes).map(([size, viewport]) => ({
      name: `${browserName}-${size}`,
      use: {
        browserName,
        viewport,
        hasTouch: size !== 'desktop',
        isMobile: size !== 'desktop',
      },
    })),
  ),
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5187 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
});
