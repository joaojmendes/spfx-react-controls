import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { IFolderPickerFolder, IFolderPickerPage } from "./IFolderPickerPage";
import type { IFolderPickerOption } from "./IFolderPickerOption";

/**
 * Props for the {@link FolderPicker} component.
 *
 * The picker shows the committed selection as tags and opens a popover with a
 * lazily loaded folder tree plus explicit **OK** / **Cancel** actions. It owns
 * the SharePoint folders data source (per-node discovery and server-side
 * pagination) and delegates the tree rendering to `TreeControl`.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react`
 * `FolderPicker` so hosts can migrate without changing their code, with a few
 * additions that follow the `SitePicker` / `ListPicker` architecture
 * (`pageSize`, `loadFolders`).
 *
 * The host is responsible for:
 *   1. Providing the SPFx context (via `SPFxControlsProvider` or the `context`
 *      prop).
 *   2. Handling `onSelect` (PnP-compatible) or `onSelectionChange` (option
 *      objects).
 */
export interface IFolderPickerProps {
  /**
   * SPFx component context.
   *
   * Optional: when omitted the picker falls back to the context provided by
   * `SPFxControlsProvider`.
   */
  context?: BaseComponentContext;

  /** Label rendered above the picker. */
  label?: string;

  /**
   * Lowest level folder that can be explored, expressed as a server-relative
   * URL (e.g. `/sites/intranet/Shared Documents`).
   *
   * Defaults to the current web's `Shared Documents` library root.
   */
  rootFolder?: IFolderPickerFolder;

  /**
   * Absolute URL of the site that owns `rootFolder`.
   *
   * Only needed when `rootFolder` does not live in the current site.
   */
  siteAbsoluteUrl?: string;

  /** Require a selection before the host can proceed. */
  required?: boolean;

  /** Disable the picker. */
  disabled?: boolean;

  /**
   * Fired when a folder is selected.
   *
   * Receives the PnP-compatible `IFolder` shape so existing handlers keep
   * working after migrating from `@pnp/spfx-controls-react`.
   */
  onSelect?: (folder: IFolderPickerFolder) => void;

  /**
   * Currently selected folder(s) (controlled, option objects).
   *
   * The picker honours `selectionMode`.
   */
  selectedOptions?: IFolderPickerOption[];

  /** Fired when the selection changes, with the resolved option objects. */
  onSelectionChange?: (selectedOptions: IFolderPickerOption[]) => void;

  /** Placeholder shown in the trigger while nothing is selected. */
  placeholder?: string;

  /** Message shown when there are no matching folders. */
  noResultsMessage?: string;

  /** Message shown while the initial / search load is running. */
  loadingMessage?: string;

  /** Message shown while loading more folders (infinite scroll). */
  loadingMoreMessage?: string;

  /** Message shown when the SharePoint request fails. */
  errorMessage?: string;

  /** Label for the retry action shown with `errorMessage`. */
  retryMessage?: string;

  /** Number of folders requested per page. Defaults to `25`. */
  pageSize?: number;

  /** CSS width (string or number). */
  width?: string | number;

  /** Additional CSS class applied to the root container. */
  className?: string;

  /**
   * Optional override for the folders request. Primarily intended for tests and
   * for hosts that need to route the request through their own client.
   * When omitted, the picker uses `context.spHttpClient`.
   */
  loadFolders?: (
    searchText: string,
    skip: number,
    top: number,
    folderServerRelativeUrl: string,
  ) => Promise<IFolderPickerPage>;

  /* ---- tree ---- */

  /**
   * Selection behaviour. Defaults to `"single"`.
   *
   * In `"single"` mode picking a folder replaces the current selection; in
   * `"multiple"` mode each folder toggles independently.
   */
  selectionMode?: "single" | "multiple";

  /** Folders expanded when the tree first renders (server-relative URLs). */
  defaultExpandedValues?: string[];

  /** Expanded folders (controlled). When provided the host owns the state. */
  expandedValues?: string[];

  /** Fired when the set of expanded folders changes. */
  onExpandedChange?: (values: string[]) => void;

  /** Indentation applied per tree level, in pixels. Defaults to `20`. */
  treeIndentSize?: number;
}
