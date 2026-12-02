import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface IFieldPickerStyles {
  container: string;
  label: string;
  fieldIcon: string;
  clearButton: string;
}

/**
 * Styles for the FieldPicker wrapper. The picker UI itself is owned by
 * `ItemPicker`; only the container, the label and the field glyph are styled
 * here.
 */
export const useFieldPickerStyles = (): IFieldPickerStyles => ({
  container: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    position: "relative",
  }),

  label: css({
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    lineHeight: tokens.lineHeightBase300,
  }),

  fieldIcon: css({
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
    // Fluent icons render as `1em` SVGs, so the font size drives their size.
    fontSize: tokens.fontSizeBase500,
    lineHeight: 1,
  }),

  clearButton: css({
    alignSelf: "flex-start",
    background: "none",
    border: "none",
    padding: 0,
    cursor: "pointer",
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    ":hover": { textDecoration: "underline" },
    ":disabled": {
      color: tokens.colorNeutralForegroundDisabled,
      cursor: "default",
      textDecoration: "none",
    },
  }),
});
