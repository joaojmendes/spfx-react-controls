import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export interface ITermSetNavigationStyles {
  root: string;
  label: string;
  tree: string;
  termIcon: string;
  actionButton: string;
  dangerAction: string;
  status: string;
}

export const useTermSetNavigationStyles = (): ITermSetNavigationStyles => ({
  root: css({
    boxSizing: "border-box",
    width: "100%",
    minWidth: 0,
  }),

  label: css({
    color: tokens.colorNeutralForeground1,
  }),

  tree: css({
    '& [role="treeitem"][aria-selected="true"] > [data-tree-row]': {
      backgroundColor: tokens.colorNeutralBackground1Selected,
      boxShadow: `inset ${tokens.strokeWidthThick} 0 0 ${tokens.colorBrandStroke1}`,
    },
    '& [data-tree-row]': {
      minHeight: tokens.spacingVerticalXXXL,
      paddingBlock: tokens.spacingVerticalXS,
    },
  }),

  termIcon: css({
    color: tokens.colorBrandForeground1,
    fontSize: tokens.fontSizeBase400,
  }),

  actionButton: css({
    flexShrink: 0,
  }),

  dangerAction: css({
    color: tokens.colorPaletteRedForeground1,
  }),

  status: css({
    width: "100%",
    minHeight: tokens.spacingVerticalXXXL,
  }),
});
