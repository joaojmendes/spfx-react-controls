import type { WorkspaceMenuAudienceMembershipStatus } from './WorkspaceMenuAudienceMembershipStatus';

export interface IWorkspaceMenuAudienceMembership {
  status: WorkspaceMenuAudienceMembershipStatus;
  groupIds: readonly string[];
}
