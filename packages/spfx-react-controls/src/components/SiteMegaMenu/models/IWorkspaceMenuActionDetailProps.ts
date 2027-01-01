// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuActionDetailProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuActionConfig } from './IWorkspaceMenuActionConfig';

export interface IWorkspaceMenuActionDetailProps {
  action: IWorkspaceMenuActionConfig;
  isRequiredAction?: boolean;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (action: IWorkspaceMenuActionConfig) => void;
}