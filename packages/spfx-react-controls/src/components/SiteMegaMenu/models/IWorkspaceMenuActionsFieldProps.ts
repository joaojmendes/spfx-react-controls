// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuActionsFieldProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuActionConfig } from './IWorkspaceMenuActionConfig';

export interface IWorkspaceMenuActionsFieldProps {
  actions?: IWorkspaceMenuActionConfig[];
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (actions: IWorkspaceMenuActionConfig[]) => void;
}