import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { IFieldPickerField, IFieldPickerPage } from "./IFieldPickerPage";
import type { IFieldPickerOption } from "./IFieldPickerOption";
import type { FieldsOrderBy } from "./FieldPicker.helpers";

/**
 * Props for the {@link FieldPicker} component.
 *
 * The picker is a specialised wrapper around `ItemPicker`: it owns the
 * SharePoint fields data source (default discovery, debounced search and
 * server-side pagination) and delegates every piece of UI to `ItemPicker`.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react` `FieldPicker`
 * so hosts can migrate without changing their code, with a few additions that
 * follow the `SitePicker` / `ListPicker` architecture (`pageSize`,
 * `searchDebounceMs`, `loadFields`).
 *
 * The host is responsible for:
 *   1. Providing the SPFx context (via `SPFxControlsProvider` or the `context`
 *      prop).
 *   2. Handling `onSelectionChanged` with the selected fields.
 */
export interface IFieldPickerProps {
  /**
   * SPFx component context.
   *
   * Optional: when omitted the picker falls back to the context provided by
   * `SPFxControlsProvider`.
   */
  context?: BaseComponentContext;

  /**
   * Id of the list or library whose columns are listed.
   *
   * When omitted the picker is populated with the web's site columns, matching
   * the PnP control.
   */
  listId?: string;

  /** Additional CSS class applied to the root container. */
  className?: string;

  /** Disable the picker. */
  disabled?: boolean;

  /**
   * Include hidden fields. Defaults to `true` (PnP parity).
   *
   * Ignored when `filter` is supplied.
   */
  includeHidden?: boolean;

  /**
   * Include read-only fields. Defaults to `true` (PnP parity).
   *
   * Ignored when `filter` is supplied.
   */
  includeReadOnly?: boolean;

  /**
   * Only show fields belonging to this group.
   *
   * Ignored when `filter` is supplied.
   */
  group?: string;

  /**
   * Raw OData filter applied to the fields query.
   *
   * Takes precedence over `includeHidden`, `includeReadOnly` and `group`,
   * matching the PnP control. The search term typed by the user is appended to
   * this filter.
   */
  filter?: string;

  /** Sort order for the result set. */
  orderBy?: FieldsOrderBy;

  /**
   * Controlled selection, expressed as field internal names.
   *
   * A `string` is used for single selection, a `string[]` for multi selection.
   */
  selectedFields?: string | string[];

  /** Allow selecting more than one field. Defaults to `false`. */
  multiSelect?: boolean;

  /** Label rendered above the picker. */
  label?: string;

  /** Placeholder text for the search input. */
  placeholder?: string;

  /**
   * Placeholder text for the search input.
   *
   * @deprecated Use `placeholder` instead.
   */
  placeHolder?: string;

  /**
   * Fired when the selection changes.
   *
   * Receives a single field when `multiSelect` is `false`, an array otherwise.
   * The payload uses the PnP `ISPField` shape so existing handlers keep working.
   */
  onSelectionChanged?: (newValue: IFieldPickerField | IFieldPickerField[]) => void;

  /**
   * Invoked after the built-in filtering has run, allowing the host to apply
   * additional custom filtering to the loaded fields.
   */
  filterItems?: (fields: IFieldPickerField[]) => IFieldPickerField[];

  /**
   * Absolute URL of the web whose fields are listed.
   * Defaults to the current web from the SPFx context.
   */
  webAbsoluteUrl?: string;

  /**
   * Show an empty option that clears the selection.
   * Only applies when `multiSelect` is `false`. Defaults to `false`.
   */
  showBlankOption?: boolean;

  /**
   * Internal names of fields to hide from the result set.
   *
   * Applied client-side after the fetch, matching the PnP control.
   */
  excludeFields?: string[];

  /**
   * Toggle to force a refresh of the loaded fields.
   *
   * Changing the value discards the cached pages and reloads the first page.
   */
  refreshToggle?: boolean;

  /** Number of fields requested per page. Defaults to `25`. */
  pageSize?: number;

  /** Debounce delay (ms) applied to the search input. Defaults to `300`. */
  searchDebounceMs?: number;

  /** CSS width (string or number). */
  width?: string | number;

  /** Message shown when there are no matching fields. */
  noResultsMessage?: string;

  /** Message shown while the initial / search load is running. */
  loadingMessage?: string;

  /** Message shown while loading more fields (infinite scroll). */
  loadingMoreMessage?: string;

  /** Message shown when the SharePoint request fails. */
  errorMessage?: string;

  /** Label for the retry action shown with `errorMessage`. */
  retryMessage?: string;

  /**
   * Optional override for the fields request. Primarily intended for tests and
   * for hosts that need to route the request through their own client.
   * When omitted, the picker uses `context.spHttpClient`.
   */
  loadFields?: (
    searchText: string,
    skip: number,
    top: number,
  ) => Promise<IFieldPickerPage>;

  /** Currently selected fields (controlled, option objects). */
  selectedOptions?: IFieldPickerOption[];

  /** Fired when the selection changes, with the resolved option objects. */
  onSelectionChange?: (selectedOptions: IFieldPickerOption[]) => void;

  /** Maximum number of fields that can be selected. Defaults to unlimited. */
  maxSelectedOptions?: number;
}
