import type { WorkspaceMenuLinkImageSize } from './WorkspaceMenuLinkImageSize';

export interface IWorkspaceMenuLinkImageConfig {
  url: string;
  name?: string;
  altText?: string;
  size?: WorkspaceMenuLinkImageSize;
  /** Iconify icon rendered when the configured image cannot be loaded. */
  fallbackIcon?: string;
}
