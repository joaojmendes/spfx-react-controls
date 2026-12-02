import type { IDashboardCard, IDashboardCardSpan } from "./IDashboardCard";



export interface ISortableCardProps {
  card: IDashboardCard;

  // Canonical value loaded from/saved to the user's OneDrive configuration.
  configuredSpan: IDashboardCardSpan;

  // Stable number of columns in the canonical dashboard grid.
  configuredMaxCols: number;

  // Number of columns that fit in the web part at this exact moment.
  availableCols: number;

  maxSpanRows: number;
  showZoomControl: boolean;
  isDragEnabled: boolean;
  onResize: (cardId: string, span: IDashboardCardSpan) => void;
  checkIfUserHasLicenseToRunActionFn?: (actionType: string) => Promise<boolean>;
}
