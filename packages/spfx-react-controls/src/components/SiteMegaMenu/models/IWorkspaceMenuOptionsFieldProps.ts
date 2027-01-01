// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuManager.ts
// (IWorkspaceMenuOptionsFieldProps only).
import type { IWorkspaceMenuOptions } from './IWorkspaceMenuOptions';

export interface IWorkspaceMenuOptionsFieldProps {
  options?: IWorkspaceMenuOptions;
  onChange: (options: IWorkspaceMenuOptions) => void;
}