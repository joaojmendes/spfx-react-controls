// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuActionRowProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuActionConfig } from './IWorkspaceMenuActionConfig';

export interface IWorkspaceMenuActionRowProps {
  action: IWorkspaceMenuActionConfig;
  index: number;
  total: number;
  defaultOpen?: boolean;
  isRequiredAction?: boolean;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onChange: (action: IWorkspaceMenuActionConfig) => void;
}