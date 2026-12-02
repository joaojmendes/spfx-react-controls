import React from 'react';
import type { ITeamMember } from './ITeamMember';
import type { IMemberCardHeaderProps } from './IMemberCardHeaderProps';

export interface IMyTeamProps {
  /** The focal / currently-selected user shown at the top */
  currentUser?: ITeamMember;
  /** The manager of the current user — rendered above the current user card with a hierarchy connector */
  manager?: ITeamMember;
  /** Direct reports of the current user */
  directReports?: ITeamMember[];
  /** Peers — other direct reports of the manager, excluding the current user */
  peers?: ITeamMember[];
  /** Render in skeleton loading state */
  isLoading?: boolean;
  /** Append a spinner at the bottom of the direct-reports grid while loading more */
  isLoadingMore?: boolean;
  /** Whether more direct reports can be fetched */
  hasNextPage?: boolean;
  /** Called when the user scrolls near the bottom of the direct-reports list */
  onLoadMore?: () => void;
  /** Append a spinner at the bottom of the peers grid while loading more */
  isLoadingMorePeers?: boolean;
  /** Whether more peers can be fetched */
  hasNextPagePeers?: boolean;
  /** Called when the user scrolls near the bottom of the peers list */
  onLoadMorePeers?: () => void;
  /** Max height of the peers scroll area — only applied when onLoadMorePeers is provided */
  peersMaxHeight?: string | number;
  /** Called when a member card is clicked */
  onMemberClick?: (member: ITeamMember) => void;
  /** Called when the Email action button is clicked */
  onEmail?: (member: ITeamMember) => void;
  /** Called when the Teams Chat action button is clicked */
  onTeamsChat?: (member: ITeamMember) => void;
  /** Called when the Teams Call action button is clicked */
  onTeamsCall?: (member: ITeamMember) => void;
  /** Called when the Teams Video action button is clicked */
  onTeamsVideo?: (member: ITeamMember) => void;
  /**
   * Custom render function for each member card.
   * When provided, replaces the default Card + CardHeader render entirely.
   * Receives the member and whether it is the focal (large) user card.
   */
  renderMemberHeader?: (member: IMemberCardHeaderProps) => React.ReactNode;
  /** Message shown when there are no direct reports */
  noDirectReportsMessage?: string;
  /** Message shown when there are no peers */
  noPeersMessage?: string;
  /** Number of skeleton cards during initial load (default: 6) */
  skeletonCount?: number;
  /** Total number of direct reports (may be larger than the loaded page — used to show the count on the current-user card) */
  totalDirectReports?: number;
  /** Max height of the direct-reports scroll area (default: "400px") */
  directReportsMaxHeight?: string | number;
  className?: string;
  style?: React.CSSProperties;
}
