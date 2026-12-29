// Copy-first port of the source useWorkspaceMenuBreadcrumbContext.ts
// (sharepoint-mega-menu@95de470e
// src/components/SharePointMegaMenu/useWorkspaceMenuBreadcrumbContext.ts).
// Adaptations (no semantic change): `spfxContext` typed as
// BaseComponentContext (the source only used pageContext/spHttpClient members
// that BaseComponentContext structurally provides); imports retargeted to this
// library's SiteMegaMenu model layout.
import * as React from 'react';
import { SPHttpClient } from '@microsoft/sp-http';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IWorkspaceMenuBreadcrumbContext } from '../models/IWorkspaceMenuBreadcrumbContext';
import type { IWorkspaceMenuBreadcrumbEntry } from '../models/IWorkspaceMenuBreadcrumbEntry';
import { resolveTenantRootUrl } from '../utils/workspaceMenuBreadcrumb';

interface ISharePointListItemTitleResponse {
  FileLeafRef?: string;
  Title?: string;
}

const pageTitleCache = new Map<string, string>();

const normalizeLocationUrl = (value: string): string => {
  const url = new URL(value);
  url.search = '';
  url.hash = '';
  return url.toString();
};

const areSameLocations = (left: string, right: string): boolean => {
  const leftUrl = new URL(left, right);
  const rightUrl = new URL(right, left);
  return leftUrl.origin.toLocaleLowerCase() === rightUrl.origin.toLocaleLowerCase()
    && leftUrl.pathname.replace(/\/+$/, '').toLocaleLowerCase()
      === rightUrl.pathname.replace(/\/+$/, '').toLocaleLowerCase();
};

const getUrlLeafTitle = (currentHref: string): string => {
  const pathname = new URL(currentHref).pathname;
  const leaf = pathname.split('/').filter(Boolean).pop() ?? '';
  try {
    return decodeURIComponent(leaf)
      .replace(/\.aspx$/i, '')
      .replace(/[-_]+/g, ' ')
      .trim();
  } catch {
    return leaf.replace(/\.aspx$/i, '').replace(/[-_]+/g, ' ').trim();
  }
};

const isSitePagesLibrary = (serverRelativeUrl?: string): boolean => {
  const libraryName = serverRelativeUrl?.split('/').filter(Boolean).pop()?.toLocaleLowerCase();
  return libraryName === 'sitepages' || libraryName === 'pages';
};

export const useWorkspaceMenuBreadcrumbContext = (
  spfxContext: BaseComponentContext | undefined,
  currentHref: string,
  homeLabel: string,
): IWorkspaceMenuBreadcrumbContext => {
  const pageContext = spfxContext?.pageContext;
  const webUrl = pageContext?.web.absoluteUrl;
  const listId = pageContext?.list?.id.toString();
  const listItemId = pageContext?.listItem?.id;
  const pageTitleCacheKey = webUrl && listId && listItemId
    ? `${webUrl}|${listId}|${listItemId}`
    : undefined;
  const fallbackItemTitle = React.useMemo(() => getUrlLeafTitle(currentHref), [currentHref]);
  const [itemTitle, setItemTitle] = React.useState<string | undefined>(() => (
    pageTitleCacheKey ? pageTitleCache.get(pageTitleCacheKey) ?? fallbackItemTitle : undefined
  ));

  React.useEffect(() => {
    let cancelled = false;
    if (!spfxContext || !webUrl || !listId || !listItemId || !pageTitleCacheKey) {
      setItemTitle(undefined);
      return () => { cancelled = true; };
    }

    const cachedTitle = pageTitleCache.get(pageTitleCacheKey);
    setItemTitle(cachedTitle ?? fallbackItemTitle);
    if (cachedTitle) return () => { cancelled = true; };

    const endpoint = `${webUrl}/_api/web/lists(guid'${listId}')/items(${listItemId})?$select=Title,FileLeafRef`;
    spfxContext.spHttpClient
      .get(endpoint, SPHttpClient.configurations.v1, {
        headers: { Accept: 'application/json;odata=nometadata' },
      })
      .then(async (response): Promise<ISharePointListItemTitleResponse | undefined> => (
        response.ok ? response.json() as Promise<ISharePointListItemTitleResponse> : undefined
      ))
      .then((item) => {
        if (cancelled) return;
        const resolvedTitle = item?.Title?.trim() || item?.FileLeafRef?.replace(/\.aspx$/i, '').trim();
        if (!resolvedTitle) return;
        pageTitleCache.set(pageTitleCacheKey, resolvedTitle);
        setItemTitle(resolvedTitle);
      })
      .catch(() => undefined);

    return () => { cancelled = true; };
  }, [fallbackItemTitle, listId, listItemId, pageTitleCacheKey, spfxContext, webUrl]);

  return React.useMemo(() => {
    const homeUrl = resolveTenantRootUrl(currentHref) ?? currentHref;
    const entries: IWorkspaceMenuBreadcrumbEntry[] = [];
    if (!pageContext) return { homeUrl, homeLabel, currentHref, entries };

    const currentLocationUrl = normalizeLocationUrl(currentHref);
    const currentWebUrl = pageContext.web.absoluteUrl;
    if (!areSameLocations(currentWebUrl, homeUrl)) {
      entries.push({
        key: `web-${pageContext.web.id.toString()}`,
        label: pageContext.web.title || getUrlLeafTitle(currentWebUrl),
        href: currentWebUrl,
      });
    }

    const list = pageContext.list;
    const isPage = !!pageContext.listItem && isSitePagesLibrary(list?.serverRelativeUrl);
    if (list && !isPage) {
      entries.push({
        key: `list-${list.id.toString()}`,
        label: list.title,
        href: new URL(list.serverRelativeUrl, homeUrl).toString(),
      });
    }

    if (pageContext.listItem && itemTitle && !areSameLocations(currentLocationUrl, currentWebUrl)) {
      entries.push({
        key: `item-${pageContext.listItem.id}`,
        label: itemTitle,
        href: currentLocationUrl,
      });
    }

    return { homeUrl, homeLabel, currentHref, entries };
  }, [currentHref, homeLabel, itemTitle, pageContext]);
};