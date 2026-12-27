import type { IWorkspaceMenuAudienceConfig } from './IWorkspaceMenuAudienceConfig';
import type { IWorkspaceMenuLinkImageConfig } from './IWorkspaceMenuLinkImageConfig';
import type { IWorkspaceMenuResourceAccessConfig } from './IWorkspaceMenuResourceAccessConfig';

export interface IWorkspaceMenuLinkConfig {
  key: string;
  text: string;
  description?: string;
  href?: string;
  icon?: string;
  image?: IWorkspaceMenuLinkImageConfig;
  overflowPriority?: number;
  audience?: IWorkspaceMenuAudienceConfig;
  resourceAccess?: IWorkspaceMenuResourceAccessConfig;
}
