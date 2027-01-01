// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuSectionsFieldProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuSectionConfig } from './IWorkspaceMenuSectionConfig';

export interface IWorkspaceMenuSectionsFieldProps {
  sections?: IWorkspaceMenuSectionConfig[];
  spfxContext?: BaseComponentContext;
  locale?: string;
  onChange: (sections: IWorkspaceMenuSectionConfig[]) => void;
}