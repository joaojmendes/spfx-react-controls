// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuItemRowProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuItemConfig } from './IWorkspaceMenuItemConfig';

export interface IWorkspaceMenuItemRowProps {
  item: IWorkspaceMenuItemConfig;
  index: number;
  total: number;
  defaultOpen?: boolean;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onDetailChange: (item: IWorkspaceMenuItemConfig) => void;
}