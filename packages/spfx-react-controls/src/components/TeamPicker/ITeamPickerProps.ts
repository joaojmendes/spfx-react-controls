import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { ITeamPickerOption } from "./ITeamPickerOption";
import type { ITeamPickerPage } from "./ITeamPickerPage";

/**
 * Props for the Microsoft Teams team picker.
 */
export interface ITeamPickerProps {
  /**
   * SPFx component context. Falls back to `SPFxControlsProvider`.
   * Not required when `loadTeams` is supplied.
   */
  context?: BaseComponentContext;
  /** Controlled selected teams. */
  selectedOptions?: ITeamPickerOption[];
  /** Fired when teams are selected or removed. */
  onSelectionChange?: (selectedOptions: ITeamPickerOption[]) => void;
  /** Allows more than one team. Defaults to `false`. */
  multiSelect?: boolean;
  /** Maximum number of teams for multi-select usage. */
  maxSelectedOptions?: number;
  /** CSS width of the picker. */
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
  /** Number of teams rendered per local/custom-loader page. Defaults to `25`. */
  pageSize?: number;
  /** Search debounce in milliseconds. Defaults to `300`. */
  searchDebounceMs?: number;
  /** Includes archived teams. Defaults to `false`. */
  includeArchived?: boolean;
  /** Message shown when no teams match. */
  noResultsMessage?: string;
  /** Message shown while the first page loads. */
  loadingMessage?: string;
  /** Message shown while another page loads. */
  loadingMoreMessage?: string;
  /** Message shown when loading teams fails. */
  errorMessage?: string;
  /** Retry action label. */
  retryMessage?: string;
  /** Maximum width of the selected tag label. */
  tagMaxWidth?: string | number;
  /**
   * Optional data source override. The arguments match the paging contract
   * used by the SharePoint pickers and enable server-side search.
   */
  loadTeams?: (
    searchText: string,
    skip: number,
    top: number,
  ) => Promise<ITeamPickerPage>;
}

