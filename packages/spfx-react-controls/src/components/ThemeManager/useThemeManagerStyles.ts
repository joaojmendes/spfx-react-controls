import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

/**
 * Emotion styles for the ThemeManager gallery (doc §14.5). All colors and
 * spacing come from the imported Fluent UI tokens object; forced-colors and
 * focus visibility follow platform behavior (no global overrides).
 */
export const useThemeManagerStyles = (): {
  root: string;
  toolbar: string;
  gallery: string;
  card: string;
  cardSelected: string;
  cardName: string;
  swatches: string;
  swatch: string;
  previewPane: string;
  previewCard: string;
  previewCardOnCanvas: string;
  warning: string;
  sectionLabel: string;
} => ({
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
    width: "100%",
  }),
  toolbar: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalM,
  }),
  gallery: css({
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: tokens.spacingVerticalS,
  }),
  card: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingVerticalS,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    background: tokens.colorNeutralBackground1,
    cursor: "pointer",
    textAlign: "left",
    "&:hover": { background: tokens.colorNeutralBackground1Hover },
    "&:focus-visible": { outline: `2px solid ${tokens.colorStrokeFocus2}`, outlineOffset: "2px" },
  }),
  cardSelected: css({
    border: `2px solid ${tokens.colorBrandStroke2}`,
    padding: `calc(${tokens.spacingVerticalS} - 1px)`,
  }),
  cardName: css({
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  }),
  swatches: css({
    display: "flex",
    gap: tokens.spacingHorizontalXXS,
  }),
  swatch: css({
    width: "24px",
    height: "16px",
    borderRadius: tokens.borderRadiusSmall,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  }),
  previewPane: css({
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalM,
  }),
  previewCard: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
    // Content stays a neutral card so it remains readable on any canvas.
    // The variable resolves against the nested provider, so it tracks the
    // previewed theme.
    background: "var(--colorNeutralBackground1, #ffffff)",
    boxShadow: tokens.shadow4,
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
  warning: css({
    color: tokens.colorStatusDangerForeground1,
    fontSize: tokens.fontSizeBase200,
  }),
  sectionLabel: css({
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground2,
  }),
});