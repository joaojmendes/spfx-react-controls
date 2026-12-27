// Copied from m365-hooks (legacy @spteck/m365-hooks)
// src/models/IEntraGroup.ts (IUseEntraGroups only). The narrow port of the
// legacy useEntraGroups hook replaces the unavailable legacy package dependency.
import type { IEntraGroup } from './IEntraGroup';

export interface IUseEntraGroups {
  groups: IEntraGroup[];
  isLoading: boolean;
  error: Error | undefined;
  searchGroups: (query: string) => Promise<IEntraGroup[]>;
  checkCurrentUserMembership: (groupIds: readonly string[]) => Promise<string[]>;
}