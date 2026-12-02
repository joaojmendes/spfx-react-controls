import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";

/**
 * A selectable SharePoint field (site column or list column).
 *
 * Extends {@link IItemPickerOption} so it can be handed straight to the
 * `ItemPicker` without any adaptation, while keeping the stable SharePoint
 * field identifiers and the metadata the host may need.
 */
export interface IFieldPickerOption extends IItemPickerOption {
  /** Stable SharePoint field id (GUID, lower-case, no braces). */
  id: string;
  /** Field internal name — the value used for selection. */
  internalName: string;
  /** Field display name. */
  title: string;
  /**
   * SharePoint field type, as reported by `TypeAsString`.
   *
   * Common values: `Text`, `Note`, `Number`, `Currency`, `DateTime`, `Boolean`,
   * `User`, `URL`, `Lookup`, `Choice`, `MultiChoice`, `TaxonomyFieldType`,
   * `Image`, `Counter`, `Calculated`, `Guid`.
   */
  typeAsString: string;
  /** `true` when the field is hidden from the default list forms. */
  hidden: boolean;
  /** `true` when the field is read-only. */
  readOnly: boolean;
  /** Field group (e.g. `"Base Columns"`, `"Custom Columns"`). */
  group?: string;
  /** `true` when the field cannot be left empty. */
  required?: boolean;
}
