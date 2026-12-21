import type { ICallToActionItem } from './ICallToActionItem';

/**
 * Props of the internal editable item list chrome (drag reorder + per-item
 * duplicate/edit/remove actions) rendered below the item preview in edit mode.
 */
export interface ICallToActionGroupEditorListProps {
  /** Sanitized items in display order. */
  items: ICallToActionItem[];
  /** Index currently opened in the inline editor form, if any. */
  editingIndex: number | null;
  /** Whether the inline editor form is open (rows stay interactive only when idle). */
  formOpen: boolean;
  /** Accessible label of the reorder drag handle (item label template). */
  dragLabel: (label: string) => string;
  /** Accessible label of the per-item duplicate button (item label template). */
  duplicateLabel: (label: string) => string;
  /** Accessible label of the per-item edit button (item label template). */
  editLabel: (label: string) => string;
  /** Accessible label of the per-item remove button (item label template). */
  removeLabel: (label: string) => string;
  /** Called with the reordered list after a drop. */
  onReorder: (items: ICallToActionItem[]) => void;
  /** Called with the index of an item the host asked to duplicate. */
  onDuplicate: (index: number) => void;
  /** Called with the index of an item the host asked to edit. */
  onEdit: (index: number) => void;
  /** Called with the index of an item the host asked to remove. */
  onRemove: (index: number) => void;
}