// Ported from the inline interface of the source
// useSharePointMegaMenuConfigService.ts (sharepoint-mega-menu@95de470e),
// split into its own file per the library convention. Shape unchanged: the
// original storage contract (schemaVersion + workspaceMenuConfig envelope +
// updatedAt/updatedBy) of sharePointMegaMenu.json.
import type { IWorkspaceMenuConfig } from './IWorkspaceMenuConfig';

export interface ISharePointMegaMenuConfigFile {
  schemaVersion: number;
  workspaceMenuConfig?: IWorkspaceMenuConfig;
  updatedAt: string;
  updatedBy: string;
}