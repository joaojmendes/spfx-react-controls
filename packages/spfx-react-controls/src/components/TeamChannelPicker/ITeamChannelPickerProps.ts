import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { ITeamChannelPickerOption } from "./ITeamChannelPickerOption";
import type { ITeamChannelPickerPage } from "./ITeamChannelPickerPage";

/** Props for the Microsoft Teams channel picker. */
export interface ITeamChannelPickerProps {
  /** SPFx context. Falls back to `SPFxControlsProvider`. */
  context?: BaseComponentContext;
  /** Team whose accessible channels are listed. */
  teamId: string;
  /** Controlled selected channels. */
  selectedOptions?: ITeamChannelPickerOption[];
  /** Fired when channels are selected or removed. */
  onSelectionChange?: (selectedOptions: ITeamChannelPickerOption[]) => void;
  /** Allows more than one channel. Defaults to `false`. */
  multiSelect?: boolean;
  /** Maximum selection size in multi-select mode. */
  maxSelectedOptions?: number;
  /** CSS width of the picker. */
  width?: string | number;
  /** Additional class applied to the root. */
  className?: string;
  /** Visible label rendered above the picker. */
  label?: string;
  /** Placeholder shown in the search input. */
  placeholder?: string;
  /** Marks the label as required. */
  required?: boolean;
  /** Disables the picker. It is also disabled while `teamId` is empty. */
  disabled?: boolean;
  /** Number of channels rendered per UI page. Defaults to `25`. */
  pageSize?: number;
  /** Search debounce in milliseconds. Defaults to `300`. */
  searchDebounceMs?: number;
  /** Includes archived channels. Defaults to `false`. */
  includeArchived?: boolean;
  /** Message shown when no channels match. */
  noResultsMessage?: string;
  /** Message shown while the first page loads. */
  loadingMessage?: string;
  /** Message shown while another page loads. */
  loadingMoreMessage?: string;
  /** Message shown when loading channels fails. */
  errorMessage?: string;
  /** Retry action label. */
  retryMessage?: string;
  /** Maximum selected-tag label width. */
  tagMaxWidth?: string | number;
  /**
   * Optional channel loader for a custom backend, mock, or server-side search.
   */
  loadChannels?: (
    teamId: string,
    searchText: string,
    skip: number,
    top: number,
  ) => Promise<ITeamChannelPickerPage>;
}

