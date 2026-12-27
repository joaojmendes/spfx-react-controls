import { describe, expect, it } from 'vitest';
import type { IWorkspaceMenuAudienceConfig } from '../models/IWorkspaceMenuAudienceConfig';
import type { IWorkspaceMenuAudienceGroup } from '../models/IWorkspaceMenuAudienceGroup';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import {
  collectWorkspaceMenuAudienceGroupIds,
  filterWorkspaceMenuConfigByAudience,
  isWorkspaceMenuAudienceVisible,
  type IWorkspaceMenuAudienceMembership,
} from './workspaceMenuAudience';

const HR_GROUP_ID = '11111111-1111-4111-8111-111111111111';
const FINANCE_GROUP_ID = '22222222-2222-4222-8222-222222222222';
const OPERATIONS_GROUP_ID = '33333333-3333-4333-8333-333333333333';

const group = (id: string, displayName: string): IWorkspaceMenuAudienceGroup => ({
  id,
  displayName,
});

const resolvedMembership = (...groupIds: string[]): IWorkspaceMenuAudienceMembership => ({
  status: 'resolved',
  groupIds,
});

const audience = (groupId: string): IWorkspaceMenuAudienceConfig => ({
  group: group(groupId, `Group ${groupId}`),
});

describe('workspace menu audience targeting', () => {
  it('collects and de-duplicates groups from every targetable node', () => {
    const config: IWorkspaceMenuConfig = {
      actions: [{ key: 'action', text: 'Action', audience: audience(HR_GROUP_ID) }],
      items: [{
        key: 'people',
        text: 'People',
        href: '/people',
        audience: audience(HR_GROUP_ID.toLocaleUpperCase()),
        items: [{ key: 'direct', text: 'Direct', audience: audience(FINANCE_GROUP_ID) }],
        panelFooterButtons: [{ key: 'footer', text: 'Footer', audience: audience(OPERATIONS_GROUP_ID) }],
        sections: [{
          key: 'section',
          title: 'Section',
          audience: audience(FINANCE_GROUP_ID),
          items: [{ key: 'section-link', text: 'Link', audience: audience(HR_GROUP_ID) }],
        }],
      }],
    };

    expect(collectWorkspaceMenuAudienceGroupIds(config)).toEqual([
      HR_GROUP_ID,
      FINANCE_GROUP_ID,
      OPERATIONS_GROUP_ID,
    ]);
  });

  it('shows a targeted entry to a member of its selected group', () => {
    expect(isWorkspaceMenuAudienceVisible(
      audience(HR_GROUP_ID),
      resolvedMembership(HR_GROUP_ID.toLocaleUpperCase()),
    )).toBe(true);
  });

  it('hides a targeted entry from a non-member', () => {
    expect(isWorkspaceMenuAudienceVisible(
      audience(HR_GROUP_ID),
      resolvedMembership(FINANCE_GROUP_ID),
    )).toBe(false);
  });

  it('fails closed for targeted entries while membership is loading or failed', () => {
    const targetedAudience = audience(HR_GROUP_ID);
    expect(isWorkspaceMenuAudienceVisible(targetedAudience, {
      status: 'resolving',
      groupIds: [],
    })).toBe(false);
    expect(isWorkspaceMenuAudienceVisible(targetedAudience, {
      status: 'failed',
      groupIds: [],
    })).toBe(false);
    expect(isWorkspaceMenuAudienceVisible(undefined, {
      status: 'failed',
      groupIds: [],
    })).toBe(true);
  });

  it('always keeps Home visible and ignores any stale Home audience configuration', () => {
    const config: IWorkspaceMenuConfig = {
      items: [{
        key: 'HOME',
        text: 'Home',
        href: '/',
        audience: audience(FINANCE_GROUP_ID),
      }],
    };

    expect(collectWorkspaceMenuAudienceGroupIds(config)).toEqual([]);
    expect(filterWorkspaceMenuConfigByAudience(config, {
      status: 'failed',
      groupIds: [],
    }).items).toEqual([{
      key: 'HOME',
      text: 'Home',
      href: '/',
    }]);
  });

  it('recursively filters links, sections, footer buttons, actions, and empty parents', () => {
    const config: IWorkspaceMenuConfig = {
      actions: [
        { key: 'settings', actionKey: 'settings', text: 'Settings', audience: audience(FINANCE_GROUP_ID) },
        { key: 'hr-action', text: 'HR action', audience: audience(HR_GROUP_ID) },
        { key: 'finance-action', text: 'Finance action', audience: audience(FINANCE_GROUP_ID) },
      ],
      items: [
        { key: 'home', text: 'Home', href: '/' },
        {
          key: 'people',
          text: 'People',
          items: [
            { key: 'hr-link', text: 'HR link', href: '/hr', audience: audience(HR_GROUP_ID) },
            { key: 'finance-link', text: 'Finance link', href: '/finance', audience: audience(FINANCE_GROUP_ID) },
          ],
          panelFooterButtons: [
            { key: 'finance-footer', text: 'Finance footer', href: '/finance', audience: audience(FINANCE_GROUP_ID) },
          ],
          sections: [
            {
              key: 'finance-section',
              title: 'Finance',
              items: [{ key: 'finance-section-link', text: 'Finance', audience: audience(FINANCE_GROUP_ID) }],
            },
            {
              key: 'hr-section',
              title: 'HR',
              items: [{ key: 'hr-section-link', text: 'HR', href: '/hr/policies', audience: audience(HR_GROUP_ID) }],
            },
          ],
        },
        {
          key: 'finance-only-parent',
          text: 'Finance only',
          items: [{ key: 'finance-child', text: 'Finance child', audience: audience(FINANCE_GROUP_ID) }],
        },
      ],
    };

    const filtered = filterWorkspaceMenuConfigByAudience(
      config,
      resolvedMembership(HR_GROUP_ID),
    );

    expect(filtered.actions?.map(({ key }) => key)).toEqual(['settings', 'hr-action']);
    expect(filtered.items.map(({ key }) => key)).toEqual(['home', 'people']);
    expect(filtered.items[1].items?.map(({ key }) => key)).toEqual(['hr-link']);
    expect(filtered.items[1].panelFooterButtons).toEqual([]);
    expect(filtered.items[1].sections?.map(({ key }) => key)).toEqual(['hr-section']);
  });

  it('returns the original configuration when no targeting is configured', () => {
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'empty', text: 'Empty' }],
    };

    expect(filterWorkspaceMenuConfigByAudience(config, {
      status: 'not-required',
      groupIds: [],
    })).toBe(config);
  });
});
