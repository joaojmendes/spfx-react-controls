import type { IWorkspaceMenuBrandConfig } from './IWorkspaceMenuBrandConfig';

export interface IResolvedWorkspaceMenuBrand {
  title: string;
  icon: string;
  image?: IWorkspaceMenuBrandConfig['image'];
}
