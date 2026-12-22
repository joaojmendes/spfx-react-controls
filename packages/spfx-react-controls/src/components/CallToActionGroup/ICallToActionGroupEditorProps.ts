import type { ICallToActionItem } from './ICallToActionItem';
import type { ICallToActionGroupStrings } from '../../localization/ILibraryStrings';

/**
 * Props of the inline CallToActionGroup item editor form.
 */
export interface ICallToActionGroupEditorProps {
  /** Localized editor strings. */
  strings: ICallToActionGroupStrings;
  /** Item being edited; omit to create a new item. */
  initialItem?: ICallToActionItem;
  /** Discards the form without emitting changes. */
  onCancel: () => void;
  /** Commits the edited item (host maps ids to authorized handlers). */
  onConfirm: (item: ICallToActionItem) => void;
  /**
   * Reports uncommitted field changes (dirty transitions) so hosts can
   * guard their own primary actions — e.g. disable a drawer Save — while
   * the form holds edits that were neither confirmed nor cancelled.
   * Reset to `false` automatically when the form unmounts.
   */
  onDirtyChange?: (dirty: boolean) => void;
  /**
   * Action class the group applies to its rendered items. The live preview
   * reuses it so the mock keeps the group's width/alignment behaviour at
   * every container width. Defaults to the base (wide) action class.
   */
  actionClassName?: string;
}