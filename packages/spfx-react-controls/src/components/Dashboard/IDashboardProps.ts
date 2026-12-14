import type { Theme } from '@fluentui/react-components';
import type { IDashboardCard, IDashboardCardSpan } from './IDashboardCard';
 
export interface IDashboardProps {
  /** Cards to display in the dashboard. */
  cards: IDashboardCard[];
  /** Fluent UI theme override. */
  theme?: Theme;
  /** Current container width (px) — controls column count and zoom visibility. */
  containerWidth: number;
  /** CSS height of the scroll container.
   * @default '100%'
   */
  containerHeight?: string;
  /** Maximum row spans available in the resize picker.
   * @default 4
   */
  maxSpanRows?: number;
  /** Enable drag-and-drop card reordering via @dnd-kit.
   * @default true
   */
  enableDragAndDrop?: boolean;
  /** Persist card order and sizes to IndexedDB.
   * @default true
   */
  enableCache?: boolean;
  /** Enable deterministic smart packing: cards receive explicit grid
   * row/column start positions derived from user-configured spans, filling
   * avoidable gaps. Derived positions are never persisted.
   * @default false
   */
  enableSmartPacking?: boolean;
  /** Prefix for IndexedDB cache keys.
   * @default 'dashboard'
   */
  cacheKeyPrefix?: string;
  /** Fired after the user reorders cards. */
  onCardsReorder?: (cards: IDashboardCard[]) => void;
  /** Fired after the user resizes a card. */
  onCardResize?: (cardId: string, size: IDashboardCardSpan) => void;

  /** Whether to show the background color of the dashboard. */
  showBackgroundColor?: boolean;
  /** Function to check if the user has a license for a specific action. */
  checkIfUserHasLicenseToRunActionFn?: (license: string) => Promise<boolean>;
}
