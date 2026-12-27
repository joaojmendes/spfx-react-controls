import type { IWorkspaceMenuLinkConfig } from './IWorkspaceMenuLinkConfig';
import type { WorkspaceMenuBuiltInActionKey } from './WorkspaceMenuBuiltInActionKey';

export interface IWorkspaceMenuActionConfig extends IWorkspaceMenuLinkConfig {
  actionKey?: WorkspaceMenuBuiltInActionKey | string;
  isAvailable?: boolean;
  showIconOnly?: boolean;
  buttonAppearance?: 'primary' | 'secondary' | 'subtle' | 'transparent';
  shape?: 'rounded' | 'circular' | 'square';
}
