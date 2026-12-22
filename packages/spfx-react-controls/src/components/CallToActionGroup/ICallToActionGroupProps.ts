import type * as React from 'react';
import type { ICallToActionGroupEditorState } from './ICallToActionGroupEditorState';
import type { ICallToActionItem } from './ICallToActionItem';

/** Horizontal alignment of the action group inside the measured container. */
export type CallToActionGroupAlignment = 'start' | 'center' | 'end';

/**
 * Props for the CallToActionGroup control.
 *
 * The control renders an ordered, serializable set of actions (buttons/links)
 * composed with Fluent UI v9 primitives. It is container-aware: narrow
 * containers are detected by observing the rendered element width (not the
 * viewport), and items stretch to full width when `fullWidthWhenNarrow` is
 * enabled.
 */
export interface ICallToActionGroupProps {
  /** Ordered items to render. Sanitized on entry (protocols, limits, defaults). */
  items: ICallToActionItem[];
  /**
   * Called in edit mode after add/edit/remove, with the new ordered array.
   * Never fires in view mode; the consumer owns persistence.
   */
  onChange?: (items: ICallToActionItem[]) => void;
  /**
   * Edit mode: exposes accessible add/edit/remove chrome and never fires
   * actions by accident (item activation is disabled while editing).
   */
  editable?: boolean;
  /**
   * Suppressed interaction mode, independent of `editable`. When enabled the
   * group renders its normal view presentation but never navigates and never
   * dispatches host actions (no editing controls are shown). Use for preview
   * or locked contexts; takes precedence over view-mode activation.
   */
  interactionDisabled?: boolean;
  /** Horizontal alignment. Default `start`. */
  alignment?: CallToActionGroupAlignment;
  /**
   * Stretch every item to the full container width when the observed
   * container width drops below `narrowThreshold` pixels.
   */
  fullWidthWhenNarrow?: boolean;
  /** Container width in pixels below which items go full width. Default 480. */
  narrowThreshold?: number;
  /**
   * Host action resolver: `actionId` → authorized handler, dispatched only
   * for button items whose behavior is host-owned (no `url`). URL navigation
   * never dispatches this callback, and the control never infers an
   * `actionId` from the item id or URL. Authorization always stays on the
   * host; the control only forwards the opaque id.
   */
  onAction?: (actionId: string, item: ICallToActionItem) => void | Promise<void>;
  /**
   * Reports the inline editor session state whenever it changes (mount,
   * open/close and every dirty transition). Hosts use this to guard their
   * own primary actions — e.g. disabling a drawer Save while the form holds
   * unconfirmed changes — so unconfirmed edits are never silently
   * discarded. Keep the callback stable (e.g. `React.useCallback`); it
   * never fires in view mode.
   */
  onEditorStateChange?: (state: ICallToActionGroupEditorState) => void;
  /** Optional class name appended to the root element. */
  className?: string;
  /** Optional inline style for the root element. */
  style?: React.CSSProperties;
}