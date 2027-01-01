import type { WorkspaceMenuResourceAccessStatus } from './WorkspaceMenuResourceAccessStatus';

export interface IWorkspaceMenuResourceAccessState {
  status: WorkspaceMenuResourceAccessStatus;
  allowedResourceKeys: ReadonlySet<string>;
  deniedResourceKeys: ReadonlySet<string>;
}
