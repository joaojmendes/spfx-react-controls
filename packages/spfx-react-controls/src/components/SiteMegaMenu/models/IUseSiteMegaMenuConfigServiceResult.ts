// Ported from the source IUseSharePointMegaMenuConfigServiceResult
// (sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuRuntime.ts), split
// into its own file per the library convention. Shape unchanged.
import type { IWorkspaceMenuAudienceMembership } from './IWorkspaceMenuAudienceMembership';
import type { IWorkspaceMenuConfig } from './IWorkspaceMenuConfig';
import type { SharePointMegaMenuSaveState } from './SharePointMegaMenuSaveState';

export interface IUseSiteMegaMenuConfigServiceResult {
  config?: IWorkspaceMenuConfig;
  audienceMembership: IWorkspaceMenuAudienceMembership;
  canManageMenu: boolean;
  isLoading: boolean;
  saveState: SharePointMegaMenuSaveState;
  persistConfig: (updated: IWorkspaceMenuConfig) => Promise<void>;
}