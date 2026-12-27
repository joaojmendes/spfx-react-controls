// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuBrandFieldProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { Theme } from '@fluentui/react-components';
import type { IWorkspaceMenuBrandConfig } from './IWorkspaceMenuBrandConfig';

export interface IWorkspaceMenuBrandFieldProps {
  brand?: IWorkspaceMenuBrandConfig;
  defaultTitle: string;
  defaultImageUrl?: string;
  theme?: Theme;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (brand: IWorkspaceMenuBrandConfig) => void;
}