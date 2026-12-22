import type {
  IDashboardCardAction,
  IDashboardCardSpan,
} from "./IDashboardCard";

/** Props of the Dashboard card action toolbar. */
export interface ICardActionsProps {
  actions: IDashboardCardAction[];
  cardId: string;
  showZoom?: boolean;
  span?: IDashboardCardSpan;
  maxCols?: number;
  maxSpanRows?: number;
  onResize?: (cardId: string, span: IDashboardCardSpan) => void;
  checkIfUserHasLicenseToRunActionFn?: (actionName: string) => Promise<boolean>;
}