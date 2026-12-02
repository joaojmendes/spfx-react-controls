import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface IFolderPickerStyles {
  container: string;
  label: string;
  folderIcon: string;
  trigger: string;
  triggerOpen: string;
  triggerDisabled: string;
  tagGroup: string;
  tagMedia: string;
  placeholder: string;
  chevron: string;
  chevronOpen: string;
  surface: string;
  treeArea: string;
  status: string;
  footer: string;
}

/**
 * Styles for the FolderPicker.
 *
 * The picker owns its whole surface: a combobox-like trigger that shows the
 * committed folders as tags, and a popover that hosts the folder tree plus the
 * OK / Cancel actions.
 */
export const useFolderPickerStyles = (): IFolderPickerStyles => ({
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

  folderIcon: css({
    color: tokens.colorBrandForeground1,
    flexShrink: 0,
    // Fluent icons render as `1em` SVGs, so the font size drives their size.
    // Keep it clearly larger than the 14px option label.
    fontSize: tokens.fontSizeBase600,
    lineHeight: 1,
  }),

  trigger: css({
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: tokens.spacingHorizontalXS,
    boxSizing: "border-box",
    minHeight: 32,
    paddingBlock: tokens.spacingVerticalXS,
    paddingInline: tokens.spacingHorizontalM,
    backgroundColor: tokens.colorNeutralBackground1,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusMedium,
    cursor: "pointer",
    ":hover": {
      borderColor: tokens.colorNeutralStroke1Hover,
    },
    ":focus-visible": {
      outline: `${tokens.strokeWidthThick} solid ${tokens.colorStrokeFocus2}`,
      outlineOffset: tokens.spacingHorizontalXXS,
    },
  }),

  triggerOpen: css({
    borderColor: tokens.colorNeutralStroke1Pressed,
  }),

  triggerDisabled: css({
    backgroundColor: tokens.colorNeutralBackgroundDisabled,
    borderColor: tokens.colorNeutralStrokeDisabled,
    color: tokens.colorNeutralForegroundDisabled,
    cursor: "not-allowed",
    ":hover": {
      borderColor: tokens.colorNeutralStrokeDisabled,
    },
  }),

  tagGroup: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: tokens.spacingHorizontalXS,
    flex: "1 1 auto",
    minWidth: 0,
  }),

  tagMedia: css({
    display: "inline-flex",
    alignItems: "center",
    fontSize: tokens.fontSizeBase400,
    lineHeight: 1,
  }),

  placeholder: css({
    flex: "1 1 auto",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    color: tokens.colorNeutralForeground4,
  }),

  chevron: css({
    flexShrink: 0,
    marginLeft: "auto",
    color: tokens.colorNeutralForeground2,
    // Fluent icons render as `1em` SVGs, so the font size drives their size.
    fontSize: tokens.fontSizeBase400,
    transitionProperty: "transform",
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    transform: "rotate(0deg)",
  }),

  chevronOpen: css({
    transform: "rotate(180deg)",
  }),

  surface: css({
    // Fluent's PopoverSurface applies its own padding through an atomic class
    // of equal specificity, so `&&` is required for this reset to win.
    "&&": {
      padding: 0,
    },
    display: "flex",
    flexDirection: "column",
    minWidth: 280,
    maxWidth: "100%",
    boxSizing: "border-box",
  }),

  treeArea: css({
    paddingBlock: tokens.spacingVerticalS,
    paddingInline: tokens.spacingHorizontalS,
    overflow: "hidden",
  }),

  status: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: tokens.spacingHorizontalS,
    paddingBlock: tokens.spacingVerticalS,
    paddingInline: tokens.spacingHorizontalS,
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorNeutralForeground2,
  }),

  footer: css({
    display: "flex",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalS,
    paddingBlock: tokens.spacingVerticalS,
    paddingInline: tokens.spacingHorizontalM,
    borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
  }),
});
