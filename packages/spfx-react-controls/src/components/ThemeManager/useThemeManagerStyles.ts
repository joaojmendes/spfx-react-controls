import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

/**
 * Emotion styles for the ThemeManager layout and preview (doc §14.5). All
 * colors and spacing come from the imported Fluent UI tokens object;
 * forced-colors and focus visibility follow platform behavior (no global
 * overrides).
 */
export const useThemeManagerStyles = (): {
  root: string;
  toolbar: string;
  previewPane: string;
  previewCard: string;
  previewCardOnCanvas: string;
  sectionLabel: string;
} => ({
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    width: "100%",
  }),
  toolbar: css({
    alignItems: "flex-start",
  }),
  previewPane: css({
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    // The canvas fill tracks the previewed theme; the imported token object
    // resolves against the ambient theme outside the provider scope, so the
    // provider-supplied inline background wins when a canvas color exists.
    background: tokens.colorNeutralBackground2,
  }),
  previewCard: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow4,
    // Content stays a neutral card so it remains readable on any canvas.
    // The variable resolves inside the preview provider scope, so it tracks
    // the previewed theme (documented exception: preview surfaces must
    // resolve per-provider, which the tokens object cannot express).
    background: "var(--colorNeutralBackground1)",
  }),
  previewCardOnCanvas: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingVerticalM,
    // Transparent: the adapted theme already blends surfaces into the
    // brand canvas and inverts text/controls for contrast.
    background: "transparent",
  }),
  sectionLabel: css({
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
  }),
});