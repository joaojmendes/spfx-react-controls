// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuLinksFieldProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuLinkConfig } from './IWorkspaceMenuLinkConfig';

export interface IWorkspaceMenuLinksFieldProps {
  title: string;
  links?: IWorkspaceMenuLinkConfig[];
  emptyText: string;
  addText: string;
  spfxContext?: BaseComponentContext;
  locale?: string;
  showPriority?: boolean;
  allowImageMedia?: boolean;
  onChange: (links: IWorkspaceMenuLinkConfig[]) => void;
}