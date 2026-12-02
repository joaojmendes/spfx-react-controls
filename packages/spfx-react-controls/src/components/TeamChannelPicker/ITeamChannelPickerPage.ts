/** Minimal projection of a Microsoft Teams channel. */
export interface ITeamChannelPickerPageItem {
  /** Microsoft Graph channel id. */
  id: string;
  /** Team containing or receiving the channel. */
  teamId: string;
  /** Channel display name. */
  displayName: string;
  /** Optional channel description. */
  description?: string;
  /** Channel membership type. */
  membershipType?: "standard" | "private" | "shared" | string;
  /** Whether the channel is archived. */
  isArchived?: boolean;
  /** Whether the channel is recommended by default. */
  isFavoriteByDefault?: boolean;
  /** Tenant id returned by Microsoft Graph. */
  tenantId?: string;
  /** Direct Microsoft Teams channel URL. */
  webUrl?: string;
}

/** One page of channels used by {@link TeamChannelPicker}. */
export interface ITeamChannelPickerPage {
  /** Channels available in this page. */
  channels: ITeamChannelPickerPageItem[];
  /** Whether another page is available. */
  hasMore: boolean;
  /** Source rows consumed before filtering. */
  consumedHits: number;
  /** Total matching channels, when known. */
  total?: number;
}

