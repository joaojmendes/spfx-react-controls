// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuFieldModels.ts
// (IWorkspaceMenuSectionMediaFieldProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuLinkConfig } from './IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuLinkImageConfig } from './IWorkspaceMenuLinkImageConfig';

export interface IWorkspaceMenuSectionMediaFieldProps {
  icon?: string;
  image?: IWorkspaceMenuLinkImageConfig;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (partial: Partial<Pick<IWorkspaceMenuLinkConfig, 'icon' | 'image'>>) => void;
}