// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuManagerProps only). Only adaptation: the host-coupled
// ApplicationCustomizerContext is typed as the SPFx BaseComponentContext, the
// context contract established by this library (SM2 will wire the provider).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { Theme } from '@fluentui/react-components';
import type { IWorkspaceMenuConfig } from './IWorkspaceMenuConfig';

export interface IWorkspaceMenuManagerProps {
  config: IWorkspaceMenuConfig;
  defaultBrandTitle: string;
  spfxContext?: BaseComponentContext;
  locale?: string;
  theme?: Theme;
  onChange: (config: IWorkspaceMenuConfig) => void;
}