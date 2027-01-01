// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuFieldModels.ts
// (IWorkspaceMenuImagePickerProps only; ApplicationCustomizerContext adapted to
// the library's BaseComponentContext contract).
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuPickedImage } from './IWorkspaceMenuPickedImage';

export interface IWorkspaceMenuImagePickerProps {
  spfxContext?: BaseComponentContext;
  locale?: string;
  onPicked: (image: IWorkspaceMenuPickedImage) => void;
}