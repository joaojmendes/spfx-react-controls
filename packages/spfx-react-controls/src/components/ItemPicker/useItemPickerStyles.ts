import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface IItemPickerStyles {
  container: string;
  tagPickerControl: string;
  tagPickerInput: string;
  tagMedia: string;
  pickerList: string;
  option: string;
  optionContent: string;
  optionPrimary: string;
  optionSecondary: string;
  retryButton: string;
  treeRow: string;
  treeToggle: string;
  treeTogglePlaceholder: string;
  treeToggleIcon: string;
  treeToggleIconExpanded: string;
  treeLabel: string;
  treeLoadingRow: string;
}

export const useItemPickerStyles = (): IItemPickerStyles => {
  return {
    container: css({
      display: "flex",
      flexDirection: "column",
      gap: tokens.spacingVerticalS,
      position: "relative",
    }),

    tagMedia: css({
      display: "inline-flex",
      alignItems: "center",
      // Fluent icons render as `1em` SVGs; the tag text is 14px, so bump the
      // media glyph to stay legible next to it.
      fontSize: tokens.fontSizeBase400,
      lineHeight: 1,
    }),

    pickerList: css({
      // Fluent's Listbox sets `max-height: 80vh` with an atomic class of equal
      // specificity, so `&&` is required for this cap to win the cascade.
      "&&": {
        maxHeight: 300,
      },
      overflowY: "auto",
      overflowX: "hidden",
      backgroundColor: tokens.colorNeutralBackground1,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusMedium,
      boxShadow: tokens.shadow16,
      scrollbarColor: `${tokens.colorBrandForeground1} ${tokens.colorNeutralBackground1}`,
      scrollbarWidth: "thin",
      // Fluent renders the listbox as a flex column. Without this, rows shrink
      // to fit the max-height and clip their own text instead of scrolling.
      "& > *": {
        flexShrink: 0,
      },
      "&::-webkit-scrollbar-track": {
        borderRadius: 10,
        borderWidth: 1,
      },
      "&::-webkit-scrollbar-thumb": {
        borderRadius: 10,
        borderWidth: 1,
      },
      "&::-webkit-scrollbar": {
        height: 7,
        width: 7,
      },
    }),

    option: css({
      // Constrain the option so long labels (e.g. site URLs) can truncate
      // instead of widening the list and forcing a horizontal scrollbar.
      display: "flex",
      alignItems: "center",
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      overflow: "hidden",
      // The listbox is a flex column with a max-height, so rows would shrink
      // and clip their own text instead of scrolling. Keep the natural height.
      flexShrink: 0,
    }),

    optionContent: css({
      // Must grow to fill the space left by the media/avatar, otherwise the
      // column shrink-wraps to the primary label and clips far too early.
      display: "flex",
      flexDirection: "column",
      flex: "1 1 auto",
      gap: tokens.spacingVerticalXXS,
      minWidth: 0,
      overflow: "hidden",
    }),

    optionPrimary: css({
      display: "block",
      width: "100%",
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontFamily: tokens.fontFamilyBase,
      fontSize: tokens.fontSizeBase300,
      lineHeight: tokens.lineHeightBase300,
      fontWeight: tokens.fontWeightSemibold,
      color: tokens.colorNeutralForeground1,
    }),

    optionSecondary: css({
      display: "block",
      width: "100%",
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontFamily: tokens.fontFamilyBase,
      fontSize: tokens.fontSizeBase200,
      lineHeight: tokens.lineHeightBase200,
      color: tokens.colorNeutralForeground3,
      fontWeight: tokens.fontWeightRegular,
    }),

    retryButton: css({
      alignSelf: "flex-start",
      marginTop: tokens.spacingVerticalXXS,
      padding: 0,
      border: "none",
      background: "none",
      color: tokens.colorBrandForeground1,
      fontFamily: "inherit",
      fontSize: tokens.fontSizeBase200,
      fontWeight: tokens.fontWeightSemibold as unknown as number,
      cursor: "pointer",
      textDecoration: "underline",
      ":hover": {
        color: tokens.colorBrandForeground2Hover,
      },
      ":focus-visible": {
        outline: `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`,
        outlineOffset: tokens.spacingHorizontalXXS,
        borderRadius: tokens.borderRadiusSmall,
      },
    }),

    tagPickerControl: css({
      
      
    }),

    tagPickerInput: css({
      backgroundColor: "transparent",
      border: "none",
      outline: "none",
      fontSize: tokens.fontSizeBase300,
      "&::placeholder": {
        color: tokens.colorNeutralForeground4,
      },
      "&:focus": {
        outline: "none",
      },
    }),

    treeRow: css({
      display: "flex",
      alignItems: "center",
      gap: tokens.spacingHorizontalXS,
      flex: "1 1 auto",
      minWidth: 0,
      overflow: "hidden",
    }),

    treeToggle: css({
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      width: 24,
      height: 24,
      padding: 0,
      border: "none",
      borderRadius: tokens.borderRadiusSmall,
      background: "none",
      color: tokens.colorNeutralForeground2,
      cursor: "pointer",
      ":hover": {
        backgroundColor: tokens.colorNeutralBackground1Hover,
        color: tokens.colorNeutralForeground1,
      },
      ":focus-visible": {
        outline: `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`,
        outlineOffset: tokens.spacingHorizontalXXS,
      },
    }),

    treeTogglePlaceholder: css({
      display: "inline-block",
      flexShrink: 0,
      width: 24,
      height: 24,
    }),

    treeToggleIcon: css({
      // Fluent icons render as `1em` SVGs, so the font size drives their size.
      fontSize: tokens.fontSizeBase400,
      transitionProperty: "transform",
      transitionDuration: tokens.durationNormal,
      transitionTimingFunction: tokens.curveEasyEase,
      transform: "rotate(0deg)",
    }),

    treeToggleIconExpanded: css({
      transform: "rotate(90deg)",
    }),

    treeLabel: css({
      display: "flex",
      flexDirection: "column",
      flex: "1 1 auto",
      gap: tokens.spacingVerticalXXS,
      minWidth: 0,
      overflow: "hidden",
    }),

    treeLoadingRow: css({
      display: "flex",
      alignItems: "center",
      color: tokens.colorNeutralForeground3,
      fontSize: tokens.fontSizeBase200,
      paddingBlock: tokens.spacingVerticalXXS,
    }),
  };
};
