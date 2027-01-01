import { describe, expect, it } from 'vitest';
import {
  canManageWorkspaceMenu,
  hasConfiguredEditorGroupMembership,
} from './workspaceMenuAuthorization';

describe('workspace menu configured editor group authorization', () => {
  const configuredGroupIds = [
    '11111111-1111-1111-1111-111111111111',
    'AAAAAAAA-AAAA-AAAA-AAAA-AAAAAAAAAAAA',
  ];

  it('recognizes membership in any configured group', () => {
    expect(hasConfiguredEditorGroupMembership(
      configuredGroupIds,
      ['11111111-1111-1111-1111-111111111111'],
    )).toBe(true);
  });

  it('matches group IDs without case sensitivity', () => {
    expect(hasConfiguredEditorGroupMembership(
      configuredGroupIds,
      ['aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'],
    )).toBe(true);
  });

  it.each([
    ['no configured groups', [], ['11111111-1111-1111-1111-111111111111']],
    ['no matched groups', configuredGroupIds, []],
    ['no matching group', configuredGroupIds, ['22222222-2222-2222-2222-222222222222']],
  ])('rejects membership when there are %s', (_scenario, configured, matched) => {
    expect(hasConfiguredEditorGroupMembership(configured, matched)).toBe(false);
  });
});

describe('workspace menu management decision', () => {
  it.each([
    ['Global or SharePoint Administrator', true, false],
    ['configured editor group member', false, true],
    ['administrator who is also a group member', true, true],
  ])('allows a %s', (_scenario, isTenantAdministrator, isConfiguredEditorGroupMember) => {
    expect(canManageWorkspaceMenu({
      isTenantAdministrator,
      isConfiguredEditorGroupMember,
    })).toBe(true);
  });

  it('rejects a user who is neither an administrator nor a configured group member', () => {
    expect(canManageWorkspaceMenu({
      isTenantAdministrator: false,
      isConfiguredEditorGroupMember: false,
    })).toBe(false);
  });
});
