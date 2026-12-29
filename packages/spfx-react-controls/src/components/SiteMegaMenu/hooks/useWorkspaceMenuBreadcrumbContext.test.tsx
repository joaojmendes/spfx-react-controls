// @vitest-environment happy-dom

// Deterministic tests for the SM2B copy-first port of the source
// useWorkspaceMenuBreadcrumbContext (sharepoint-mega-menu@95de470e). The
// source repository shipped no tests for this hook, so this suite is new: it
// pins the tenant-home/web/list/item entry composition, the list-item title
// probe, its module-level cache and the URL-derived fallback, using the SM2A
// bounded settleGate pattern (no arbitrary delays, no increased timeouts).

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWorkspaceMenuBreadcrumbContext } from './useWorkspaceMenuBreadcrumbContext';
import type { IWorkspaceMenuBreadcrumbContext } from '../models/IWorkspaceMenuBreadcrumbContext';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const TENANT_ROOT = 'https://contoso.sharepoint.com/';
const WEB_URL = 'https://contoso.sharepoint.com/sites/project';
const HOME_LABEL = 'Home';

interface IStubResponse {
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}

interface IPageContextStub {
  web: { id: number; absoluteUrl: string; title: string; logoUrl?: string };
  list?: { id: number; title: string; serverRelativeUrl: string };
  listItem?: { id: number };
}

const createStubContext = (
  pageContextStub: IPageContextStub,
  options: { titleResponse?: unknown; titleBehavior?: 'ok' | 'not-found' | 'throw' } = {},
): { context: BaseComponentContext; get: ReturnType<typeof vi.fn>; getUrls: string[] } => {
  const getUrls: string[] = [];
  const titleBehavior = options.titleBehavior ?? 'ok';

  const get = vi.fn(async (): Promise<IStubResponse> => {
    getUrls.push('called');
    if (titleBehavior === 'throw') throw new Error('network unavailable');
    if (titleBehavior === 'not-found') {
      return { ok: false, status: 404, json: async () => ({ error: 'not found' }) };
    }
    return {
      ok: true,
      status: 200,
      json: async () => options.titleResponse ?? { Title: 'Quarterly plan', FileLeafRef: '7_.aspx' },
    };
  });

  const context = {
    pageContext: pageContextStub,
    spHttpClient: { get },
  } as unknown as BaseComponentContext;

  return { context, get, getUrls };
};

interface IHarnessProps {
  context: BaseComponentContext | undefined;
  currentHref: string;
}

let latestContext: IWorkspaceMenuBreadcrumbContext | undefined;

const Harness: React.FC<IHarnessProps> = ({ context, currentHref }) => {
  latestContext = useWorkspaceMenuBreadcrumbContext(context, currentHref, HOME_LABEL);
  return null;
};

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderHarness = (props: IHarnessProps): void => {
  root = createRoot(container!);
  React.act(() => {
    root!.render(<Harness {...props} />);
  });
};

const settleGate = async (settled: () => boolean): Promise<void> => {
  for (let index = 0; index < 40 && !settled(); index += 1) {
    await React.act(async () => {
      await Promise.resolve();
    });
  }
};

const unmount = (): void => {
  if (root) React.act(() => root!.unmount());
  root = undefined;
  latestContext = undefined;
};

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});

afterEach(() => {
  unmount();
  container?.remove();
  container = undefined;
  vi.restoreAllMocks();
});

