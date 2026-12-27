import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

/**
 * Emotion styles for the ThemePicker swatch chips. Colors come from the
 * imported Fluent UI tokens object; only the swatch fills use theme data
 * (brand ramp / canvas hex values), which is allowed dynamic data, not a
 * hardcoded theme color.
 */
export const useThemePickerStyles = (): {
  swatches: string;
  swatch: string;
  tagChips: string;
  tagChip: string;
} => ({
  swatches: css({
    display: "flex",
    gap: tokens.spacingHorizontalXXS,
    flexShrink: 0,
  }),
  swatch: css({
    width: "28px",
    height: "18px",
    borderRadius: tokens.borderRadiusSmall,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  }),
  tagChips: css({
    display: "inline-flex",
    gap: "2px",
    alignItems: "center",
  }),
  tagChip: css({
    width: "10px",
    height: "10px",
    borderRadius: tokens.borderRadiusCircular,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
  }),
});