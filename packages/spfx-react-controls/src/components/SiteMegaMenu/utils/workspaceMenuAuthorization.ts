export const GLOBAL_ADMINISTRATOR_ROLE_TEMPLATE_ID = '62e90394-69f5-4237-9190-012177145e10';
export const SHAREPOINT_ADMINISTRATOR_ROLE_TEMPLATE_ID = 'f28a1f50-f6e7-4571-818b-6a12f2af6b6c';
import type { IWorkspaceMenuAuthorizationState } from '../models/IWorkspaceMenuAuthorizationState';
export type { IWorkspaceMenuAuthorizationState } from '../models/IWorkspaceMenuAuthorizationState';

const TENANT_ADMINISTRATOR_ROLE_TEMPLATE_IDS = new Set([
  GLOBAL_ADMINISTRATOR_ROLE_TEMPLATE_ID,
  SHAREPOINT_ADMINISTRATOR_ROLE_TEMPLATE_ID,
]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const decodeAccessTokenClaims = (accessToken: string): Record<string, unknown> | undefined => {
  const encodedPayload = accessToken.split('.')[1];
  if (!encodedPayload) return undefined;

  try {
    const base64Payload = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
    const paddedPayload = base64Payload.padEnd(
      base64Payload.length + ((4 - (base64Payload.length % 4)) % 4),
      '=',
    );
    const claims = JSON.parse(window.atob(paddedPayload)) as unknown;

    return isRecord(claims) ? claims : undefined;
  } catch {
    return undefined;
  }
};

export const hasTenantAdministratorRoleTemplateId = (
  roleTemplateIds: readonly unknown[],
): boolean => roleTemplateIds.some(
  (roleTemplateId) =>
    typeof roleTemplateId === 'string' &&
    TENANT_ADMINISTRATOR_ROLE_TEMPLATE_IDS.has(roleTemplateId.toLowerCase()),
);

export const accessTokenHasTenantAdministratorRole = (accessToken: string): boolean => {
  const roleTemplateIds = decodeAccessTokenClaims(accessToken)?.wids;

  return Array.isArray(roleTemplateIds) &&
    hasTenantAdministratorRoleTemplateId(roleTemplateIds);
};

export const hasConfiguredEditorGroupMembership = (
  configuredGroupIds: readonly string[],
  matchedGroupIds: readonly string[],
): boolean => {
  const normalizedMatchedGroupIds = new Set(
    matchedGroupIds.map((groupId) => groupId.toLowerCase()),
  );

  return configuredGroupIds.some((groupId) =>
    normalizedMatchedGroupIds.has(groupId.toLowerCase()));
};

export const canManageWorkspaceMenu = ({
  isTenantAdministrator,
  isConfiguredEditorGroupMember,
}: IWorkspaceMenuAuthorizationState): boolean =>
  isTenantAdministrator || isConfiguredEditorGroupMember;
