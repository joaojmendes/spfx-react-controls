// Copied from m365-hooks (legacy @spteck/m365-hooks)
// src/models/IEntraGroup.ts (IEntraGroupsContext only). The narrow port of the
// legacy useEntraGroups hook replaces the unavailable legacy package dependency.
export interface IEntraGroupsContext {
  msGraphClientFactory: {
    getClient: (version: '3') => Promise<unknown>;
  };
}