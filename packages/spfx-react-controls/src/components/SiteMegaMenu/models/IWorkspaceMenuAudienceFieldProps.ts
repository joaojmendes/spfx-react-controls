// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuFieldModels.ts
// (IWorkspaceMenuAudienceFieldProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuAudienceConfig } from './IWorkspaceMenuAudienceConfig';

export interface IWorkspaceMenuAudienceFieldProps {
  audience?: IWorkspaceMenuAudienceConfig;
  spfxContext?: BaseComponentContext;
  onChange: (audience?: IWorkspaceMenuAudienceConfig) => void;
}