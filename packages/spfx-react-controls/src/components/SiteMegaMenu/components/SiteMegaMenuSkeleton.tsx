// Copied from sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/WorkspaceMenuSkeleton.tsx.
// Only the component name changed (WorkspaceMenuSkeleton ->
// SiteMegaMenuSkeleton) and the doc comment's mention of the Top
// placeholder (Application Customizer integration is out of scope for the
// library). The source hardcoded the Portuguese aria-label "A carregar o
// menu"; it is now resolved from the global siteMegaMenu namespace
// (WorkspaceMenuLoadingMenuLabel, English value "Loading the menu").
import * as React from "react";
import { css } from "@emotion/css";
import { Skeleton, SkeletonItem, tokens } from "@fluentui/react-components";
import { useSiteMegaMenuStrings } from "../../../hooks/useLocalizationStrings";

const SKELETON_BAR_HEIGHT = 48;

const rootStyle = css({
  position: "sticky",
  top: 0,
  zIndex: 100,
  boxSizing: "border-box",
  height: SKELETON_BAR_HEIGHT,
  display: "flex",
  alignItems: "center",
  paddingLeft: tokens.spacingHorizontalM,
  paddingRight: tokens.spacingHorizontalM,
  borderTopLeftRadius: tokens.borderRadius3XLarge,
  borderTopRightRadius: tokens.borderRadius3XLarge,
  backgroundColor: tokens.colorNeutralBackground1,
  boxShadow: tokens.shadow2,
  overflow: "hidden",
});

const skeletonRootStyle = css({
  display: "flex",
  alignItems: "center",
  gap: tokens.spacingHorizontalM,
  width: "100%",
});

const brandItemStyle = css({
  width: 96,
  flexShrink: 0,
});

const navItemStyle = css({
  width: 64,
  flexShrink: 0,
});

/**
 * Placeholder rendered while the mega menu configuration/permissions are
 * still resolving.
 *
 * Purpose: the menu bar's DOM element must never be left empty during
 * loading - that empty gap is what makes the native SharePoint suite nav look
 * like it "loads first". This reserves the exact height of the final menu bar
 * (no layout shift once the real menu mounts) and paints something immediately
 * instead of nothing. Uses Fluent UI v9's own Skeleton control so animation,
 * theming (light/dark/high-contrast) and aria-busy/aria-live semantics match
 * the rest of the app instead of a hand-rolled CSS animation.
 */
export const SiteMegaMenuSkeleton: React.FC = () => {
  const strings = useSiteMegaMenuStrings();

  return (
    <div className={rootStyle}>
      <Skeleton className={skeletonRootStyle} aria-label={strings.WorkspaceMenuLoadingMenuLabel}>
        <SkeletonItem className={brandItemStyle} shape="rectangle" size={20} />
        <SkeletonItem className={navItemStyle} shape="rectangle" size={16} />
        <SkeletonItem className={navItemStyle} shape="rectangle" size={16} />
        <SkeletonItem className={navItemStyle} shape="rectangle" size={16} />
      </Skeleton>
    </div>
  );
};

SiteMegaMenuSkeleton.displayName = "SiteMegaMenuSkeleton";