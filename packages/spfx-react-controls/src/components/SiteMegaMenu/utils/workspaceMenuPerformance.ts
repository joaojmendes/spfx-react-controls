// Copied from sharepoint-mega-menu@95de470e
// src/utils/workspaceMenuPerformance.ts.
// Adaptation (approved removal): the source `licenseReady` mark only served
// the removed licensing host, so it is not ported; the remaining marks
// (init, configReady, interactive) and the time-to-interactive measure keep
// their exact source names and semantics.
export const WORKSPACE_MENU_PERFORMANCE_MARKS = {
  init: 'spteck-mega-menu:init',
  configReady: 'spteck-mega-menu:config-ready',
  interactive: 'spteck-mega-menu:interactive',
} as const;

export const WORKSPACE_MENU_INTERACTIVE_MEASURE = 'spteck-mega-menu:time-to-interactive';

const supportsPerformanceTiming = (): boolean =>
  typeof window !== 'undefined' && typeof window.performance?.mark === 'function';

export const markWorkspaceMenuPerformance = (markName: string): void => {
  if (!supportsPerformanceTiming()) return;
  if (window.performance.getEntriesByName(markName, 'mark').length === 0) {
    window.performance.mark(markName);
  }
};

export const measureWorkspaceMenuInteractive = (): void => {
  if (!supportsPerformanceTiming()) return;
  if (window.performance.getEntriesByName(WORKSPACE_MENU_INTERACTIVE_MEASURE, 'measure').length > 0) return;
  if (window.performance.getEntriesByName(WORKSPACE_MENU_PERFORMANCE_MARKS.init, 'mark').length === 0) return;

  window.performance.measure(
    WORKSPACE_MENU_INTERACTIVE_MEASURE,
    WORKSPACE_MENU_PERFORMANCE_MARKS.init,
    WORKSPACE_MENU_PERFORMANCE_MARKS.interactive,
  );
};