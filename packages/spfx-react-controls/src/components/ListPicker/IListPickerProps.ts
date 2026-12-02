import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { IListPickerOption } from "./IListPickerOption";
import type { IListPickerPage } from "./IListPickerPage";
import type { LibsOrderBy } from "./ListPicker.helpers";

/**
 * Props for the {@link ListPicker} component.
 *
 * The picker is a specialised wrapper around `ItemPicker`: it owns the
 * SharePoint lists data source (default discovery, debounced search and
 * server-side pagination) and delegates every piece of UI to `ItemPicker`.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react` `ListPicker`
 * so hosts can migrate without changing their code, with a few additions that
 * follow the `SitePicker` architecture (`pageSize`, `searchDebounceMs`,
 * `loadLists`).
 *
 * The host is responsible for:
 *   1. Providing the SPFx context (via `SPFxControlsProvider` or the `context`
 *      prop).
 *   2. Handling `onSelectionChanged` with the selected list ids.
 */
export interface IListPickerProps {
  /**
   * SPFx component context.
   *
   * Optional: when omitted the picker falls back to the context provided by
   * `SPFxControlsProvider`.
   */
  context?: BaseComponentContext;

  /** Additional CSS class applied to the root container. */
  className?: string;

  /** Disable the picker. */
  disabled?: boolean;

  /**
   * SharePoint BaseTemplate id(s) to include.
   *
   * Ignored when `filter` is supplied.
   */
  baseTemplate?: number | number[];

  /**
   * Raw OData filter applied to the lists query.
   *
   * Takes precedence over `baseTemplate` and `includeHidden`, matching the PnP
   * control. The search term typed by the user is appended to this filter.
   */
  filter?: string;

  /**
   * Include hidden lists. Defaults to `true` (PnP parity).
   *
   * Ignored when `filter` is supplied.
   */
  includeHidden?: boolean;

  /** Sort order for the result set. */
  orderBy?: LibsOrderBy;

  /**
   * Controlled selection, expressed as list ids.
   *
   * A `string` is used for single selection, a `string[]` for multi selection.
   */
  selectedList?: string | string[];

  /** Allow selecting more than one list. Defaults to `false`. */
  multiSelect?: boolean;

  /** Label rendered above the picker. */
  label?: string;

  /**
   * Placeholder text for the search input.
   *
   * @deprecated Use `placeholder` instead.
   */
  placeHolder?: string;

  /** Placeholder text for the search input. */
  placeholder?: string;

  /**
   * Fired when the selection changes.
   *
   * Receives a `string` when `multiSelect` is `false`, a `string[]` otherwise.
   */
  onSelectionChanged?: (newValue: string | string[]) => void;

  /**
   * Absolute URL of the web whose lists are listed.
   * Defaults to the current web from the SPFx context.
   */
  webAbsoluteUrl?: string;

  /**
   * Only return lists that contain a content type with this id prefix.
   * The comparison is case-insensitive and performed client-side.
   */
  contentTypeId?: string;

  /**
   * Toggle to force a refresh of the loaded lists.
   *
   * Changing the value discards the cached pages and reloads the first page.
   */
  refreshToggle?: boolean;

  /** Number of lists requested per page. Defaults to `25`. */
  pageSize?: number;

  /** Debounce delay (ms) applied to the search input. Defaults to `300`. */
  searchDebounceMs?: number;

  /** CSS width (string or number). */
  width?: string | number;

  /** Message shown when there are no matching lists. */
  noResultsMessage?: string;

  /** Message shown while the initial / search load is running. */
  loadingMessage?: string;

  /** Message shown while loading more lists (infinite scroll). */
  loadingMoreMessage?: string;

  /** Message shown when the SharePoint request fails. */
  errorMessage?: string;

  /** Label for the retry action shown with `errorMessage`. */
  retryMessage?: string;

  /**
   * Optional override for the lists request. Primarily intended for tests and
   * for hosts that need to route the request through their own client.
   * When omitted, the picker uses `context.spHttpClient`.
   */
  loadLists?: (
    searchText: string,
    skip: number,
    top: number,
  ) => Promise<IListPickerPage>;

  /** Currently selected lists (controlled, option objects). */
  selectedOptions?: IListPickerOption[];

  /** Fired when the selection changes, with the resolved option objects. */
  onSelectionChange?: (selectedOptions: IListPickerOption[]) => void;

  /** Maximum number of lists that can be selected. Defaults to unlimited. */
  maxSelectedOptions?: number;
}
