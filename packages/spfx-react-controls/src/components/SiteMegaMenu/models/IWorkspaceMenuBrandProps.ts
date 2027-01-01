import type { IWorkspaceMenuBrandConfig } from './IWorkspaceMenuBrandConfig';

// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuComponentProps.ts
// (IWorkspaceMenuBrandProps only; the other interfaces in that file describe
// components deferred to later SM1B phases).
export interface IWorkspaceMenuBrandProps {
  brand?: IWorkspaceMenuBrandConfig;
  defaultTitle: string;
  defaultImageUrl?: string;
}