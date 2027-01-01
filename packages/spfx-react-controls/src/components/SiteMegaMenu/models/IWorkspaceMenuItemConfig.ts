import type { IWorkspaceMenuLinkConfig } from './IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuSectionConfig } from './IWorkspaceMenuSectionConfig';

export interface IWorkspaceMenuItemConfig extends IWorkspaceMenuLinkConfig {
  badgeText?: string;
  featuredTitle?: string;
  featuredDescription?: string;
  panelFooterText?: string;
  panelFooterButtons?: IWorkspaceMenuLinkConfig[];
  items?: IWorkspaceMenuLinkConfig[];
  sections?: IWorkspaceMenuSectionConfig[];
}
