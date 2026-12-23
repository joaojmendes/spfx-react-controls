import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

/**
 * Emotion styles for the PalettePicker palette cards. Colors come from
 * Fluent tokens; only the swatch fills use preset hex values (data, not theme).
 */
export const usePalettePickerStyles = (): {
  swatches: string;
  swatch: string;
  tagChip: string;
  tagChips: string;
} => ({
  swatches: css({
    display: "flex",
    gap: tokens.spacingHorizontalXXS,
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