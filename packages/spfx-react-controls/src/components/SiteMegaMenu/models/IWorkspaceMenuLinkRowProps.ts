// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuLinkRowProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuLinkConfig } from './IWorkspaceMenuLinkConfig';

export interface IWorkspaceMenuLinkRowProps {
  link: IWorkspaceMenuLinkConfig;
  index: number;
  total: number;
  defaultOpen?: boolean;
  spfxContext?: BaseComponentContext;
  locale?: string;
  showPriority?: boolean;
  allowImageMedia?: boolean;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  onChange: (link: IWorkspaceMenuLinkConfig) => void;
}