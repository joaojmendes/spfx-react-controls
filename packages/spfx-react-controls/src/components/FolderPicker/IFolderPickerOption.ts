import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";

/**
 * A selectable SharePoint folder.
 *
 * Extends {@link IItemPickerOption} so it can be handed straight to the
 * `ItemPicker` without any adaptation, while keeping the stable folder
 * identifier and the folder metadata the host may need.
 */
export interface IFolderPickerOption extends IItemPickerOption {
  /** Stable identifier — the folder's server-relative URL. */
  id: string;
  /** Folder name (last segment of the server-relative URL). */
  name: string;
  /** Server-relative URL of the folder (e.g. `/sites/intranet/Shared Documents/Reports`). */
  serverRelativeUrl: string;
  /** Absolute URL of the folder, when it could be resolved. */
  absoluteUrl?: string;
  /** Number of direct children (files + folders), when reported. */
  itemCount?: number;
  /** ISO-8601 timestamp of the last change, when reported. */
  timeLastModified?: string;
  /** `true` when the folder has sub-folders, so the UI can offer drill-down. */
  hasSubFolders?: boolean;
}
