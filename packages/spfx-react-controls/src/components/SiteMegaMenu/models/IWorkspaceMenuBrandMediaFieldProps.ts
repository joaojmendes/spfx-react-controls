// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuFieldModels.ts
// (IWorkspaceMenuBrandMediaFieldProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuBrandConfig } from './IWorkspaceMenuBrandConfig';

export interface IWorkspaceMenuBrandMediaFieldProps {
  brand?: IWorkspaceMenuBrandConfig;
  defaultImageUrl?: string;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (brand: IWorkspaceMenuBrandConfig) => void;
}