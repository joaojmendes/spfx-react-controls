// SM2B test determinism: shared, deterministic Iconify test fixture for the
// whole unit/integration test project (registered via vitest `setupFiles`).
//
// Two @iconify/react network paths exist and both must be neutralized:
//
//  1. The `Icon` component's remote-icon loader. It queries
//     https://api.iconify.design (plus the api.simplesvg.com /
//     api.unisvg.com fallback hosts) for every icon name that is not already
//     in its local storage.
//  2. IconPicker's own hooks (useIconifySearch / useIconifyIcons), which call
//     the Iconify REST API (api.iconify.design/search and
//     /collection?prefix=...) directly through the global `fetch` at call
//     time — a component mock cannot intercept those.
//
// This fixture installs a global fetch interceptor that answers every Iconify
// host request from a tiny deterministic icon set registered with
// `addCollection`, records the intercepted calls for tests that assert on
// them, and forwards everything else to the real fetch. Unknown icon names
// resolve to an empty fixture payload, so no external DNS request is ever
// made and no test result depends on live Iconify data. Production code is
// untouched.

import * as IconifyReact from '@iconify/react';
import type { IconifyJSON } from '@iconify/react';

export const ICONIFY_TEST_HOSTS: readonly string[] = [
  'api.iconify.design',
  'api.simplesvg.com',
  'api.unisvg.com',
];

/** One deterministic fixture icon: a 24x24 rounded rectangle. */
const FIXTURE_ICON_BODY = '<rect width="24" height="24" rx="2" fill="currentColor" />';

/** Icon names served from the fixture for every Iconify prefix the library uses. */
const FIXTURE_ICON_NAMES: readonly string[] = [
  'home-20-regular',
  'home-24-regular',
  'globe-24-regular',
  'apps-20-regular',
  'people-24-regular',
  'document-20-regular',
  'settings-24-regular',
  'toolbox-24-regular',
  'board-24-regular',
  'building-cloud-24-regular',
  'cursor-click-20-regular',
  'image-off-24-regular',
  'link',
  'search-20-regular',
];

const FIXTURE_PREFIXES: readonly string[] = [
  'fluent',
  'fluent-color',
  'fluent-mdl2',
  'lucide',
  'material-symbols',
  'logos',
  'mdi',
  'ic',
  'material-symbols-light',
  'line-md',
  'tabler',
  'ph',
  'solar',
  'ri',
  'mingcute',
  'mynaui',
  'iconamoon',
];

type IFixtureIcon = IconifyJSON['icons'][string];

const fixtureIcon = (): IFixtureIcon => ({
  body: FIXTURE_ICON_BODY,
  width: 24,
  height: 24,
});

const fixtureIconSet = (prefix: string): IconifyJSON => ({
  prefix,
  icons: Object.fromEntries(
    FIXTURE_ICON_NAMES.map((name): [string, IFixtureIcon] => [name, fixtureIcon()]),
  ),
});

/** True when the request URL targets one of the Iconify hosts. */
export const isIconifyTestUrl = (url: string): boolean =>
  ICONIFY_TEST_HOSTS.some((host) => url.includes(host));

interface IIconifyFetchRecorder {
  readonly calls: string[];
}

let installedRecorder: IIconifyFetchRecorder | undefined;

const fixtureResponse = (status: number, payload: unknown): Response =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/**
 * Registers the fixture icon collections and installs the fetch interceptor.
 * Safe to call more than once (idempotent). Returns the call recorder so a
 * test can assert that (and how often) the fixture served Iconify requests.
 */
export const installIconifyTestFixture = (): IIconifyFetchRecorder => {
  // Test files may still replace @iconify/react with a minimal `Icon` stub
  // via vi.mock (existing SM1B suites); addCollection is then absent and the
  // fetch interception below alone keeps those tests offline.
  if (typeof IconifyReact.addCollection === 'function') {
    for (const prefix of FIXTURE_PREFIXES) {
      IconifyReact.addCollection(fixtureIconSet(prefix));
    }
  }

  if (installedRecorder) return installedRecorder;

  const recorder: IIconifyFetchRecorder = { calls: [] };
  const realFetch = globalThis.fetch;
  const interceptor = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.href
        : input.url;

    if (!isIconifyTestUrl(url)) {
      return realFetch(input, init);
    }

    recorder.calls.push(url);

    const prefixMatch = /\/([a-z0-9-]+)\.json\?/i.exec(url);
    if (prefixMatch) {
      // Icon component loader: {prefix}.json?icons=name[,name...]
      const prefix = prefixMatch[1];
      const iconsParam = new URL(url, 'https://fixture.local').searchParams.get('icons') ?? '';
      const requested = iconsParam.split(',').filter(Boolean);
      const icons = Object.fromEntries(
        requested
          .filter((name) => FIXTURE_ICON_NAMES.includes(name))
          .map((name) => [name, fixtureIcon()]),
      );
      return fixtureResponse(200, { prefix, icons });
    }

    if (url.includes('/search')) {
      // IconPicker search hook: deterministic empty result set.
      return fixtureResponse(200, { icons: [], total: 0 });
    }

    if (url.includes('/collection')) {
      // IconPicker collection hook: deterministic empty category list.
      return fixtureResponse(200, { prefix: '', total: 0, categories: {}, uncategorized: [] });
    }

    return fixtureResponse(404, { error: 'Not Found' });
  };

  // @iconify/react captures the global fetch when its module is FIRST
  // evaluated. Vitest evaluates setupFiles before each test file's module
  // graph, so by the time the Iconify module loads the interceptor below is
  // already the global fetch it captures.
  globalThis.fetch = interceptor as typeof globalThis.fetch;

  // SM2B-R2 hardening: a static `import * as IconifyReact from
  // '@iconify/react'` above evaluates the package BEFORE setupFiles run, so
  // its module-level fetch capture can hold the real global fetch instead of
  // the interceptor. The installed package exposes `_api.setFetch`, which
  // rebinds the actual Iconify loader (iconLoaded/loadIcons) to a new fetch
  // implementation. Bind it to the interceptor so the REAL icon-loading path
  // is served deterministically regardless of when the package was
  // evaluated. Guarded for test files that vi.mock @iconify/react (no _api).
  const apiSetFetch = (
    IconifyReact as { _api?: { setFetch?: (fetcher: typeof fetch) => void } }
  )._api?.setFetch;
  if (typeof apiSetFetch === 'function') {
    apiSetFetch(interceptor as typeof fetch);
  }

  installedRecorder = recorder;
  return recorder;
};

/** All Iconify requests the fixture intercepted since installation. */
export const getIconifyTestCalls = (): readonly string[] =>
  installedRecorder ? [...installedRecorder.calls] : [];

/** Drops the recorded calls (does not uninstall the interceptor). */
export const resetIconifyTestCalls = (): void => {
  installedRecorder?.calls.splice(0, installedRecorder.calls.length);
};