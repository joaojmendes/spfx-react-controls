import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface ILocationPickerStyles {
  container: string;
  label: string;
  trigger: string;
  triggerOpen: string;
  triggerDisabled: string;
  triggerContent: string;
  triggerPrimary: string;
  triggerSecondary: string;
  placeholder: string;
  triggerActions: string;
  chevron: string;
  chevronOpen: string;
  surface: string;
  searchArea: string;
  suggestionList: string;
  suggestionItem: string;
  suggestionButton: string;
  suggestionEmpty: string;
  mapArea: string;
  map: string;
  readout: string;
  readoutRow: string;
  readoutLabel: string;
  readoutValue: string;
  status: string;
  footer: string;
  marker: string;
  markerPin: string;
  markerShadow: string;
}

export type LocationPickerStyles = ILocationPickerStyles;

/**
 * Styles for the LocationPicker.
 *
 * The picker owns a combobox-like trigger that shows the committed location and
 * a popover that hosts the search box, the map and the OK / Cancel actions.
 */
export const useLocationPickerStyles = (): ILocationPickerStyles => ({
  container: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalS,
    position: "relative",
    width: "100%",
    minWidth: 0,
  }),

  label: css({
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
    lineHeight: tokens.lineHeightBase300,
  }),

  trigger: css({
    display: "flex",
    alignItems: "center",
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

  triggerContent: css({
    display: "flex",
    flexDirection: "column",
    flex: "1 1 auto",
    minWidth: 0,
    textAlign: "left",
  }),

  triggerPrimary: css({
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    color: tokens.colorNeutralForeground1,
  }),

  triggerSecondary: css({
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase200,
    lineHeight: tokens.lineHeightBase200,
    color: tokens.colorNeutralForeground3,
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

  triggerActions: css({
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalXXS,
    flexShrink: 0,
  }),

  chevron: css({
    flexShrink: 0,
    color: tokens.colorNeutralForeground2,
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
    boxSizing: "border-box",
    maxWidth: "100%",
  }),

  searchArea: css({
    paddingBlock: tokens.spacingVerticalS,
    paddingInline: tokens.spacingHorizontalM,
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
  }),

  suggestionList: css({
    boxSizing: "border-box",
    width: "100%",
    maxHeight: "40vh",
    margin: `${tokens.spacingVerticalXS} 0 0`,
    padding: 0,
    overflowY: "auto",
    listStyle: "none",
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
  }),

  suggestionItem: css({
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke3}`,
    ":last-child": {
      borderBottom: "none",
    },
  }),

  suggestionButton: css({
    width: "100%",
    justifyContent: "flex-start",
    whiteSpace: "normal",
    textAlign: "left",
  }),

  suggestionEmpty: css({
    color: tokens.colorNeutralForeground3,
  }),

  mapArea: css({
    position: "relative",
    width: "100%",
    minWidth: 0,
    overflow: "hidden",
  }),

  map: css({
    width: "100%",
    height: "100%",
  }),

  readout: css({
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXXS,
    paddingBlock: tokens.spacingVerticalS,
    paddingInline: tokens.spacingHorizontalM,
    borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground2,
  }),

  readoutRow: css({
    display: "flex",
    gap: tokens.spacingHorizontalS,
    alignItems: "baseline",
    minWidth: 0,
  }),

  readoutLabel: css({
    flexShrink: 0,
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground3,
    textTransform: "uppercase",
    letterSpacing: "0.02em",
  }),

  readoutValue: css({
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontFamily: tokens.fontFamilyMonospace,
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground1,
  }),

  status: css({
    display: "flex",
    alignItems: "center",
    gap: tokens.spacingHorizontalS,
    paddingBlock: tokens.spacingVerticalS,
    paddingInline: tokens.spacingHorizontalM,
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  }),

  footer: css({
    display: "flex",
    justifyContent: "flex-end",
    gap: tokens.spacingHorizontalS,
    paddingBlock: tokens.spacingVerticalS,
    paddingInline: tokens.spacingHorizontalM,
    borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
  }),

  marker: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    cursor: "grab",
    pointerEvents: "auto",
    touchAction: "none",
    ":active": {
      cursor: "grabbing",
    },
  }),

  markerPin: css({
    width: 18,
    height: 18,
    borderRadius: "50%",
    backgroundColor: tokens.colorBrandBackground,
    border: `2px solid ${tokens.colorNeutralBackground1}`,
    boxShadow: tokens.shadow8,
  }),

  markerShadow: css({
    width: 10,
    height: 4,
    marginTop: 2,
    borderRadius: "50%",
    backgroundColor: tokens.colorNeutralShadowAmbient,
    opacity: 0.5,
  }),
});
