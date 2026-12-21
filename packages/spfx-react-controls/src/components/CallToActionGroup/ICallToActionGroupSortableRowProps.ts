import type * as React from 'react';
import { useCallToActionGroupStyles } from './useCallToActionGroupStyles';

/**
 * Props of one sortable row in the CallToActionGroup edit-mode item list.
 */
export interface ICallToActionGroupSortableRowProps {
  /** Stable item identifier used by the dnd-kit sortable context. */
  rowId: string;
  /** Whether the row drag handle is disabled (editor form open or single row). */
  dragDisabled: boolean;
  /** Accessible label of the drag handle. */
  dragLabel: string;
  /** Editor row styles (shared with the list). */
  styles: ReturnType<typeof useCallToActionGroupStyles>;
  /** Row content (label + per-item action buttons). */
  children: React.ReactNode;
}