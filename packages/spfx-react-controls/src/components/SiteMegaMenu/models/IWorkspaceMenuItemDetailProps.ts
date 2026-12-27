// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuItemDetailProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuItemConfig } from './IWorkspaceMenuItemConfig';

export interface IWorkspaceMenuItemDetailProps {
  item: IWorkspaceMenuItemConfig;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (item: IWorkspaceMenuItemConfig) => void;
}