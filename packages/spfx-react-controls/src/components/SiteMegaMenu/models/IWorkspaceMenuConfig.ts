import type { IWorkspaceMenuActionConfig } from './IWorkspaceMenuActionConfig';
import type { IWorkspaceMenuBrandConfig } from './IWorkspaceMenuBrandConfig';
import type { IWorkspaceMenuItemConfig } from './IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuOptions } from './IWorkspaceMenuOptions';
import type { IWorkspaceMenuToolConfig } from './IWorkspaceMenuToolConfig';

export interface IWorkspaceMenuConfig {
  brand?: IWorkspaceMenuBrandConfig;
  options?: IWorkspaceMenuOptions;
  actions?: IWorkspaceMenuActionConfig[];
  tools?: IWorkspaceMenuToolConfig[];
  items: IWorkspaceMenuItemConfig[];
}
