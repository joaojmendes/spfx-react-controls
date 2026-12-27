// Copied from sharepoint-mega-menu@95de470e
// src/models/IWorkspaceMenuComponentProps.ts (IWorkspaceMenuSettingsPanelProps
// only). Only adaptation: the host-coupled ApplicationCustomizerContext is typed
// as the SPFx BaseComponentContext, the context contract established by this
// library (SM2 will wire the provider).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { Theme } from '@fluentui/react-components';
import type { IWorkspaceMenuAudienceMembership } from './IWorkspaceMenuAudienceMembership';
import type { IWorkspaceMenuConfig } from './IWorkspaceMenuConfig';

export interface IWorkspaceMenuSettingsPanelProps {
  isOpen: boolean;
  config: IWorkspaceMenuConfig;
  audienceMembership: IWorkspaceMenuAudienceMembership;
  defaultBrandTitle: string;
  spfxContext?: BaseComponentContext;
  locale?: string;
  theme?: Theme;
  onDismiss: () => void;
  onSave: (config: IWorkspaceMenuConfig) => void | Promise<void>;
}