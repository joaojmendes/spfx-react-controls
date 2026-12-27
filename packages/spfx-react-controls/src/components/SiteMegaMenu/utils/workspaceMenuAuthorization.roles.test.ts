import { describe, expect, it } from 'vitest';
import {
  accessTokenHasTenantAdministratorRole,
  GLOBAL_ADMINISTRATOR_ROLE_TEMPLATE_ID,
  hasTenantAdministratorRoleTemplateId,
  SHAREPOINT_ADMINISTRATOR_ROLE_TEMPLATE_ID,
} from './workspaceMenuAuthorization';

const createAccessToken = (claims: unknown): string => {
  const encodedPayload = window.btoa(JSON.stringify(claims))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return `header.${encodedPayload}.signature`;
};

describe('workspace menu administrator role authorization', () => {
  it('recognizes the Global Administrator role from token claims', () => {
    const accessToken = createAccessToken({
      wids: [GLOBAL_ADMINISTRATOR_ROLE_TEMPLATE_ID],
    });

    expect(accessTokenHasTenantAdministratorRole(accessToken)).toBe(true);
  });

  it('recognizes the SharePoint Administrator role from token claims', () => {
    const accessToken = createAccessToken({
      wids: [SHAREPOINT_ADMINISTRATOR_ROLE_TEMPLATE_ID],
    });

    expect(accessTokenHasTenantAdministratorRole(accessToken)).toBe(true);
  });

  it('matches role-template IDs without case sensitivity', () => {
    expect(hasTenantAdministratorRoleTemplateId([
      GLOBAL_ADMINISTRATOR_ROLE_TEMPLATE_ID.toUpperCase(),
    ])).toBe(true);
  });

  it('rejects unrelated administrator roles', () => {
    const accessToken = createAccessToken({
      wids: ['194ae4cb-b126-40b2-bd5b-6091b380977d'],
    });

    expect(accessTokenHasTenantAdministratorRole(accessToken)).toBe(false);
  });

  it.each([
    ['missing wids claim', createAccessToken({})],
    ['non-array wids claim', createAccessToken({ wids: GLOBAL_ADMINISTRATOR_ROLE_TEMPLATE_ID })],
    ['array token payload', createAccessToken([])],
    ['malformed token', 'not-a-jwt'],
    ['invalid token payload', 'header.invalid-payload.signature'],
  ])('rejects a token with %s', (_scenario, accessToken) => {
    expect(accessTokenHasTenantAdministratorRole(accessToken)).toBe(false);
  });
});
