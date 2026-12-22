import * as React from 'react';

/**
 * Props of the edit-mode drag context that makes the CallToActionGroup item
 * list reorderable (pointer drag plus keyboard via the dnd-kit sensors).
 */
export interface ICallToActionGroupItemsDragContextProps {
  /** Stable item ids in display order (dnd-kit sortable items). */
  itemIds: string[];
  /** Called after a drop with the active and target item ids. */
  onReorder: (activeId: string, overId: string) => void;
  /** The sortable list. */
  children: React.ReactNode;
}