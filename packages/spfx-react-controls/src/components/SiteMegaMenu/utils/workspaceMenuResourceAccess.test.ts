import { describe, expect, it } from 'vitest';
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import {
  collectWorkspaceMenuBranchResources,
  createWorkspaceMenuResourceKey,
  deriveWorkspaceMenuResourceAccessFromHref,
  filterWorkspaceMenuBranchByResourceAccess,
  filterWorkspaceMenuTopLevelByResourceAccess,
} from './workspaceMenuResourceAccess';

describe('workspaceMenuResourceAccess', () => {
  const site = {
    type: 'site' as const,
    siteUrl: 'https://contoso.sharepoint.com/sites/Finance',
  };

  it('fails closed for a protected top-level leaf until access is resolved', () => {
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'finance', text: 'Finance', resourceAccess: site }],
    };

    expect(filterWorkspaceMenuTopLevelByResourceAccess(config, {
      status: 'resolving',
      allowedResourceKeys: new Set(),
      deniedResourceKeys: new Set(),
    }, 'https://contoso.sharepoint.com/sites/home').items).toHaveLength(0);
  });

  it('keeps a denied top-level parent as a non-clickable container', () => {
    const config: IWorkspaceMenuConfig = {
      items: [{
        key: 'finance',
        text: 'Finance',
        href: site.siteUrl,
        resourceAccess: site,
        items: [{ key: 'shared-file', text: 'Shared file', href: `${site.siteUrl}/Documents/Shared.docx` }],
      }],
    };

    const result = filterWorkspaceMenuTopLevelByResourceAccess(config, {
      status: 'resolved',
      allowedResourceKeys: new Set(),
      deniedResourceKeys: new Set([createWorkspaceMenuResourceKey(site)]),
    }, 'https://contoso.sharepoint.com/sites/home');

    expect(result.items).toHaveLength(1);
    expect(result.items[0].href).toBeUndefined();
  });

  it('shows an allowed top-level item', () => {
    const config: IWorkspaceMenuConfig = {
      items: [{ key: 'finance', text: 'Finance', resourceAccess: site }],
    };

    expect(filterWorkspaceMenuTopLevelByResourceAccess(config, {
      status: 'resolved',
      allowedResourceKeys: new Set([createWorkspaceMenuResourceKey(site)]),
      deniedResourceKeys: new Set(),
    }, 'https://contoso.sharepoint.com/sites/home').items).toHaveLength(1);
  });

  it('derives an exact automatic descriptor for a child URL instead of a site descriptor', () => {
    const resource = deriveWorkspaceMenuResourceAccessFromHref(
      'https://contoso.sharepoint.com/sites/Finance/Documents/Private/Contract.docx',
      'https://contoso.sharepoint.com/sites/Home',
    );

    expect(resource?.type).toBe('auto');
    expect(resource?.serverRelativeUrl).toBe('/sites/Finance/Documents/Private/Contract.docx');
  });

  it('collects and trims protected resources only when a branch is opened', () => {
    const privateFile = {
      type: 'file' as const,
      siteUrl: site.siteUrl,
      serverRelativeUrl: '/sites/Finance/Documents/Private.docx',
    };
    const item = {
      key: 'finance',
      text: 'Finance',
      items: [
        { key: 'public', text: 'Public' },
        { key: 'private', text: 'Private', resourceAccess: privateFile },
      ],
    };

    expect(collectWorkspaceMenuBranchResources(item, 'https://contoso.sharepoint.com/sites/home')).toHaveLength(1);
    expect(filterWorkspaceMenuBranchByResourceAccess(item, {
      status: 'resolved',
      allowedResourceKeys: new Set(),
      deniedResourceKeys: new Set([createWorkspaceMenuResourceKey(privateFile)]),
    }, 'https://contoso.sharepoint.com/sites/home').items?.map(({ key }) => key)).toEqual(['public']);
  });
});
