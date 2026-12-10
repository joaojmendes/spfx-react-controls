import { defineConfig } from '@playwright/test';

import dashboardConfig from './playwright.dashboard.config';

/**
 * Runs the Dashboard scale/rapid-resize spec, which lives outside the
 * `dashboard.spec.ts` testMatch of the main dashboard config.
 */
export default defineConfig({
  ...dashboardConfig,
  testMatch: '**/dashboard-scale.spec.ts',
  workers: 1,
  outputDir: `${process.env.SPFX_DASHBOARD_ARTIFACTS ?? 'test-results/dashboard'}/artifacts-scale`,
});
