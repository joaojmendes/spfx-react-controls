import type { CSSProperties, ReactElement } from 'react';

export interface IDashboardCardActionState {
  icon?: string;
  activeIcon?: string;
  isActive?: boolean;
}

/** A single action button rendered in the card header action area. */
export interface IDashboardCardAction {
  type: string;
  /** Tooltip text and aria-label for the button. */
  name: string;
  /** Iconify icon identifier (e.g. `"mdi:refresh"`). */
  icon: string;
  /** Iconify icon identifier rendered when the action is active. */
  activeIcon?: string;
  /** Whether the action should render in its active state. */
  isActive?: boolean;
  /** Optional image URL for the button icon. Overrides `icon` when provided. */
  imageUrl?: string;
  /** Called with the card's id when the user activates the action. */
  onAction: (cardId: string) => IDashboardCardActionState | void;
  /** Whether the action requires the user to have a license. Default: false. */
  checkIfUserHasLicense?: boolean;

}

export interface IDashboardCardSpan {
  spanCols: number;
  spanRows: number;
}

export interface IDashboardCard {
  /** Unique identifier for the card. */
  id: string;
  /** Title shown in the card header. */
  cardTitle: string;
  /** Optional Iconify icon identifier (e.g. `"mdi:chart-bar"`) shown in the card header. */
  cardIcon?: string;
  /** Optional image URL shown in the card header. Overrides `cardIcon` when provided. */
  imageUrl?: string;
  /** Function to check if the user has a license to run a specific action. */
  checkIfUserHasLicenseToRunActionFn?: (actionType: string) => boolean;
  /** Optional subtitle shown below the title. */
  cardDescription?: string;
  /** Content rendered in the card body. */
  content: ReactElement;
  /** Default column and row span on first render. */
  defaultSpan?: IDashboardCardSpan;
  /**
   * Show the resize (zoom) picker in the card header.
   * @default true
   */
  showZoom?: boolean;
  /** Replaces the default zoom picker with a custom action element. */
  headerAction?: ReactElement | null;
  /**
   * Action buttons rendered in the card header next to the zoom control.
   * Ignored when `headerAction` is set.
   */
  actions?: IDashboardCardAction[];
  /** Additional CSS class applied to the Fluent UI Card. */
  className?: string;
  /** Inline style applied to the card content wrapper. */
  style?: CSSProperties;
}
