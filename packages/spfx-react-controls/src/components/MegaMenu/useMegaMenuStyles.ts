import * as React from "react";
import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";
import {
  MEGA_MENU_ICON_SIZE,
  MEGA_MENU_MIN_SECTION_WIDTH,
} from "./MegaMenu.constants";

export interface IMegaMenuStyleClasses {
  root: string;
  desktopNav: string;
  mobileNav: string;
  brand: string;
  mobileBrand: string;
  desktopItems: string;
  desktopActions: string;
  overflowItem: string;
  overflowMenuButton: string;
  overflowMenuButtonHidden: string;
  trigger: string;
  triggerSelected: string;
  triggerContent: string;
  triggerText: string;
  triggerDescription: string;
  triggerIcon: string;
  triggerChevron: string;
  topLink: string;
  topLinkContent: string;
  panelSurface: string;
  panelBody: string;
  panelSections: string;
  panelSection: string;
  panelSectionHeader: string;
  panelFeatured: string;
  panelFooter: string;
  linkList: string;
  linkItem: string;
  linkItemNested: string;
  linkContent: string;
  linkIcon: string;
  linkText: string;
  linkDescription: string;
  linkBadge: string;
  overflowPanel: string;
  mobileMenuButton: string;
  drawerSurface: string;
  drawerBody: string;
  mobileLeaf: string;
  mobilePanel: string;
}

