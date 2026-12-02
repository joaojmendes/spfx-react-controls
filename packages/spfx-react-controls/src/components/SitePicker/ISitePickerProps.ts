import type { ISitePickerOption } from "./ISitePickerOption";
import type { ISiteSearchPage } from "./ISiteSearchPage";

/**
 * Props for the {@link SitePicker} component.
 *
 * The picker is a specialised wrapper around `ItemPicker`: it owns the
 * Microsoft Graph Search data source (default discovery, debounced search and
 * server-side pagination) and delegates every piece of UI to `ItemPicker`.
 *
 * The host is responsible for:
 *   1. Providing the SPFx context (via `SPFxControlsProvider`).
 *   2. Handling `onSelectionChange` with the selected sites.
 */
export interface ISitePickerProps {
  /** Currently selected sites (controlled). */
  selectedOptions?: ISitePickerOption[];

  /** Fired when the selection changes (add or remove). */
  onSelectionChange?: (selectedOptions: ISitePickerOption[]) => void;

  /** Maximum number of sites that can be selected. Defaults to unlimited. */
  maxSelectedOptions?: number;

  /** CSS width (string or number). */
  width?: string | number;

  /** Additional CSS class applied to the root container. */
  className?: string;

  /** Placeholder text for the search input. */
  placeholder?: string;

  /** Message shown when there are no matching sites. */
  noResultsMessage?: string;

  /** Message shown while the initial / search load is running. */
  loadingMessage?: string;

  /** Message shown while loading more sites (infinite scroll). */
  loadingMoreMessage?: string;

  /** Message shown when the Graph request fails. */
  errorMessage?: string;

  /** Label for the retry action shown with `errorMessage`. */
  retryMessage?: string;

  /** Debounce delay (ms) applied to the search input. Defaults to `300`. */
  searchDebounceMs?: number;

  /** Disable the picker. */
  disabled?: boolean;

  /**
   * Number of sites requested per page. Defaults to `25`.
   * The Graph Search API accepts up to 1000 for the `site` entity type.
   */
  pageSize?: number;

  /**
   * Optional override for the Graph Search call. Primarily intended for tests
   * and for hosts that need to route the request through their own client.
   * When omitted, the picker uses `context.msGraphClientFactory`.
   */
  searchSites?: (query: string, from: number, size: number) => Promise<ISiteSearchPage>;
}
