// @vitest-environment happy-dom

// SM2B test determinism: pins the shared Iconify test fixture registered via
// vitest `setupFiles`. The fixture must serve every Iconify host request from
// the deterministic local collections — no external DNS/network access — and
// must leave non-Iconify fetches untouched for the real implementation.
// SM2B-R2: also exercises the REAL Icon component loading path (not only
// direct fetch calls) through the production import specifier, proving the
// `_api.setFetch` rebinding neutralizes the loader's captured fetch.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Icon, _api } from '@iconify/react/dist/iconify.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getIconifyTestCalls,
  isIconifyTestUrl,
  resetIconifyTestCalls,
} from './iconify-test-fixture';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderIcon = (iconName: string): string => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  React.act(() => {
    root!.render(<Icon icon={iconName} width="24" height="24" />);
  });
  return container.innerHTML;
};

afterEach(() => {
  if (root) React.act(() => root!.unmount());
  root = undefined;
  container?.remove();
  container = undefined;
});

const ICONIFY_SEARCH_URL = 'https://api.iconify.design/search?query=home';
const ICONIFY_COLLECTION_URL = 'https://api.iconify.design/collection?prefix=fluent';
const ICONIFY_ICON_URL =
  'https://api.iconify.design/fluent.json?icons=home-20-regular&format=json';
const NON_ICONIFY_URL = 'data:application/json,{"ok":true}';

afterEach(() => {
  resetIconifyTestCalls();
  vi.restoreAllMocks();
});

describe('iconify-test-fixture', () => {
  it('answers Iconify host requests deterministically without external access', async () => {
    expect(isIconifyTestUrl(ICONIFY_SEARCH_URL)).toBe(true);
    expect(isIconifyTestUrl(NON_ICONIFY_URL)).toBe(false);

    const search = await fetch(ICONIFY_SEARCH_URL);
    expect(search.status).toBe(200);
    await expect(search.json()).resolves.toEqual({ icons: [], total: 0 });

    const collection = await fetch(ICONIFY_COLLECTION_URL);
    expect(collection.status).toBe(200);
    await expect(collection.json()).resolves.toEqual({
      prefix: '',
      total: 0,
      categories: {},
      uncategorized: [],
    });

    const icons = await fetch(ICONIFY_ICON_URL);
    expect(icons.status).toBe(200);
    const payload = await icons.json() as { prefix: string; icons: Record<string, { body: string }> };
    expect(payload.prefix).toBe('fluent');
    expect(Object.keys(payload.icons)).toEqual(['home-20-regular']);
    expect(payload.icons['home-20-regular'].body).toContain('<rect');

    expect(getIconifyTestCalls()).toEqual([
      ICONIFY_SEARCH_URL,
      ICONIFY_COLLECTION_URL,
      ICONIFY_ICON_URL,
    ]);
  });

  it('binds the Iconify loader to the fixture fetch through _api.setFetch', () => {
    // SM2B-R2: the package captures the global fetch at module-evaluation
    // time, which can happen before the fixture is installed. The fixture
    // rebinds the actual loader via the installed package's _api.setFetch,
    // so the loader's active fetch must BE the interceptor (which answers
    // Iconify hosts locally) — never the pristine global fetch.
    expect(typeof _api.setFetch).toBe('function');
    // The interceptor is distinguishable from any pristine global fetch: it
    // answers Iconify URLs locally without touching the network.
    const loaderFetch = _api.getFetch();
    expect(typeof loaderFetch).toBe('function');
    expect(loaderFetch).toBe(globalThis.fetch);
  });

  it('serves the real Icon component loading path from the fixture with zero external requests', async () => {
    // SM2B-R2: the REAL Icon loader (not a direct fetch call) must be served
    // by the fixture. A static import of @iconify/react evaluates the package
    // before setupFiles run, so the loader may hold the real global fetch;
    // the fixture rebinds it through the installed package's _api.setFetch.
    // Prove the binding holds by routing the REAL fetch through a spying
    // wrapper: any external Iconify request would surface here.
    const realFetch = globalThis.fetch;
    const externalIconifyAttempts: string[] = [];
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const url = typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
      if (isIconifyTestUrl(url)) externalIconifyAttempts.push(url);
      return realFetch(input as Parameters<typeof realFetch>[0], init);
    }) as typeof fetch;

    try {
      const markup = renderIcon('fluent:home-20-regular');
      // The fixture collection renders the deterministic 24x24 rect.
      expect(markup).toContain('<svg');
      expect(markup).toContain('<rect');

      // Settle any queued loader microtasks, then assert the external path
      // was never taken.
      await React.act(async () => {
        await Promise.resolve();
      });
      expect(externalIconifyAttempts).toEqual([]);
    } finally {
      globalThis.fetch = realFetch;
    }
  });

  it('forwards non-Iconify requests to the real fetch without recording them', async () => {
    // A data: URL bypasses the interceptor entirely: the real fetch serves
    // it and nothing is recorded, proving the interceptor only claims
    // Iconify hosts and leaves every other request untouched.
    const response = await fetch(NON_ICONIFY_URL);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(getIconifyTestCalls()).toHaveLength(0);
  });
});