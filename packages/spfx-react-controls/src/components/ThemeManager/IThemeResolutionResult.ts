import type { Theme } from "@fluentui/react-components";

/**
 * Outcome of resolving a theme configuration (doc §14.4). `theme` is always
 * a usable Fluent theme (safe accessible fallback on any invalid input);
 * `warning` is set when the selection could not be honored exactly, so the
 * UI can surface a recoverable message without overwriting the document.
 */
export interface IThemeResolutionResult {
  theme: Theme;
  /** Effective mode after resolving `system`/`host`. */
  appearance: "light" | "dark";
  /** Recoverable warning text when a fallback was applied; undefined when clean. */
  warning?: string;
  /**
   * Resolved canvas fill for the effective appearance (hex). Painted behind
   * neutral content surfaces: the muted surface seed for `canvasVariant`
   * "neutral", or the brand color (ramp 80 light / 40 dark) for "brand".
   * Undefined for the host source, which has no canvas variants.
   */
  canvasColor?: string;
}