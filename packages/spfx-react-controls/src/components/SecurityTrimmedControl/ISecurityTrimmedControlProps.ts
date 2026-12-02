import type * as React from "react";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { SPPermission } from "@microsoft/sp-page-context";

export type SecurityTrimmedPermission = Pick<SPPermission, "value">;

export enum PermissionLevel {
  currentWeb = "currentWeb",
  currentList = "currentList",
  remoteWeb = "remoteWeb",
  remoteListOrLib = "remoteListOrLib",
  remoteListItem = "remoteListItem",
  remoteFolder = "remoteFolder",
}

export type SecurityTrimmedPermissionMatchMode = "all" | "any";

export interface ISecurityTrimmedPermissionCheckOptions {
  /** SPFx context. Optional when `checkPermissions` supplies its own data source. */
  context?: BaseComponentContext;
  /** Permissions required to reveal the protected content. */
  permissions: readonly SecurityTrimmedPermission[];
  /** SharePoint object whose effective permissions are checked. */
  level: PermissionLevel;
  /** Requires every permission by default, or at least one with `"any"`. */
  permissionMatchMode?: SecurityTrimmedPermissionMatchMode;
  /** Absolute URL of the remote web. */
  remoteSiteUrl?: string;
  /** Server-relative URL of the remote list or library. */
  relativeLibOrListUrl?: string;
  /** Full folder path, or a folder name relative to `relativeLibOrListUrl`. */
  folderPath?: string;
  /** Remote list item id. */
  itemId?: number;
}

export type SecurityTrimmedPermissionChecker = (
  options: Readonly<ISecurityTrimmedPermissionCheckOptions>,
) => boolean | Promise<boolean>;

export interface IUseSecurityTrimmedControlOptions
  extends ISecurityTrimmedPermissionCheckOptions {
  /** Optional permission-check override for cached, delegated or mocked checks. */
  checkPermissions?: SecurityTrimmedPermissionChecker;
}

export interface ISecurityTrimmedControlProps
  extends IUseSecurityTrimmedControlOptions {
  /** Content rendered when the effective permissions match. */
  children?: React.ReactNode;
  /** Renders a Fluent UI spinner while permissions are being checked. */
  showLoadingAnimation?: boolean;
  /** Custom content rendered during the permission check. */
  loadingControl?: React.ReactNode;
  /** Content rendered when the effective permissions do not match. */
  noPermissionsControl?: React.ReactNode;
  /** Custom permission-check error content. */
  errorControl?: React.ReactNode | ((error: Error) => React.ReactNode);
  /** Called after a successful permission decision. */
  onPermissionsChecked?: (hasPermissions: boolean) => void;
  /** Called when the permission check fails. */
  onError?: (error: Error) => void;
  /** Accessible loading label. */
  loadingMessage?: string;
  /** User-facing permission-check failure message. */
  errorMessage?: string;
  /** Retry action label. */
  retryMessage?: string;
  /** Extra class applied to the root container. */
  className?: string;
  /** Extra inline styles applied to the root container. */
  style?: React.CSSProperties;
}