export const useMegaMenuStyles = (
  mobileBreakpoint: number,
): IMegaMenuStyleClasses =>
  React.useMemo(() => {
    const desktopQuery = `@media (max-width: ${mobileBreakpoint - 1}px)`;
    const mobileQuery = `@media (min-width: ${mobileBreakpoint}px)`;

    return {
      root: css({
        width: "100%",
        minWidth: 0,
        color: tokens.colorNeutralForeground1,
      }),
      desktopNav: css({
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        paddingBlock: tokens.spacingVerticalS,
        paddingInline: tokens.spacingHorizontalM,
        borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
        backgroundColor: tokens.colorNeutralBackground1,
        [desktopQuery]: {
          display: "none !important",
        },
      }),
      mobileNav: css({
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        paddingBlock: tokens.spacingVerticalS,
        paddingInline: tokens.spacingHorizontalM,
        borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
        backgroundColor: tokens.colorNeutralBackground1,
        [mobileQuery]: {
          display: "none !important",
        },
      }),
      brand: css({
        flex: "0 0 auto",
        minWidth: 0,
      }),
      // Takes the space the actions leave, so the menu button always stays on
      // screen. "&&" lets it override a minimum width set by the brand itself.
      mobileBrand: css({
        flex: "1 1 0",
        minWidth: 0,
        overflow: "hidden",
        "&& > *": {
          minWidth: 0,
        },
      }),
      desktopItems: css({
        flex: "1 1 auto",
        minWidth: 0,
        maxWidth: "100%",
        position: "relative",
        overflow: "visible",
        whiteSpace: "nowrap",
      }),
      desktopActions: css({
        flex: "0 0 auto",
        minWidth: 0,
      }),
      overflowItem: css({
        flex: "0 0 auto",
        minWidth: 0,
        maxWidth: "100%",
        boxSizing: "border-box",
        paddingInlineEnd: tokens.spacingHorizontalS,
        whiteSpace: "nowrap",
      }),
      overflowMenuButton: css({
        flex: "0 0 auto",
        color: tokens.colorNeutralForegroundOnBrand,
        ":hover": {
            color: tokens.colorNeutralForegroundOnBrand,
          backgroundColor: `${tokens.colorBrandBackgroundSelected} !important`,
        },
      }),
      overflowMenuButtonHidden: css({
        position: "absolute",
        visibility: "hidden",
        pointerEvents: "none",
      }),
      trigger: css({
        maxWidth: "100%",
        minWidth: "max-content",
        flexShrink: 0,
        whiteSpace: "nowrap",
      }),
      triggerSelected: css({
        backgroundColor: `${tokens.colorBrandBackground2} !important`,
        color: tokens.colorBrandForeground1,
      }),
      triggerContent: css({
        minWidth: 0,
        maxWidth: "100%",
        overflow: "hidden",
        flexWrap: "nowrap",
        whiteSpace: "nowrap",
      }),
      triggerText: css({
        display: "block",
        minWidth: 0,
        maxWidth: "18ch",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      }),
      triggerDescription: css({
        maxWidth: "22ch",
        color: tokens.colorNeutralForeground3,
      }),
      triggerIcon: css({
        display: "inline-flex",
        flex: "0 0 auto",
        color: "inherit",
      }),
      triggerChevron: css({
        display: "inline-flex",
        flex: "0 0 auto",
        color: tokens.colorNeutralForeground3,
      }),
      topLink: css({
        minWidth: "max-content",
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        gap: tokens.spacingHorizontalXS,
        boxSizing: "border-box",
        maxWidth: "100%",
        overflow: "hidden",
        whiteSpace: "nowrap",
        flexWrap: "nowrap",
        paddingBlock: tokens.spacingVerticalSNudge,
        paddingInline: tokens.spacingHorizontalM,
        borderRadius: tokens.borderRadiusMedium,
        color: tokens.colorNeutralForeground2,
        textDecorationLine: "none",
        ":hover": {
          color: tokens.colorNeutralForeground1,
          backgroundColor: tokens.colorNeutralBackground1Hover,
          textDecorationLine: "none",
        },
        ":focus-visible": {
          outlineStyle: "solid",
          outlineWidth: tokens.strokeWidthThick,
          outlineColor: tokens.colorStrokeFocus2,
          outlineOffset: tokens.spacingHorizontalXXS,
        },
      }),
      topLinkContent: css({
        minWidth: 0,
        maxWidth: "100%",
        overflow: "hidden",
        flexWrap: "nowrap",
        whiteSpace: "nowrap",
      }),
      panelSurface: css({
        boxSizing: "border-box",
        padding: 0,
        overflow: "hidden",
        borderRadius: tokens.borderRadiusLarge,
        boxShadow: tokens.shadow16,
        border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
        backgroundColor: tokens.colorNeutralBackground1,
      }),
      panelBody: css({
        boxSizing: "border-box",
        padding: tokens.spacingHorizontalL,
        overflowY: "auto",
        scrollbarWidth: "thin",
        scrollbarColor: `${tokens.colorBrandBackground} transparent`,
      }),
      panelSections: css({
        width: "100%",
      }),
      panelSection: css({
        flex: `1 1 ${MEGA_MENU_MIN_SECTION_WIDTH}px`,
        minWidth: MEGA_MENU_MIN_SECTION_WIDTH,
      }),
      panelSectionHeader: css({
        minWidth: 0,
      }),
      panelFeatured: css({
        minWidth: 0,
        padding: tokens.spacingHorizontalM,
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground2,
        border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
      }),
      panelFooter: css({
        paddingTop: tokens.spacingVerticalM,
        borderTop: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
      }),
      linkList: css({
        width: "100%",
      }),
      linkItem: css({
        width: "100%",
        display: "flex",
        alignItems: "stretch",
        justifyContent: "flex-start",
        boxSizing: "border-box",
        padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalS}`,
        borderRadius: tokens.borderRadiusMedium,
        border: "none",
        backgroundColor: "transparent",
        color: tokens.colorNeutralForeground1,
        textDecorationLine: "none",
        textAlign: "left",
        cursor: "pointer",
        ":hover": {
          backgroundColor: tokens.colorNeutralBackground1Hover,
          color: tokens.colorNeutralForeground1,
          textDecorationLine: "none",
        },
        ":focus-visible": {
          outlineStyle: "solid",
          outlineWidth: tokens.strokeWidthThick,
          outlineColor: tokens.colorStrokeFocus2,
          outlineOffset: tokens.spacingHorizontalXXS,
        },
        ":disabled": {
          cursor: "not-allowed",
          color: tokens.colorNeutralForegroundDisabled,
        },
      }),
      linkItemNested: css({
        paddingLeft: tokens.spacingHorizontalXXL,
      }),
      linkContent: css({
        width: "100%",
        minWidth: 0,
      }),
      linkIcon: css({
        width: MEGA_MENU_ICON_SIZE,
        height: MEGA_MENU_ICON_SIZE,
        flex: "0 0 auto",
        borderRadius: tokens.borderRadiusMedium,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: tokens.colorBrandForeground1,
        backgroundColor: tokens.colorBrandBackground2,
      }),
      linkText: css({
        minWidth: 0,
      }),
      linkDescription: css({
        color: tokens.colorNeutralForeground3,
      }),
      linkBadge: css({
        flex: "0 0 auto",
      }),
      overflowPanel: css({
        maxWidth: `calc(100vw - ${tokens.spacingHorizontalXXL})`,
      }),
      mobileMenuButton: css({
        flex: "0 0 auto",
        color: tokens.colorNeutralForegroundOnBrand,
        "&:hover": {
          backgroundColor: `${tokens.colorBrandBackgroundSelected} !important`,
          color: `${tokens.colorNeutralForegroundOnBrand} !important`,
        },
      }),
      drawerSurface: css({
        maxWidth: "100vw",
      }),
      drawerBody: css({
        padding: tokens.spacingHorizontalM,
      }),
      mobileLeaf: css({
        width: "100%",
        justifyContent: "flex-start",
      }),
      mobilePanel: css({
        paddingBottom: tokens.spacingVerticalM,
      }),
    };
  }, [mobileBreakpoint]);
