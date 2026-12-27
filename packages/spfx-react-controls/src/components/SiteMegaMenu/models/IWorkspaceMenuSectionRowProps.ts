// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuSectionRowProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuSectionConfig } from './IWorkspaceMenuSectionConfig';

export interface IWorkspaceMenuSectionRowProps {
  section: IWorkspaceMenuSectionConfig;
  index: number;
  total: number;
  defaultOpen?: boolean;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onChange: (section: IWorkspaceMenuSectionConfig) => void;
}