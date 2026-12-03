import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { IPeoplePickerOption } from "./IPeoplePickerOption";
import type { IPeopleSearchPage } from "./IPeopleSearchPage";

/**
 * Props for the PeoplePicker component.
 *
 * The picker is a specialised wrapper around `ItemPicker`: it owns the
 * Microsoft Graph Search data source (default discovery, debounced search and
 * server-side pagination) and delegates every piece of UI to `ItemPicker`.
 *
 * The host is responsible for:
 *   1. Providing the SPFx context (via `SPFxControlsProvider`).
 *   2. Handling `onSelectionChange` with the selected people.
 */
export interface IPeoplePickerProps {
  /**
   * SPFx component context. Falls back to `SPFxControlsProvider`.
   * Not required when `searchPeople` is supplied.
   */
  context?: BaseComponentContext;

  /** Currently selected people (controlled). */
  selectedOptions?: IPeoplePickerOption[];

  /** Fired when the selection changes (add or remove). */
  onSelectionChange?: (selectedOptions: IPeoplePickerOption[]) => void;

  /** Allows more than one person. Defaults to `false`. */
  multiSelect?: boolean;

  /** Maximum number of people for multi-select usage. */
  maxSelectedOptions?: number;

  /** CSS width (string or number). */
  width?: string | number;

  /** Additional class applied to the root. */
  className?: string;

  /** Visible label rendered above the picker. */
  label?: string;

  /** Placeholder shown in the search input. */
  placeholder?: string;

  /** Marks the picker as required. */
  required?: boolean;

  /** Disables the picker. */
  disabled?: boolean;

  /** Number of people requested per page. Defaults to `25`. */
  pageSize?: number;

  /** Search debounce in milliseconds. Defaults to `300`. */
  searchDebounceMs?: number;

  /** Message shown when no people match. */
  noResultsMessage?: string;

  /** Message shown while the first page loads. */
  loadingMessage?: string;

  /** Message shown while another page loads. */
  loadingMoreMessage?: string;

  /** Message shown when loading people fails. */
  errorMessage?: string;

  /** Retry action label. */
  retryMessage?: string;

  /** Maximum width of the selected tag label. */
  tagMaxWidth?: string | number;

  /**
   * Optional data source override. The arguments match the paging contract
   * used by the SharePoint pickers and enable server-side search.
   */
  searchPeople?: (
    query: string,
    from: number,
    size: number,
  ) => Promise<IPeopleSearchPage>;
}