describe('useWorkspaceMenuBreadcrumbContext', () => {
  it('returns only the tenant home context on the tenant root page', () => {
    const { context, get } = createStubContext({
      // The source adds the web entry only when the current web differs from
      // the tenant home; here the pageContext web IS the tenant root.
      web: { id: 1, absoluteUrl: TENANT_ROOT, title: 'Contoso' },
    });

    renderHarness({ context, currentHref: TENANT_ROOT });

    expect(latestContext?.homeUrl).toBe(TENANT_ROOT);
    expect(latestContext?.homeLabel).toBe(HOME_LABEL);
    expect(latestContext?.entries).toEqual([]);
    expect(get).not.toHaveBeenCalled();
  });

  it('adds web, list and item entries with the resolved title for a deep list page', async () => {
    // Unique list ids keep the module-level title cache isolated per test.
    const listId = 900001;
    const listItemId = 900002;
    const { context, get, getUrls } = createStubContext({
      web: { id: 11, absoluteUrl: WEB_URL, title: 'Project' },
      list: { id: listId, title: 'Tasks', serverRelativeUrl: '/sites/project/Lists/Tasks' },
      listItem: { id: listItemId },
    }, { titleResponse: { Title: 'Quarterly plan', FileLeafRef: '7_.aspx' } });

    const currentHref = `${WEB_URL}/Lists/Tasks/7_.aspx`;
    renderHarness({ context, currentHref });
    // The item entry appears immediately with the URL-derived fallback
    // ('7'); settle only once the async title probe has replaced it.
    await settleGate(() => latestContext?.entries.some(
      (entry) => entry.key === `item-${listItemId}` && entry.label === 'Quarterly plan',
    ) === true);

    expect(get).toHaveBeenCalledTimes(1);
    expect(getUrls).toHaveLength(1);
    expect(latestContext?.homeUrl).toBe(TENANT_ROOT);
    expect(latestContext?.entries.map(({ key }) => key)).toEqual([
      'web-11',
      `list-${listId}`,
      `item-${listItemId}`,
    ]);
    const itemEntry = latestContext?.entries.find((entry) => entry.key === `item-${listItemId}`);
    expect(itemEntry?.label).toBe('Quarterly plan');
    expect(itemEntry?.href).toBe(currentHref);
  });

  it('serves the cached title without a second request on remount', async () => {
    const listId = 900003;
    const listItemId = 900004;
    const pageContextStub: IPageContextStub = {
      web: { id: 11, absoluteUrl: WEB_URL, title: 'Project' },
      list: { id: listId, title: 'Tasks', serverRelativeUrl: '/sites/project/Lists/Tasks' },
      listItem: { id: listItemId },
    };
    const first = createStubContext(pageContextStub, {
      titleResponse: { Title: 'Cached title', FileLeafRef: '7_.aspx' },
    });

    const currentHref = `${WEB_URL}/Lists/Tasks/7_.aspx`;
    renderHarness({ context: first.context, currentHref });
    await settleGate(() => latestContext?.entries.some(
      (entry) => entry.label === 'Cached title',
    ) === true);
    expect(first.get).toHaveBeenCalledTimes(1);

    unmount();

    const second = createStubContext(pageContextStub, { titleBehavior: 'throw' });
    renderHarness({ context: second.context, currentHref });
    // The cache hit resolves synchronously from state initialization; the
    // throw-behavior stub proves no second request is attempted.
    await settleGate(() => false);

    expect(second.get).not.toHaveBeenCalled();
    const itemEntry = latestContext?.entries.find((entry) => entry.key === `item-${listItemId}`);
    expect(itemEntry?.label).toBe('Cached title');
  });

  it('renders the item entry without the list entry for a Site Pages library', async () => {
    const listId = 900005;
    const listItemId = 900006;
    const { context } = createStubContext({
      web: { id: 11, absoluteUrl: WEB_URL, title: 'Project' },
      list: { id: listId, title: 'Site Pages', serverRelativeUrl: '/sites/project/SitePages' },
      listItem: { id: listItemId },
    }, { titleResponse: { Title: 'About us', FileLeafRef: 'about.aspx' } });

    renderHarness({ context, currentHref: `${WEB_URL}/SitePages/about.aspx` });
    await settleGate(() => latestContext?.entries.some((entry) => entry.key === `item-${listItemId}`) === true);

    expect(latestContext?.entries.map(({ key }) => key)).toEqual([
      'web-11',
      `item-${listItemId}`,
    ]);
  });

  it('keeps the URL-derived fallback title when the title probe fails', async () => {
    const listId = 900007;
    const listItemId = 900008;
    const { context } = createStubContext({
      web: { id: 11, absoluteUrl: WEB_URL, title: 'Project' },
      list: { id: listId, title: 'Tasks', serverRelativeUrl: '/sites/project/Lists/Tasks' },
      listItem: { id: listItemId },
    }, { titleBehavior: 'throw' });

    renderHarness({ context, currentHref: `${WEB_URL}/Lists/Tasks/quarterly-plan.aspx` });
    await settleGate(() => false);

    const itemEntry = latestContext?.entries.find((entry) => entry.key === `item-${listItemId}`);
    expect(itemEntry?.label).toBe('quarterly plan');
  });
});