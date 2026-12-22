import type { ICallToActionItem } from './ICallToActionItem';
import { createCallToActionItemId } from './CallToActionGroupValidation';

/**
 * Pure edit-mode list operations for CallToActionGroup.
 *
 * These helpers never mutate the input arrays and never touch the
 * serialized contract: duplicate creates a copy with a fresh stable id
 * immediately after the original; reorder moves one item between indexes.
 */

/** Moves the item at `fromIndex` to `toIndex` (no-op for invalid indexes). */
export const moveCallToActionItem = (
  items: ICallToActionItem[],
  fromIndex: number,
  toIndex: number,
): ICallToActionItem[] => {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    fromIndex >= items.length ||
    toIndex < 0 ||
    toIndex >= items.length
  ) {
    return items;
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
};

/**
 * Reorders the list so `activeId` lands on `overId`'s position
 * (dnd-kit `arrayMove` semantics keyed by stable item id). Returns the
 * same array reference when an id is unknown.
 */
export const reorderCallToActionItemsById = (
  items: ICallToActionItem[],
  activeId: string,
  overId: string,
): ICallToActionItem[] => {
  const fromIndex = items.findIndex((item) => item.id === activeId);
  const toIndex = items.findIndex((item) => item.id === overId);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return items;
  return moveCallToActionItem(items, fromIndex, toIndex);
};

/**
 * Copies the item at `index` with a fresh stable id (all other fields,
 * including the host `actionId`, are preserved) and inserts it right after
 * the original. Returns the original array when the index is out of range.
 */
export const duplicateCallToActionItem = (
  items: ICallToActionItem[],
  index: number,
  createId: () => string = createCallToActionItemId,
): ICallToActionItem[] => {
  if (index < 0 || index >= items.length) return items;
  const source = items[index];
  const copy: ICallToActionItem = { ...source, id: createId() };
  const next = [...items];
  next.splice(index + 1, 0, copy);
  return next;
};