import type { Theme } from "@fluentui/react-components";

/**
 * Props of the ThemeManager live preview pane: a real component
 * composition rendered under the SPTECK FluentUIProvider with the resolved
 * theme, so every token change is visually verifiable (doc §14.5).
 */
export interface IThemeManagerPreviewProps {
  /** Resolved effective theme for the preview (and its portals). */
  theme: Theme;
  /** Resolved canvas fill for the preview surface (brand variant). */
  canvasColor?: string;
  /**
   * When "brand", content blends into the brand canvas (the adapted theme
   * already inverts surfaces and text); otherwise content stays a neutral
   * card on the muted canvas.
   */
  invertedCanvas: boolean;
  /** Optional host-supplied replacement for the default sample content. */
  children?: React.ReactNode;
}