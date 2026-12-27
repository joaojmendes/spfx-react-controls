/* eslint-disable no-script-url */
import type { IWorkspaceMenuConfig } from '../models/IWorkspaceMenuConfig';
import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuLinkConfig } from '../models/IWorkspaceMenuLinkConfig';
import type { IWorkspaceMenuResourceAccessConfig } from '../models/IWorkspaceMenuResourceAccessConfig';
import type { IWorkspaceMenuSectionConfig } from '../models/IWorkspaceMenuSectionConfig';
import type { IWorkspaceMenuResourceAccessState } from '../models/IWorkspaceMenuResourceAccessState';
export type { IWorkspaceMenuResourceAccessState } from '../models/IWorkspaceMenuResourceAccessState';
export type { WorkspaceMenuResourceAccessStatus } from '../models/WorkspaceMenuResourceAccessStatus';

const normalizeUrl = (value: string): string => value.trim().replace(/\/$/, '').toLocaleLowerCase();
const normalizeId = (value?: string): string => value?.trim().replace(/[{}]/g, '').toLocaleLowerCase() ?? '';

export const createWorkspaceMenuResourceKey = (
  resource: IWorkspaceMenuResourceAccessConfig,
): string => [
  resource.type,
  normalizeUrl(resource.siteUrl),
  normalizeId(resource.listId),
  resource.itemId ?? '',
  resource.serverRelativeUrl?.trim().toLocaleLowerCase() ?? '',
  resource.targetUrl?.trim().toLocaleLowerCase() ?? '',
].join('|');

const isHttpUrl = (value: string): boolean => /^https?:\/\//i.test(value);

const getManagedPathWebUrl = (target: URL): string => {
  const segments = target.pathname.split('/').filter(Boolean);
  const managedPathIndex = segments.findIndex((segment) => ['sites', 'teams'].includes(segment.toLocaleLowerCase()));
  if (managedPathIndex >= 0 && segments.length > managedPathIndex + 1) {
    return `${target.origin}/${segments.slice(0, managedPathIndex + 2).join('/')}`;
  }
  return target.origin;
};

/**
 * Creates an automatic exact-object descriptor for same-origin SharePoint links.
 * The hook resolves the URL as a site, list/library, list item, page, file or folder.
 * It never silently treats a deep URL as site access.
 */
export const deriveWorkspaceMenuResourceAccessFromHref = (
  href: string | undefined,
  currentWebUrl: string,
): IWorkspaceMenuResourceAccessConfig | undefined => {
  const value = href?.trim();
  if (!value || value.startsWith('#') || value.toLocaleLowerCase().startsWith('javascript:')) return undefined;

  try {
    const current = new URL(currentWebUrl);
    const target = new URL(value, currentWebUrl);
    if (!isHttpUrl(target.href) || target.origin.toLocaleLowerCase() !== current.origin.toLocaleLowerCase()) return undefined;

    const siteUrl = getManagedPathWebUrl(target);
    const normalizedTargetPath = target.pathname.replace(/\/$/, '').toLocaleLowerCase();
    const normalizedSitePath = new URL(siteUrl).pathname.replace(/\/$/, '').toLocaleLowerCase();

    if (normalizedTargetPath === normalizedSitePath) {
      return { type: 'site', siteUrl };
    }

    return {
      type: 'auto',
      siteUrl,
      targetUrl: target.href,
      serverRelativeUrl: decodeURIComponent(target.pathname),
    };
  } catch {
    return undefined;
  }
};

export const deduplicateWorkspaceMenuResources = (
  resources: readonly IWorkspaceMenuResourceAccessConfig[],
): IWorkspaceMenuResourceAccessConfig[] => Array.from(
  resources.reduce((map, resource) => {
    map.set(createWorkspaceMenuResourceKey(resource), resource);
    return map;
  }, new Map<string, IWorkspaceMenuResourceAccessConfig>()).values(),
);


export const resolveWorkspaceMenuResource = (
  link: Pick<IWorkspaceMenuLinkConfig, 'resourceAccess' | 'href'>,
  currentWebUrl: string,
): IWorkspaceMenuResourceAccessConfig | undefined => link.resourceAccess
  ?? deriveWorkspaceMenuResourceAccessFromHref(link.href, currentWebUrl);

const hasPotentialDescendants = (item: IWorkspaceMenuItemConfig): boolean =>
  !!item.items?.length || !!item.sections?.length || !!item.panelFooterButtons?.length;

