// SM5-R site/local scope authorization helper (new contract, no source
// counterpart). Pure effective-permissions evaluation for the approved
// site/local policy: canManageMenu additionally requires the current user's
// effective permissions on the current web to include ManageWeb
// (Microsoft.SharePoint.Client.PermissionKind 31). ManageLists is NOT an
// independent grant. SharePoint remains the enforcement boundary; this probe
// only decides whether the editor UI is offered. The bit arithmetic mirrors
// the documented PermissionKind layout already used by
// useWorkspaceMenuResourceAccess (one-based positions in SP.BasePermissions,
// first 32 in Low, the rest in High).
export interface ISharePointEffectivePermissions {
  High?: string | number;
  Low?: string | number;
  high?: string | number;
  low?: string | number;
}

export interface ISharePointWebPermissionsPayload {
  EffectiveBasePermissions?: ISharePointEffectivePermissions;
}

const MANAGE_WEB_PERMISSION_KIND = 31;

const readPermissionWord = (value: string | number | undefined): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed >>> 0 : 0;
};

const hasPermissionKind = (
  permissions: ISharePointEffectivePermissions | undefined,
  permissionKind: number,
): boolean => {
  if (!permissions || permissionKind < 0 || permissionKind > 63) return false;
  const bitIndex = permissionKind - 1;
  const isHigh = bitIndex >= 32;
  const bit = isHigh ? bitIndex - 32 : bitIndex;
  const word = readPermissionWord(isHigh
    ? permissions.High ?? permissions.high
    : permissions.Low ?? permissions.low);
  return (word & (2 ** bit)) !== 0;
};

/** True when the payload grants ManageWeb on the current web. */
export const hasWebManagePermissions = (
  payload: ISharePointWebPermissionsPayload | undefined,
): boolean => hasPermissionKind(payload?.EffectiveBasePermissions, MANAGE_WEB_PERMISSION_KIND);