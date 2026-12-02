import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";

/**
 * A selectable SharePoint list or document library.
 *
 * Extends {@link IItemPickerOption} so it can be handed straight to the
 * `ItemPicker` without any adaptation, while keeping the stable SharePoint list
 * identifier and the list metadata the host may need.
 */
export interface IListPickerOption extends IItemPickerOption {
  /** Stable SharePoint list id (GUID, lower-case, no braces). */
  id: string;
  /** List title. */
  title: string;
  /**
   * SharePoint base template id.
   *
   * Common values: `100` (generic list), `101` (document library), `106`
   * (events), `107` (tasks), `109` (picture library), `119` (site pages).
   */
  baseTemplate: number;
  /** `true` when the list is a document library (`BaseTemplate === 101`). */
  isLibrary: boolean;
  /** Number of items in the list, when the host requested it. */
  itemCount?: number;
  /** ISO-8601 timestamp of the last item change, when available. */
  lastItemModifiedDate?: string;
}
