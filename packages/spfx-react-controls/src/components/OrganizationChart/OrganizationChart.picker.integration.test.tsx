// @vitest-environment happy-dom
// Copyright (c) 2026 João Mendes. Licensed under the MIT License.

import 'fake-indexeddb/auto';
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, expect, it, vi, type Mock } from 'vitest';
import type { IPerson } from '../../models/IPerson';
import { SPFxThemeContext } from '../../spfx/SPFxThemeContext';
import { OrganizationChart } from './OrganizationChart';

vi.mock('@iconify/react/dist/iconify.js', () => ({ Icon: () => null }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

interface IDirectoryRequest {
  path: string;
  top?: number;
  filter?: string;
}

interface IDirectoryPage {
  value: ReturnType<typeof person>[];
  '@odata.nextLink'?: string;
}

const initialId = 'picker-integration-focal';
const users = Array.from({ length: 47 }, (_, index) => person(`employee-${index + 1}`));
const secondLink = 'https://graph.microsoft.com/v1.0/users?$skiptoken=first%2Bpage%3D&$top=20';
const finalLink = 'https://graph.microsoft.com/v1.0/users?$skiptoken=final%2Fpage%3D&$top=20';
const restartLink = 'https://graph.microsoft.com/v1.0/users?$skiptoken=restart%2Bpage%3D&$top=20';
const restartFinalLink = 'https://graph.microsoft.com/v1.0/users?$skiptoken=restart%2Ffinal%3D&$top=20';

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function person(id: string) {
  return {
    id,
    displayName: `Person ${id}`,
    userPrincipalName: `${id}@example.com`,
  };
}

function deferredPage() {
  let resolve!: (page: IDirectoryPage) => void;
  const response = new Promise<IDirectoryPage>((resolvePage) => {
    resolve = resolvePage;
  });
  return { response, resolve };
}

async function expectFocalPerson(onUserSelect: Mock<(person?: IPerson) => void>, id: string): Promise<void> {
  const deadline = Date.now() + 1_000;
  while (onUserSelect.mock.lastCall?.[0]?.id !== id && Date.now() < deadline) {
    await React.act(async () => new Promise<void>((resolve) => setImmediate(resolve)));
  }
  expect(onUserSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id }));
}

async function mountChart(directory: (request: IDirectoryRequest) => Promise<IDirectoryPage>) {
  const client = {
    api(path: string) {
      let top: number | undefined;
      let filter: string | undefined;
      const request = {
        select: () => request,
        expand: () => request,
        count: () => request,
        header: () => request,
        top(value: number) {
          top = value;
          return request;
        },
        filter(value: string) {
          filter = value;
          return request;
        },
        async get() {
          if (path === '/users' || path.startsWith('https://graph.microsoft.com/')) {
            return directory({ path, top, filter });
          }
          if (path.endsWith('/directReports/$count')) return 0;
          if (path.endsWith('/directReports')) return { value: [] };
          if (path.endsWith('/manager')) return {};
          if (path === '/me') return person(initialId);
          if (path.startsWith('/users/')) return person(path.substring('/users/'.length));
          throw new Error(`Unexpected Graph request: ${path}`);
        },
      };
      return request;
    },
  };
  const context = {
    msGraphClientFactory: { getClient: async () => client },
    pageContext: { web: { absoluteUrl: 'https://example.sharepoint.com' } },
  } as unknown as BaseComponentContext;
  const onUserSelect = vi.fn<(person?: IPerson) => void>();
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);

  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>
        <SPFxThemeContext.Provider value={{
          theme: webLightTheme, isDarkTheme: false, isTeamsContext: false,
        }}>
          <OrganizationChart
            context={context}
            initialUserId={initialId}
            onUserSelect={onUserSelect}
            showManagerChain={false}
            showPeers={false}
            renderPersonCard={(selected) => selected.displayName}
          />
        </SPFxThemeContext.Provider>
      </FluentProvider>,
    );
  });
  await expectFocalPerson(onUserSelect, initialId);
  return onUserSelect;
}

function pickerInput(): HTMLInputElement {
  const input = document.querySelector<HTMLInputElement>('input[role="combobox"]');
  if (!input) throw new Error('OrganizationChart picker input was not rendered');
  return input;
}

function listbox(): HTMLElement {
  const listId = pickerInput().getAttribute('aria-controls');
  const list = listId ? document.getElementById(listId) : null;
  if (!list) throw new Error('OrganizationChart picker listbox was not rendered');
  return list;
}

function options(): HTMLElement[] {
  return Array.from(listbox().querySelectorAll<HTMLElement>('[role="option"]'));
}

function availableNames(): string[] {
  return options().flatMap((option) =>
    Array.from(option.querySelectorAll('span'), (span) => span.textContent ?? '')
      .filter((name) => /^Person [\w-]+$/.test(name)),
  );
}

async function openPicker(): Promise<void> {
  await React.act(async () => {
    const input = pickerInput();
    input.focus();
    input.click();
  });
}

async function scrollToEnd(): Promise<void> {
  const list = listbox();
  Object.defineProperties(list, {
    scrollHeight: { value: 600, configurable: true },
    clientHeight: { value: 200, configurable: true },
  });
  await React.act(async () => {
    list.scrollTop = 500;
    list.dispatchEvent(new Event('scroll', { bubbles: true }));
  });
}

async function changeSearch(value: string, didRequest: () => void): Promise<void> {
  await React.act(async () => {
    const input = pickerInput();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(didRequest);
  });
}

