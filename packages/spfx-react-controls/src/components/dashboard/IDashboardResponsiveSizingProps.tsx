/**
 * Optional sizing values kept local to the generic React control.
 * They do not depend on SPFx, SharePoint, OneDrive, or any host framework.
 */

export interface IDashboardResponsiveSizingProps {
  /** Minimum usable width of one dashboard column in CSS pixels. */
  minColumnWidth?: number;

  /** Height of one grid row unit in CSS pixels. */
  rowHeight?: number;

  /** Gap between grid columns and rows in CSS pixels. */
  gridGap?: number;
}
