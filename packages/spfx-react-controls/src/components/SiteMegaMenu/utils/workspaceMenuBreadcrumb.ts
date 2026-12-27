import type { IWorkspaceMenuItemConfig } from '../models/IWorkspaceMenuItemConfig';
import type { IWorkspaceMenuBreadcrumbContext } from '../models/IWorkspaceMenuBreadcrumbContext';
import type { IWorkspaceMenuBreadcrumbEntry } from '../models/IWorkspaceMenuBreadcrumbEntry';
export type { IWorkspaceMenuBreadcrumbContext } from '../models/IWorkspaceMenuBreadcrumbContext';
export type { IWorkspaceMenuBreadcrumbEntry } from '../models/IWorkspaceMenuBreadcrumbEntry';

interface IWorkspaceMenuNavigationEntry {
  key: string;
  href?: string;
  depth: number;
}

const TENANT_HOME_KEY = 'tenant-root-home';

export const isWorkspaceMenuHomeItem = (
  item: Pick<IWorkspaceMenuItemConfig, 'key'>,
): boolean => item.key.toLocaleLowerCase() === 'home';

const normalizePathname = (pathname: string): string => {
  const normalized = pathname.replace(/\/+$/, '').toLocaleLowerCase();
  return normalized || '/';
};

const parseUrl = (value: string, baseUrl?: string): URL | undefined => {
  try {
    return new URL(value, baseUrl);
  } catch {
    return undefined;
  }
};

const isSameUrl = (left: string | undefined, right: string, baseUrl: string): boolean => {
  if (!left) return false;
  const leftUrl = parseUrl(left, baseUrl);
  const rightUrl = parseUrl(right, baseUrl);
  return !!leftUrl && !!rightUrl
    && leftUrl.origin.toLocaleLowerCase() === rightUrl.origin.toLocaleLowerCase()
    && normalizePathname(leftUrl.pathname) === normalizePathname(rightUrl.pathname);
};

const isUrlAtOrBelow = (ancestorHref: string, candidateHref: string, baseUrl: string): boolean => {
  const ancestorUrl = parseUrl(ancestorHref, baseUrl);
  const candidateUrl = parseUrl(candidateHref, baseUrl);
  if (!ancestorUrl || !candidateUrl) return false;
  if (ancestorUrl.origin.toLocaleLowerCase() !== candidateUrl.origin.toLocaleLowerCase()) return false;

  const ancestorPath = normalizePathname(ancestorUrl.pathname);
  const candidatePath = normalizePathname(candidateUrl.pathname);
  return ancestorPath === '/'
    || candidatePath === ancestorPath
    || candidatePath.startsWith(`${ancestorPath}/`);
};

const getUrlMatchScore = (
  href: string,
  currentHref: string,
  depth: number,
): number | undefined => {
  const currentUrl = parseUrl(currentHref);
  const targetUrl = parseUrl(href, currentHref);
  if (!currentUrl || !targetUrl) return undefined;
  if (targetUrl.protocol !== 'http:' && targetUrl.protocol !== 'https:') return undefined;
  if (targetUrl.origin.toLocaleLowerCase() !== currentUrl.origin.toLocaleLowerCase()) return undefined;

  const currentPathname = normalizePathname(currentUrl.pathname);
  const targetPathname = normalizePathname(targetUrl.pathname);
  if (targetUrl.search && targetUrl.search !== currentUrl.search) return undefined;
  if (targetUrl.hash && targetUrl.hash !== currentUrl.hash) return undefined;

  if (currentPathname === targetPathname) {
    return 100_000 + targetPathname.length + depth;
  }

  if (targetPathname !== '/' && currentPathname.startsWith(`${targetPathname}/`)) {
    return targetPathname.length * 10 + depth;
  }

  return undefined;
};

const getNavigationEntries = (
  items: readonly IWorkspaceMenuItemConfig[],
): IWorkspaceMenuNavigationEntry[] => {
  const entries: IWorkspaceMenuNavigationEntry[] = [];

  for (const item of items) {
    entries.push({ key: item.key, href: item.href, depth: 0 });
    for (const link of item.items ?? []) {
      entries.push({ key: link.key, href: link.href, depth: 1 });
    }
    for (const section of item.sections ?? []) {
      for (const link of section.items) {
        entries.push({ key: link.key, href: link.href, depth: 1 });
      }
    }
  }

  return entries;
};