it('opens and pages the real picker, selects a later result, and restarts after clearing a search', async () => {
  const pendingPage = deferredPage();
  const staleSearch = deferredPage();
  const directory = vi.fn<(request: IDirectoryRequest) => Promise<IDirectoryPage>>()
    .mockResolvedValueOnce({ value: users.slice(0, 20), '@odata.nextLink': secondLink })
    .mockReturnValueOnce(pendingPage.response)
    .mockResolvedValueOnce({ value: users.slice(40) })
    .mockResolvedValueOnce({ value: users.slice(0, 20), '@odata.nextLink': secondLink })
    .mockReturnValueOnce(staleSearch.response)
    .mockResolvedValueOnce({ value: [person('current-search-result')] })
    .mockResolvedValueOnce({ value: users.slice(0, 20), '@odata.nextLink': restartLink })
    .mockResolvedValueOnce({ value: users.slice(20, 40), '@odata.nextLink': restartFinalLink })
    .mockResolvedValueOnce({ value: users.slice(40) })
    .mockRejectedValue(new Error('Unexpected directory request'));
  const onUserSelect = await mountChart(directory);
  expect(directory).not.toHaveBeenCalled();

  await openPicker();
  expect(availableNames()).toEqual(users.slice(0, 20).map(({ displayName }) => displayName));

  await scrollToEnd();
  await scrollToEnd();
  expect(directory).toHaveBeenCalledTimes(2);
  await React.act(async () => pendingPage.resolve({
    value: users.slice(20, 40),
    '@odata.nextLink': finalLink,
  }));
  expect(availableNames()).toEqual(users.slice(0, 40).map(({ displayName }) => displayName));

  await scrollToEnd();
  await scrollToEnd();
  expect(directory.mock.calls.map(([request]) => request)).toEqual([
    { path: '/users', top: 20 },
    { path: secondLink },
    { path: finalLink },
  ]);
  expect(availableNames()).toEqual(users.map(({ displayName }) => displayName));

  const selected = options().at(-1);
  if (!selected) throw new Error('Last directory option was missing');
  await React.act(async () => selected.click());
  await expectFocalPerson(onUserSelect, 'employee-47');

  await openPicker();
  expect(directory).toHaveBeenCalledTimes(4);
  await changeSearch('Stale', () => expect(directory).toHaveBeenCalledTimes(5));
  await changeSearch('Current', () => expect(directory).toHaveBeenCalledTimes(6));
  expect(availableNames()).toEqual(['Person current-search-result']);

  await changeSearch('', () => expect(directory).toHaveBeenCalledTimes(7));
  await React.act(async () => staleSearch.resolve({ value: [person('stale-search-result')] }));
  expect(availableNames()).toEqual(users.slice(0, 20).map(({ displayName }) => displayName));
  await scrollToEnd();
  await scrollToEnd();

  expect(directory.mock.calls.map(([{ path, top }]) => ({ path, top }))).toEqual([
    { path: '/users', top: 20 },
    { path: secondLink },
    { path: finalLink },
    { path: '/users', top: 20 },
    { path: '/users', top: 20 },
    { path: '/users', top: 20 },
    { path: '/users', top: 20 },
    { path: restartLink },
    { path: restartFinalLink },
  ]);
  expect(directory.mock.calls[4]?.[0].filter).toContain("startswith(displayName,'Stale')");
  expect(directory.mock.calls[5]?.[0].filter).toContain("startswith(displayName,'Current')");
  expect(directory.mock.calls[6]?.[0].filter).toBeUndefined();
  expect(availableNames()).toEqual(users.slice(0, -1).map(({ displayName }) => displayName));
  expect(document.querySelector('[aria-label="Selected items"]')?.textContent)
    .toContain('Person employee-47');
});

it('recovers from a continuation request failure through the picker retry action', async () => {
  const directory = vi.fn<(request: IDirectoryRequest) => Promise<IDirectoryPage>>()
    .mockResolvedValueOnce({ value: users.slice(0, 20), '@odata.nextLink': secondLink })
    .mockRejectedValueOnce(Object.assign(new Error('Directory unavailable'), { status: 503 }))
    .mockResolvedValueOnce({ value: users.slice(0, 20), '@odata.nextLink': restartLink })
    .mockResolvedValueOnce({ value: users.slice(20, 40), '@odata.nextLink': restartFinalLink })
    .mockResolvedValueOnce({ value: users.slice(40) })
    .mockRejectedValue(new Error('Unexpected directory request'));
  await mountChart(directory);
  await openPicker();
  await scrollToEnd();
  expect(listbox().textContent).toContain('Unable to load people');
  const retry = Array.from(listbox().querySelectorAll<HTMLButtonElement>('button'))
    .find((button) => button.textContent?.trim() === 'Retry');
  if (!retry) throw new Error('PeoplePicker retry button was not rendered');

  await React.act(async () => retry.click());
  expect(listbox().textContent).not.toContain('Unable to load people');
  expect(availableNames()).toEqual(users.slice(0, 20).map(({ displayName }) => displayName));
  await scrollToEnd();
  await scrollToEnd();

  expect(directory.mock.calls.map(([request]) => request)).toEqual([
    { path: '/users', top: 20 },
    { path: secondLink },
    { path: '/users', top: 20 },
    { path: restartLink },
    { path: restartFinalLink },
  ]);
  expect(availableNames()).toEqual(users.map(({ displayName }) => displayName));
});
