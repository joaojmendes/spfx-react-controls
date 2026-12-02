import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface ISitePickerStyles {
  container: string;
  siteIcon: string;
}

/**
 * Styles for the SitePicker wrapper. The picker UI itself is owned by
 * `ItemPicker`; only the container and the site glyph are styled here.
 */
export const useSitePickerStyles = (): ISitePickerStyles => ({
  container: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    position: "relative",
  }),

  siteIcon: css({
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
    // Fluent icons render as `1em` SVGs, so the font size drives their size.
    fontSize: tokens.fontSizeBase500,
    lineHeight: 1,
  }),
});
