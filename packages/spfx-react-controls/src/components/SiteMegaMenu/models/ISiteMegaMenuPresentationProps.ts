// SM2B runtime port: extracted from the source ISharePointMegaMenuProps
// (sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuComponentProps.ts),
// split into one interface per file per the library standard.
// Adaptation (same as SM2A): `spfxContext` is typed as BaseComponentContext —
// the source only used ApplicationCustomizerContext members that
// BaseComponentContext structurally provides.
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { Theme } from '@fluentui/react-components';
import type { IWorkspaceMenuAudienceMembership } from './IWorkspaceMenuAudienceMembership';
import type { IWorkspaceMenuConfig } from './IWorkspaceMenuConfig';

export interface ISiteMegaMenuPresentationProps {
  currentHref: string;
  title: string;
  config?: IWorkspaceMenuConfig;
  audienceMembership: IWorkspaceMenuAudienceMembership;
  canManageMenu: boolean;
  spfxContext?: BaseComponentContext;
  locale?: string;
  theme?: Theme;
  showUser?: boolean;
  onConfigChange?: (config: IWorkspaceMenuConfig) => void | Promise<void>;
}