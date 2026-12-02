/**
 * Minimal projection of a Microsoft Graph team used by {@link TeamPicker}.
 */
export interface ITeamPickerPageItem {
  /** Microsoft Entra object id of the team. */
  id: string;
  /** Team display name. */
  displayName: string;
  /** Optional team description. */
  description?: string;
  /** Team visibility, such as `Public` or `Private`. */
  visibility?: string;
  /** Whether the team has been archived. */
  isArchived?: boolean;
  /** Tenant id of the team, when Graph returns it. */
  tenantId?: string;
  /** Direct Teams URL, when available. */
  webUrl?: string;
}

/**
 * One page returned by a TeamPicker data source.
 */
export interface ITeamPickerPage {
  /** Teams in this page. */
  teams: ITeamPickerPageItem[];
  /** Whether another page is available. */
  hasMore: boolean;
  /**
   * Number of source rows consumed before filtering. This is the amount by
   * which the picker advances a custom loader's `skip` offset.
   */
  consumedHits: number;
  /** Total number of matching teams, when known. */
  total?: number;
}

