// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuSectionDetailProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuSectionConfig } from './IWorkspaceMenuSectionConfig';

export interface IWorkspaceMenuSectionDetailProps {
  section: IWorkspaceMenuSectionConfig;
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (section: IWorkspaceMenuSectionConfig) => void;
}