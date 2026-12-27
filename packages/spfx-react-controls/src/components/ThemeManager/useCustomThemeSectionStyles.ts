import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

/**
 * Emotion styles for the custom theme authoring section (doc §14.5, T3).
 * All colors and spacing come from Fluent UI tokens; no global overrides.
 */
export const useCustomThemeSectionStyles = (): {
  root: string;
  sectionTitle: string;
  list: string;
  row: string;
  rowSelected: string;
  rowSelectButton: string;
  rowName: string;
  rowActions: string;
  swatches: string;
  swatch: string;
} => ({
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    width: "100%",
  }),
  sectionTitle: css({
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  }),
  list: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXS,
  }),
  row: css({
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    background: tokens.colorNeutralBackground1,
  }),
  rowSelected: css({
    border: `2px solid ${tokens.colorBrandStroke2}`,
    padding: `calc(${tokens.spacingVerticalXS} - 1px) calc(${tokens.spacingHorizontalS} - 1px)`,
  }),
  rowSelectButton: css({
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    flex: 1,
    justifyContent: "flex-start",
    minWidth: 0,
  }),
  rowName: css({
    flex: 1,
    minWidth: 0,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  }),
  rowActions: css({
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXXS,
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
});