export const collectWorkspaceMenuTopLevelResources = (
  config: IWorkspaceMenuConfig,
  currentWebUrl: string,
): IWorkspaceMenuResourceAccessConfig[] => deduplicateWorkspaceMenuResources([
  ...(config.actions ?? []).map((action) => resolveWorkspaceMenuResource(action, currentWebUrl)),
  ...config.items.map((item) => resolveWorkspaceMenuResource(item, currentWebUrl)),
].filter((resource): resource is IWorkspaceMenuResourceAccessConfig => !!resource && !resource.inheritFromParent));

/** Collects only the links displayed when this branch opens. Deeper levels can be added later without changing the resolver. */
export const collectWorkspaceMenuBranchResources = (
  item: IWorkspaceMenuItemConfig,
  currentWebUrl: string,
): IWorkspaceMenuResourceAccessConfig[] => {
  const resources: IWorkspaceMenuResourceAccessConfig[] = [];
  const collect = (link: IWorkspaceMenuLinkConfig): void => {
    const resource = resolveWorkspaceMenuResource(link, currentWebUrl);
    if (resource && !resource.inheritFromParent) resources.push(resource);
  };

  (item.items ?? []).forEach(collect);
  (item.panelFooterButtons ?? []).forEach(collect);
  (item.sections ?? []).forEach((section) => {
    if (section.resourceAccess && !section.resourceAccess.inheritFromParent) resources.push(section.resourceAccess);
    section.items.forEach(collect);
  });

  return deduplicateWorkspaceMenuResources(resources);
};


const isResourceAllowed = (
  resource: IWorkspaceMenuResourceAccessConfig | undefined,
  state: IWorkspaceMenuResourceAccessState,
  parentAllowed: boolean,
): boolean => {
  if (!resource) return true;
  if (resource.inheritFromParent) return parentAllowed;
  if (state.status !== 'resolved') return false;
  return state.allowedResourceKeys.has(createWorkspaceMenuResourceKey(resource));
};

const filterLink = (
  link: IWorkspaceMenuLinkConfig,
  state: IWorkspaceMenuResourceAccessState,
  currentWebUrl: string,
): IWorkspaceMenuLinkConfig | undefined => isResourceAllowed(
  resolveWorkspaceMenuResource(link, currentWebUrl),
  state,
  true,
) ? link : undefined;

const filterSection = (
  section: IWorkspaceMenuSectionConfig,
  state: IWorkspaceMenuResourceAccessState,
  currentWebUrl: string,
): IWorkspaceMenuSectionConfig | undefined => {
  const sectionAllowed = isResourceAllowed(section.resourceAccess, state, true);
  const items = section.items
    .map((link) => filterLink(link, state, currentWebUrl))
    .filter((link): link is IWorkspaceMenuLinkConfig => !!link);

  if (!sectionAllowed && items.length === 0) return undefined;
  if (items.length === 0 && section.items.length > 0) return undefined;

  return {
    ...section,
    // A denied section can remain as a heading when an independently secured child is visible.
    items,
  };
};

export const filterWorkspaceMenuTopLevelByResourceAccess = (
  config: IWorkspaceMenuConfig,
  state: IWorkspaceMenuResourceAccessState,
  currentWebUrl: string,
): IWorkspaceMenuConfig => ({
  ...config,
  actions: config.actions?.filter((action) => isResourceAllowed(
    resolveWorkspaceMenuResource(action, currentWebUrl), state, true,
  )),
  items: config.items.reduce<IWorkspaceMenuItemConfig[]>((visible, item) => {
    const ownAllowed = isResourceAllowed(resolveWorkspaceMenuResource(item, currentWebUrl), state, true);
    if (ownAllowed) {
      visible.push(item);
    } else if (hasPotentialDescendants(item)) {
      // Do not discard the branch: descendants may have unique permissions.
      visible.push({ ...item, href: undefined });
    }
    return visible;
  }, []),
});

export const filterWorkspaceMenuBranchByResourceAccess = (
  item: IWorkspaceMenuItemConfig,
  state: IWorkspaceMenuResourceAccessState,
  currentWebUrl: string,
): IWorkspaceMenuItemConfig => {
  const items = (item.items ?? [])
    .map((link) => filterLink(link, state, currentWebUrl))
    .filter((link): link is IWorkspaceMenuLinkConfig => !!link);
  const panelFooterButtons = (item.panelFooterButtons ?? [])
    .map((link) => filterLink(link, state, currentWebUrl))
    .filter((link): link is IWorkspaceMenuLinkConfig => !!link);
  const sections = (item.sections ?? [])
    .map((section) => filterSection(section, state, currentWebUrl))
    .filter((section): section is IWorkspaceMenuSectionConfig => !!section);

  return {
    ...item,
    items: item.items ? items : undefined,
    panelFooterButtons: item.panelFooterButtons ? panelFooterButtons : undefined,
    sections: item.sections ? sections : undefined,
  };
};
