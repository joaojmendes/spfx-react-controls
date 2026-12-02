import { SPHttpClient } from "@microsoft/sp-http";
import type {
  ISecurityTrimmedPermissionCheckOptions,
  SecurityTrimmedPermission,
  SecurityTrimmedPermissionMatchMode,
} from "./ISecurityTrimmedControlProps";
import { PermissionLevel } from "./ISecurityTrimmedControlProps";

interface IRestPermissionMask {
  Low: number;
  High: number;
}

interface IEffectiveBasePermissionsResponse {
  EffectiveBasePermissions?: IRestPermissionMask;
  d?: {
    EffectiveBasePermissions?: IRestPermissionMask;
  };
}

const REMOTE_PERMISSION_LEVELS = new Set<PermissionLevel>([
  PermissionLevel.remoteWeb,
  PermissionLevel.remoteListOrLib,
  PermissionLevel.remoteListItem,
  PermissionLevel.remoteFolder,
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRestPermissionMask(value: unknown): value is IRestPermissionMask {
  if (!isRecord(value)) return false;
  return (
    typeof value.Low === "number" &&
    Number.isFinite(value.Low) &&
    typeof value.High === "number" &&
    Number.isFinite(value.High)
  );
}

function readPermissionMask(payload: unknown): IRestPermissionMask {
  if (!isRecord(payload)) {
    throw new Error("SharePoint returned an invalid effective-permissions response.");
  }

  const response = payload as IEffectiveBasePermissionsResponse;
  const mask =
    response.EffectiveBasePermissions ??
    response.d?.EffectiveBasePermissions;

  if (!isRestPermissionMask(mask)) {
    throw new Error("SharePoint did not return an effective permission mask.");
  }

  return mask;
}

function requirePermissions(
  permissions: readonly SecurityTrimmedPermission[],
): readonly SecurityTrimmedPermission[] {
  if (permissions.length === 0) {
    throw new Error("At least one SharePoint permission is required.");
  }
  return permissions;
}

function normaliseWebUrl(value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(
      "remoteSiteUrl is required for remote permission checks.",
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(value);
  } catch {
    throw new Error("remoteSiteUrl must be an absolute HTTP or HTTPS URL.");
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error("remoteSiteUrl must be an absolute HTTP or HTTPS URL.");
  }

  parsedUrl.hash = "";
  parsedUrl.search = "";
  return parsedUrl.toString().replace(/\/+$/, "");
}

function normaliseServerRelativeUrl(value: string | undefined): string {
  if (!value?.trim()) {
    throw new Error(
      "relativeLibOrListUrl is required for remote list, item and folder checks.",
    );
  }

  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return new URL(trimmed).pathname;
  }

  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function escapeRestPath(value: string): string {
  return `'${encodeURIComponent(value.replace(/'/g, "''"))}'`;
}

function resolveFolderPath(
  listOrLibraryPath: string,
  folderPath: string | undefined,
): string {
  if (!folderPath?.trim()) {
    throw new Error("folderPath is required for a remote folder check.");
  }

  const trimmed = folderPath.trim();
  if (trimmed.startsWith("/")) return trimmed;

  return `${listOrLibraryPath.replace(/\/+$/, "")}/${trimmed.replace(
    /^\/+/,
    "",
  )}`;
}

function requireItemId(itemId: number | undefined): number {
  if (
    itemId === undefined ||
    !Number.isSafeInteger(itemId) ||
    itemId <= 0
  ) {
    throw new Error(
      "itemId must be a positive integer for a remote list item check.",
    );
  }
  return itemId;
}

export function buildSecurityTrimmedPermissionUrl(
  options: ISecurityTrimmedPermissionCheckOptions,
): string {
  if (!REMOTE_PERMISSION_LEVELS.has(options.level)) {
    throw new Error("Current web and list checks use the SPFx page context.");
  }

  const webUrl = normaliseWebUrl(options.remoteSiteUrl);

  if (options.level === PermissionLevel.remoteWeb) {
    return `${webUrl}/_api/web/EffectiveBasePermissions`;
  }

  const listOrLibraryPath = normaliseServerRelativeUrl(
    options.relativeLibOrListUrl,
  );
  const quotedListPath = escapeRestPath(listOrLibraryPath);

  if (options.level === PermissionLevel.remoteListOrLib) {
    return `${webUrl}/_api/web/GetList(${quotedListPath})/EffectiveBasePermissions`;
  }

  if (options.level === PermissionLevel.remoteListItem) {
    return `${webUrl}/_api/web/GetList(${quotedListPath})/Items(${requireItemId(
      options.itemId,
    )})/EffectiveBasePermissions`;
  }

  const folderPath = resolveFolderPath(
    listOrLibraryPath,
    options.folderPath,
  );
  return `${webUrl}/_api/web/GetFolderByServerRelativeUrl(${escapeRestPath(
    folderPath,
  )})/EffectiveBasePermissions`;
}

function matchesPermissions(
  effectivePermissions: IRestPermissionMask,
  requestedPermissions: readonly SecurityTrimmedPermission[],
  matchMode: SecurityTrimmedPermissionMatchMode,
): boolean {
  const matches = requestedPermissions.map((permission) => {
    const requestedMask = permission.value;
    return (
      (effectivePermissions.High & requestedMask.High) === requestedMask.High &&
      (effectivePermissions.Low & requestedMask.Low) === requestedMask.Low
    );
  });

  return matchMode === "any"
    ? matches.some(Boolean)
    : matches.every(Boolean);
}

async function loadRemotePermissionMask(
  options: ISecurityTrimmedPermissionCheckOptions,
): Promise<IRestPermissionMask | undefined> {
  if (!options.context) {
    throw new Error(
      "A SharePoint context is required for remote permission checks.",
    );
  }

  const url = buildSecurityTrimmedPermissionUrl(options);
  const response = await options.context.spHttpClient.get(
    url,
    SPHttpClient.configurations.v1,
    { headers: { Accept: "application/json;odata=nometadata" } },
  );

  if ([401, 403, 404].includes(response.status)) return undefined;

  if (!response.ok) {
    throw new Error(
      `SharePoint permission check failed (${response.status}): ${response.statusText}`,
    );
  }

  const payload: unknown = await response.json();
  return readPermissionMask(payload);
}

export async function checkSecurityTrimmedPermissions(
  options: ISecurityTrimmedPermissionCheckOptions,
): Promise<boolean> {
  const requestedPermissions = requirePermissions(options.permissions);
  const matchMode = options.permissionMatchMode ?? "all";

  if (options.level === PermissionLevel.currentWeb) {
    if (!options.context?.pageContext.web.permissions) {
      throw new Error(
        "A SharePoint context is required for current web permission checks.",
      );
    }

    return matchesPermissions(
      options.context.pageContext.web.permissions.value,
      requestedPermissions,
      matchMode,
    );
  }

  if (options.level === PermissionLevel.currentList) {
    const listPermissions = options.context?.pageContext.list?.permissions;
    if (!listPermissions) {
      throw new Error(
        "The current page is not associated with a SharePoint list.",
      );
    }

    return matchesPermissions(
      listPermissions.value,
      requestedPermissions,
      matchMode,
    );
  }

  const remotePermissions = await loadRemotePermissionMask(options);
  if (!remotePermissions) return false;

  return matchesPermissions(
    remotePermissions,
    requestedPermissions,
    matchMode,
  );
}

export function getSecurityTrimmedRequestKey(
  options: ISecurityTrimmedPermissionCheckOptions,
): string {
  return [
    options.level,
    options.permissionMatchMode ?? "all",
    options.remoteSiteUrl ?? "",
    options.relativeLibOrListUrl ?? "",
    options.folderPath ?? "",
    options.itemId ?? "",
    ...options.permissions.map(
      (permission) => `${permission.value.High}:${permission.value.Low}`,
    ),
  ].join("|");
}

