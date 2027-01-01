// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceNavigationPickerProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';

export interface IWorkspaceNavigationPickerProps {
  spfxContext?: BaseComponentContext;
  locale?: string;
  onPicked: (url: string) => void;
}