const resolveMenuBreadcrumb = (
  items: readonly IWorkspaceMenuItemConfig[],
  selectedKey?: string,
): IWorkspaceMenuBreadcrumbEntry[] => {
  if (!selectedKey) return [];

  for (const item of items) {
    const parentEntry = { key: item.key, label: item.text || item.key, href: item.href };
    if (item.key === selectedKey) return [parentEntry];

    const directLink = item.items?.find((link) => link.key === selectedKey);
    if (directLink) {
      return [
        parentEntry,
        { key: directLink.key, label: directLink.text || directLink.key, href: directLink.href },
      ];
    }

    for (const section of item.sections ?? []) {
      const sectionLink = section.items.find((link) => link.key === selectedKey);
      if (sectionLink) {
        return [
          parentEntry,
          { key: sectionLink.key, label: sectionLink.text || sectionLink.key, href: sectionLink.href },
        ];
      }
    }
  }

  return [];
};

const deduplicateBreadcrumbEntries = (
  entries: readonly IWorkspaceMenuBreadcrumbEntry[],
  baseUrl: string,
): IWorkspaceMenuBreadcrumbEntry[] => {
  const keys = new Set<string>();
  const urls: string[] = [];

  return entries.filter((entry) => {
    if (entry.href && urls.some((url) => isSameUrl(entry.href, url, baseUrl))) return false;
    if (!entry.href && keys.has(entry.key)) return false;
    keys.add(entry.key);
    if (entry.href) urls.push(entry.href);
    return true;
  });
};

export const resolveTenantRootUrl = (currentHref?: string): string | undefined => {
  if (!currentHref) return undefined;
  const currentUrl = parseUrl(currentHref);
  return currentUrl ? `${currentUrl.origin}/` : undefined;
};

export const normalizeWorkspaceMenuHomeHref = (
  items: readonly IWorkspaceMenuItemConfig[],
  homeUrl: string,
): IWorkspaceMenuItemConfig[] => items.map((item) => {
  if (!isWorkspaceMenuHomeItem(item)) return item;
  const homeItem = { ...item };
  delete homeItem.audience;
  return { ...homeItem, href: homeUrl };
});

export const resolveWorkspaceMenuSelectedKey = (
  items: readonly IWorkspaceMenuItemConfig[],
  currentHref?: string,
): string | undefined => {
  if (!currentHref) return undefined;

  let selectedKey: string | undefined;
  let selectedScore = -1;

  for (const entry of getNavigationEntries(items)) {
    if (!entry.href) continue;
    const score = getUrlMatchScore(entry.href, currentHref, entry.depth);
    if (score !== undefined && score > selectedScore) {
      selectedKey = entry.key;
      selectedScore = score;
    }
  }

  return selectedKey;
};

export const resolveWorkspaceMenuBreadcrumb = (
  items: readonly IWorkspaceMenuItemConfig[],
  selectedKey?: string,
  context?: IWorkspaceMenuBreadcrumbContext,
): IWorkspaceMenuBreadcrumbEntry[] => {
  const menuEntries = resolveMenuBreadcrumb(items, selectedKey);
  if (!context) return menuEntries;

  const homeEntry: IWorkspaceMenuBreadcrumbEntry = {
    key: TENANT_HOME_KEY,
    label: context.homeLabel,
    href: context.homeUrl,
  };
  const menuEntriesWithoutHome = menuEntries.filter((entry) => (
    entry.key.toLocaleLowerCase() !== 'home'
    && !isSameUrl(entry.href, context.homeUrl, context.currentHref)
  ));

  if (menuEntriesWithoutHome.length === 0) {
    return deduplicateBreadcrumbEntries(
      [homeEntry, ...context.entries],
      context.currentHref,
    );
  }

  const lastMenuHref = [...menuEntriesWithoutHome]
    .reverse()
    .find((entry) => entry.href)?.href;
  const contextualDescendants = lastMenuHref
    && isUrlAtOrBelow(lastMenuHref, context.currentHref, context.currentHref)
    ? context.entries.filter((entry) => (
      !!entry.href
      && isUrlAtOrBelow(lastMenuHref, entry.href, context.currentHref)
    ))
    : [];

  return deduplicateBreadcrumbEntries(
    [homeEntry, ...menuEntriesWithoutHome, ...contextualDescendants],
    context.currentHref,
  );
};
