import type { IWorkspaceMenuLinkImageConfig } from './IWorkspaceMenuLinkImageConfig';

export interface IWorkspaceMenuBrandConfig {
  title?: string;
  icon?: string;
  image?: IWorkspaceMenuLinkImageConfig;
  /** Opaque HEX color used for the menu brand surface. */
  backgroundColor?: string;
}
