// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuLinkDetailProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuLinkConfig } from './IWorkspaceMenuLinkConfig';

export interface IWorkspaceMenuLinkDetailProps {
  link: IWorkspaceMenuLinkConfig;
  spfxContext?: BaseComponentContext;
  locale?: string;
  isNavigationTargetReadOnly?: boolean;
  showAudienceTargeting?: boolean;
  showPriority?: boolean;
  allowImageMedia?: boolean;
  onChange: (link: IWorkspaceMenuLinkConfig) => void;
}