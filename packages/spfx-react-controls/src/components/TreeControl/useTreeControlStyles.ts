import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface ITreeControlStyles {
  container: string;
  label: string;
  tree: string;
  node: string;
  nodeSelected: string;
  nodeDisabled: string;
  nodeRow: string;
  toggle: string;
  togglePlaceholder: string;
  toggleIcon: string;
  toggleIconExpanded: string;
  checkbox: string;
  media: string;
  content: string;
  actions: string;
  primary: string;
  secondary: string;
  status: string;
  retryButton: string;
  empty: string;
}

export const useTreeControlStyles = (): ITreeControlStyles => {
  return {
    container: css({
      display: "flex",
      flexDirection: "column",
      gap: tokens.spacingVerticalXS,
      minWidth: 0,
    }),

    label: css({
      fontFamily: tokens.fontFamilyBase,
      fontSize: tokens.fontSizeBase300,
      lineHeight: tokens.lineHeightBase300,
      fontWeight: tokens.fontWeightSemibold,
      color: tokens.colorNeutralForeground1,
    }),

    tree: css({
      display: "flex",
      flexDirection: "column",
      overflowY: "auto",
      overflowX: "hidden",
      backgroundColor: tokens.colorNeutralBackground1,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusMedium,
      paddingBlock: tokens.spacingVerticalXXS,
      scrollbarColor: `${tokens.colorBrandForeground1} ${tokens.colorNeutralBackground1}`,
      scrollbarWidth: "thin",
      "&::-webkit-scrollbar": {
        height: 7,
        width: 7,
      },
      "&::-webkit-scrollbar-track": {
        borderRadius: 10,
        borderWidth: 1,
      },
      "&::-webkit-scrollbar-thumb": {
        borderRadius: 10,
        borderWidth: 1,
      },
    }),

    node: css({
      display: "flex",
      flexDirection: "column",
      minWidth: 0,
      outline: "none",
      "&:focus-visible > [data-tree-row]": {
        outline: `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`,
        outlineOffset: `-${tokens.strokeWidthThick}`,
      },
    }),

    nodeRow: css({
      display: "flex",
      alignItems: "center",
      gap: tokens.spacingHorizontalXS,
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      paddingBlock: tokens.spacingVerticalXXS,
      paddingRight: tokens.spacingHorizontalS,
      borderRadius: tokens.borderRadiusSmall,
      cursor: "pointer",
      color: tokens.colorNeutralForeground1,
      ":hover": {
        backgroundColor: tokens.colorNeutralBackground1Hover,
      },
      ":focus-visible": {
        outline: `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`,
        outlineOffset: `-${tokens.strokeWidthThick}`,
      },
    }),

    nodeSelected: css({
      backgroundColor: tokens.colorNeutralBackground1Selected,
      ":hover": {
        backgroundColor: tokens.colorNeutralBackground1Selected,
      },
    }),

    nodeDisabled: css({
      color: tokens.colorNeutralForegroundDisabled,
      cursor: "not-allowed",
      ":hover": {
        backgroundColor: "transparent",
      },
    }),

    toggle: css({
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      marginInlineStart: tokens.spacingHorizontalXS,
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

    togglePlaceholder: css({
      display: "inline-block",
      flexShrink: 0,
      marginInlineStart: tokens.spacingHorizontalXS,
      width: 24,
      height: 24,
    }),

    toggleIcon: css({
      // Fluent icons render as `1em` SVGs, so the font size drives their size.
      fontSize: tokens.fontSizeBase400,
      transitionProperty: "transform",
      transitionDuration: tokens.durationNormal,
      transitionTimingFunction: tokens.curveEasyEase,
      transform: "rotate(0deg)",
    }),

    toggleIconExpanded: css({
      transform: "rotate(90deg)",
    }),

    checkbox: css({
      flexShrink: 0,
    }),

    media: css({
      display: "inline-flex",
      alignItems: "center",
      flexShrink: 0,
      fontSize: tokens.fontSizeBase400,
      lineHeight: 1,
    }),

    content: css({
      display: "flex",
      flexDirection: "column",
      flex: "1 1 auto",
      gap: tokens.spacingVerticalXXS,
      minWidth: 0,
      overflow: "hidden",
    }),

    actions: css({
      display: "flex",
      alignItems: "center",
      flexShrink: 0,
      opacity: 0,
      transitionProperty: "opacity",
      transitionDuration: tokens.durationFast,
      transitionTimingFunction: tokens.curveEasyEase,
      "[data-tree-row]:hover &, [data-tree-row]:focus-within &": {
        opacity: 1,
      },
      "[aria-selected='true'] > [data-tree-row] &": {
        opacity: 1,
      },
    }),

    primary: css({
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
    }),

    secondary: css({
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

    status: css({
      display: "flex",
      alignItems: "center",
      gap: tokens.spacingHorizontalXS,
      color: tokens.colorNeutralForeground3,
      fontFamily: tokens.fontFamilyBase,
      fontSize: tokens.fontSizeBase200,
      lineHeight: tokens.lineHeightBase200,
      paddingBlock: tokens.spacingVerticalXXS,
    }),

    retryButton: css({
      padding: 0,
      border: "none",
      background: "none",
      color: tokens.colorBrandForeground1,
      fontFamily: "inherit",
      fontSize: tokens.fontSizeBase200,
      fontWeight: tokens.fontWeightSemibold,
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

    empty: css({
      color: tokens.colorNeutralForeground3,
      fontFamily: tokens.fontFamilyBase,
      fontSize: tokens.fontSizeBase200,
      padding: tokens.spacingVerticalS,
      textAlign: "center",
    }),
  };
};
