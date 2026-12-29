// SM2B runtime port: extracted verbatim from the source
// IWorkspaceMenuRuntime.ts (sharepoint-mega-menu@95de470e), split into
// one interface per file per the library standard.
import type { IWorkspaceMenuItemConfig } from './IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuResourceAccessState } from './IWorkspaceMenuResourceAccessState';

export interface IUseWorkspaceMenuResourceAccessResult {
  topLevelState: IWorkspaceMenuResourceAccessState;
  branchStates: ReadonlyMap<string, IWorkspaceMenuResourceAccessState>;
  resolveBranch: (item: IWorkspaceMenuItemConfig) => Promise<void>;
}