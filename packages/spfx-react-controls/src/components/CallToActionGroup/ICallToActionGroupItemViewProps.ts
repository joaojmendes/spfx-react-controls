import type { ICallToActionItem } from './ICallToActionItem';

/**
 * Props for rendering a single, already-sanitized CallToActionGroup item.
 *
 * Behavior is derived strictly from the contract — never inferred:
 * - `url` present → semantic anchor navigation; `onDispatch` never fires.
 * - `actionId` present (buttons without `url`) → `onDispatch` fires exactly
 *   once per activation, forwarding only the opaque host-owned id.
 */
export interface ICallToActionGroupItemViewProps {
  /** Sanitized item to render. */
  item: ICallToActionItem;
  /** Edit mode: navigation is suppressed and host actions never dispatch. */
  editable: boolean;
  /**
   * Interaction suppressed (propagation of `interactionDisabled`): the item
   * keeps its normal presentation but never navigates and never dispatches
   * the host action.
   */
  interactionDisabled: boolean;
  /** Applies the narrow-container stretch class to the rendered action. */
  actionClassName: string;
  /** Icon class name shared by the leading icon of every action. */
  iconClassName: string;
  /** Host-owned action dispatch; fires exactly once for actionId buttons only. */
  onDispatch: (item: ICallToActionItem) => void;
}