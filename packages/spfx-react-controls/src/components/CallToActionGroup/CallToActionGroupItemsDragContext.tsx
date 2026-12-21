import * as React from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { ICallToActionGroupItemsDragContextProps } from './ICallToActionGroupItemsDragContextProps';

const DRAG_ACTIVATION_DISTANCE = 5;

/**
 * Makes the CallToActionGroup edit-mode item list reorderable by pointer
 * drag and keyboard (space to lift, arrows to move, space to drop), following
 * the repository's established FieldCollectionData drag-context pattern.
 */
export function CallToActionGroupItemsDragContext({
  itemIds,
  onReorder,
  children,
}: ICallToActionGroupItemsDragContextProps): React.ReactElement {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DRAG_ACTIVATION_DISTANCE },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = React.useCallback(
    ({ active, over }: DragEndEvent): void => {
      if (over && active.id !== over.id) {
        onReorder(String(active.id), String(over.id));
      }
    },
    [onReorder],
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}