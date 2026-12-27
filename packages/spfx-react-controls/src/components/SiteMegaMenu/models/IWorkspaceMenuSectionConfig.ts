import type { IWorkspaceMenuAudienceConfig } from './IWorkspaceMenuAudienceConfig';
import type { IWorkspaceMenuLinkConfig } from './IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuResourceAccessConfig } from './IWorkspaceMenuResourceAccessConfig';

export interface IWorkspaceMenuSectionConfig {
  key: string;
  title: string;
  description?: string;
  items: IWorkspaceMenuLinkConfig[];
  audience?: IWorkspaceMenuAudienceConfig;
  resourceAccess?: IWorkspaceMenuResourceAccessConfig;
}
