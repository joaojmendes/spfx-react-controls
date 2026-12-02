import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface IListPickerStyles {
  container: string;
  label: string;
  listIcon: string;
}

/**
 * Styles for the ListPicker wrapper. The picker UI itself is owned by
 * `ItemPicker`; only the container, the label and the list glyph are styled
 * here.
 */
export const useListPickerStyles = (): IListPickerStyles => ({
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

  listIcon: css({
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
    // Fluent icons render as `1em` SVGs, so the font size drives their size.
    fontSize: tokens.fontSizeBase500,
    lineHeight: 1,
  }),
});
