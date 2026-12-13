// @vitest-environment happy-dom
// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

// Regression tests for the three confirmed behavior differences between the
// source widget (`m365-widgets` OrganizationChartWidget — the source of
// truth) and this control:
//   A. Person selection — card clicks must NOT select the person in the
//      PeoplePicker; the picker starts empty and is cleared when the focal
//      person changes elsewhere. Explicit picker selections are preserved.
//   B. Peers — the source widget never renders a peers section, so the
//      section must be opt-in (`showPeers`), not the default.
//   C. Direct-report counts — numeric counts beside person names must be
//      restored (static mode derives them from the supplied people
//      relationships; automatic mode keeps the Graph `$count` retrieval),
//      without stale counts after a focal-person change and without
//      duplicate count requests when pages are appended.

import 'fake-indexeddb/auto';
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPFxThemeContext } from '../../spfx/SPFxThemeContext';
import type { IPerson } from '../../models/IPerson';
import type { IPeoplePage } from '../../models/IPeoplePage';
import type { IOrganizationChartStrings } from '../../models/IOrganizationChartStrings';
import { OrganizationChart } from './OrganizationChart';
import { RenderDirectReports } from './RenderDirectReports';

vi.mock('@iconify/react/dist/iconify.js', () => ({ Icon: () => null }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function person(id: string, overrides: Partial<IPerson> = {}): IPerson {
  return {
    id,
    displayName: `Person ${id}`,
    userPrincipalName: `${id}@contoso.com`,
    ...overrides,
  };
}

function act(action: () => void | Promise<void>): Promise<void> {
  return React.act(async () => {
    await action();
  });
}

const themeContextValue = {
  theme: webLightTheme,
  isDarkTheme: false,
  isTeamsContext: false,
};

function mount(element: React.ReactElement): void {
  root = createRoot(document.body);
  React.act(() => {
    root?.render(element);
  });
}

function mountChart(props: Parameters<typeof OrganizationChart>[0]): void {
  mount(
    React.createElement(
      FluentProvider,
      { theme: webLightTheme },
      React.createElement(
        SPFxThemeContext.Provider,
        { value: themeContextValue },
        React.createElement(OrganizationChart, props),
      ),
    ),
  );
}

/** True when a person-card header renders the exact "Name (count)" badge. */
function nameCountPresent(name: string, count: number): boolean {
  const expected = `${name} (${count})`;
  return Array.from(document.querySelectorAll('body *')).some(
    (element) =>
      element.textContent?.replace(/\s+/g, ' ').trim() === expected,
  );
}

/** True when the shared PeoplePicker shows at least one selected tag. */
function pickerHasSelection(): boolean {
  const group = document.querySelector('[aria-label="Selected items"]');
  return Boolean(group && (group.textContent ?? '').trim() !== '');
}

const chartStrings: IOrganizationChartStrings = {
  searchEmployeePlaceholder: 'Search employee',
  searchPeoplePlaceholder: 'Search people',
  selectedUsers: 'Selected users',
  selectUsers: 'Select users',
  searching: 'Searching',
  loadingMore: 'Loading more',
  showingDirectReports: 'Showing Direct Reports',
  alsoWorksWith: 'also works with',
  email: 'Email',
  phone: 'Phone',
  department: 'Department',
  location: 'Location',
  actions: 'Actions',
  startChat: 'Start chat',
  sendEmail: 'Send email',
  makeCall: 'Make call',
  startVideoCall: 'Start video call',
};

// ── A. Person selection ────────────────────────────────────────────────────

describe('OrganizationChart parity — A. person selection', () => {
  const people: IPerson[] = [
    person('ceo'),
    person('mgr', { managerId: 'ceo' }),
    person('dev', { managerId: 'mgr' }),
  ];

  it('renders the picker with no selected user initially', async () => {
    mountChart({
      people,
      startUserId: 'mgr',
      showManagerChain: false,
      showPeers: false,
    });

    await act(() => Promise.resolve());

    // The focal person loaded...
    expect(document.body.textContent).toContain('Person mgr');
    // ...the picker rendered...
    expect(document.querySelector('input[role="combobox"]')).not.toBeNull();
    // ...but it must start with no selected user (source behavior).
    expect(pickerHasSelection()).toBe(false);
  });

  it('changes the focal person on card click without selecting them in the picker', async () => {
    const onUserSelect = vi.fn<(person?: IPerson) => void>();
    mountChart({
      people,
      startUserId: 'mgr',
      showManagerChain: false,
      showPeers: false,
      onUserSelect,
    });

    await act(() => Promise.resolve());

    // Click the direct-report card ("Person dev") — the innermost element
    // whose text is exactly that person (same technique as the existing
    // card-click test).
    const devCard = Array.from(document.querySelectorAll('div')).find(
      (element) =>
        element.textContent?.includes('Person dev') &&
        !element.textContent?.includes('Person mgr') &&
        !element.textContent?.includes('Person ceo'),
    );
    expect(devCard).toBeDefined();

    await act(async () => {
      devCard?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    // The focal person changed...
    expect(onUserSelect).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'dev' }),
    );
    // ...and the picker must NOT have selected that person (source clears
    // the picker when the focal person changes elsewhere).
    expect(pickerHasSelection()).toBe(false);
  });

  it('keeps the picker selection when a user is explicitly chosen through it', async () => {
    const onUserSelect = vi.fn<(person?: IPerson) => void>();
    mountChart({
      people,
      startUserId: 'mgr',
      showManagerChain: false,
      showPeers: false,
      onUserSelect,
    });

    await act(() => Promise.resolve());

    // Open the picker and choose "Person ceo".
    const input = document.querySelector<HTMLInputElement>(
      'input[role="combobox"]',
    );
    expect(input).not.toBeNull();
    await act(async () => {
      input?.focus();
      input?.click();
    });

    const listId = input?.getAttribute('aria-controls');
    const list = listId ? document.getElementById(listId) : null;
    expect(list).not.toBeNull();
    const option = Array.from(
      list?.querySelectorAll<HTMLElement>('[role="option"]') ?? [],
    ).find((element) => element.textContent?.includes('Person ceo'));
    expect(option).toBeDefined();

    await act(async () => {
      option?.click();
    });

    // The focal person changed through the picker...
    expect(onUserSelect).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'ceo' }),
    );
    // ...and the picker keeps the explicit selection (source behavior).
    expect(pickerHasSelection()).toBe(true);
    expect(
      document.querySelector('[aria-label="Selected items"]')?.textContent,
    ).toContain('Person ceo');
  });
});

// ── B. Peers ───────────────────────────────────────────────────────────────

describe('OrganizationChart parity — B. peers section', () => {
  const people: IPerson[] = [
    person('ceo'),
    person('mgr', { managerId: 'ceo' }),
    person('dev1', { managerId: 'mgr' }),
    person('dev2', { managerId: 'mgr' }),
  ];

  it('does not render a peers section by default (source widget has none)', async () => {
    mountChart({
      people,
      startUserId: 'dev1',
      showPicker: false,
    });

    await act(() => Promise.resolve());

    expect(document.body.textContent).toContain('Person dev1');
    expect(document.body.textContent).not.toContain('also works with');
  });

  it('renders the peers section when showPeers is true', async () => {
    mountChart({
      people,
      startUserId: 'dev1',
      showPicker: false,
      showPeers: true,
    });

    await act(() => Promise.resolve());

    expect(document.body.textContent).toContain('also works with');
    expect(document.body.textContent).toContain('Person dev2');
  });
});

// ── C. Direct-report counts ────────────────────────────────────────────────

describe('OrganizationChart parity — C. direct-report counts', () => {
  it('derives counts from people relationships in static mode', async () => {
    const staticPeople: IPerson[] = [
      person('ceo'),
      person('mgr', { managerId: 'ceo' }),
      person('dev1', { managerId: 'mgr' }),
      person('dev2', { managerId: 'mgr' }),
      person('dev1a', { managerId: 'dev1' }),
    ];

    mountChart({
      people: staticPeople,
      startUserId: 'mgr',
      showPicker: false,
      showPeers: false,
    });

    await act(() => Promise.resolve());

    // Focal person (mgr) has two direct reports...
    expect(nameCountPresent('Person mgr', 2)).toBe(true);
    // ...manager chain (ceo) has one direct report...
    expect(nameCountPresent('Person ceo', 1)).toBe(true);
    // ...direct-report card (dev1) has one direct report...
    expect(nameCountPresent('Person dev1', 1)).toBe(true);
    // ...and a person without reports renders no count badge.
    expect(document.body.textContent).toContain('Person dev2');
    expect(nameCountPresent('Person dev2', 0)).toBe(false);
  });

  it('fetches fresh counts after the focal person changes (no stale counts)', async () => {
    // `r1` is a direct report in both branches; its count changes between
    // "eras" to prove the second branch re-requests it instead of reusing
    // a stale cached count.
    let era = 0;
    const loadMoreDirectReports = vi.fn(
      async (userId?: string): Promise<IPeoplePage<IPerson>> =>
        userId === 'branch-a'
          ? { items: [person('r1')], hasMore: false }
          : { items: [person('r1'), person('r2')], hasMore: false },
    );
    const getTotalDirectReports = vi.fn(
      async (userId?: string): Promise<number> => {
        if (userId === 'r1') return era === 0 ? 3 : 9;
        return 1;
      },
    );

    const render = (userId: string): void => {
      React.act(() => {
        root?.render(
          React.createElement(
            SPFxThemeContext.Provider,
            { value: themeContextValue },
            React.createElement(RenderDirectReports, {
              userId,
              pageSize: 20,
              loadMoreDirectReports,
              getTotalDirectReports,
              strings: chartStrings,
            }),
          ),
        );
      });
    };

    root = createRoot(document.body);
    render('branch-a');
    await act(() => Promise.resolve());
    expect(nameCountPresent('Person r1', 3)).toBe(true);

    era = 1;
    render('branch-b');
    await act(() => Promise.resolve());

    // The new branch shows the fresh count for the shared person...
    expect(nameCountPresent('Person r1', 9)).toBe(true);
    // ...and the other report of the new branch.
    expect(nameCountPresent('Person r2', 1)).toBe(true);
    // No stale badge from the previous branch.
    expect(nameCountPresent('Person r1', 3)).toBe(false);
  });

  it('does not re-request counts for already-counted reports when a page is appended', async () => {
    const loadMoreDirectReports = vi.fn(
      async (
        _userId?: string,
        pageToken?: string,
      ): Promise<IPeoplePage<IPerson>> =>
        pageToken
          ? { items: [person('r2')], hasMore: false }
          : { items: [person('r1')], hasMore: true, nextPageToken: 't2' },
    );
    const getTotalDirectReports = vi.fn(
      async (userId?: string): Promise<number> => (userId === 'r1' ? 1 : 2),
    );

    root = createRoot(document.body);
    React.act(() => {
      root?.render(
        React.createElement(
          SPFxThemeContext.Provider,
          { value: themeContextValue },
          React.createElement(RenderDirectReports, {
            userId: 'focal',
            pageSize: 20,
            loadMoreDirectReports,
            getTotalDirectReports,
            strings: chartStrings,
          }),
        ),
      );
    });
    await act(() => Promise.resolve());

    // First page loaded; r1 counted exactly once.
    expect(nameCountPresent('Person r1', 1)).toBe(true);
    expect(getTotalDirectReports.mock.calls.map(([id]) => id)).toEqual(['r1']);

    // Append the second page through the real scroll handler (90% threshold,
    // 200ms debounce) using fake timers.
    const caption = Array.from(document.querySelectorAll('span')).find(
      (element) =>
        element.textContent?.startsWith('Showing Direct Reports') === true,
    );
    const container = caption?.nextElementSibling as HTMLElement | undefined;
    expect(container).toBeDefined();
    Object.defineProperties(container as HTMLElement, {
      scrollHeight: { value: 600, configurable: true },
      clientHeight: { value: 200, configurable: true },
      scrollTop: { value: 500, configurable: true, writable: true },
    });

    vi.useFakeTimers();
    try {
      await React.act(async () => {
        (container as HTMLElement).dispatchEvent(
          new Event('scroll', { bubbles: true }),
        );
        await vi.advanceTimersByTimeAsync(500);
      });
    } finally {
      vi.useRealTimers();
    }

    // Second page appended; only r2 is counted — r1 must not be re-requested.
    expect(nameCountPresent('Person r2', 2)).toBe(true);
    expect(getTotalDirectReports.mock.calls.map(([id]) => id)).toEqual([
      'r1',
      'r2',
    ]);
  });

  it('preserves automatic-mode count retrieval (focal and per-report $count)', async () => {
    const focalId = 'focal-c4';
    const client = {
      api(path: string) {
        const request = {
          select: () => request,
          expand: () => request,
          count: () => request,
          header: () => request,
          top: () => request,
          filter: () => request,
          async get() {
            if (path.endsWith('/directReports/$count')) {
              return path.startsWith(`/users/${focalId}`) ? 5 : 3;
            }
            if (path.endsWith('/directReports')) {
              return path.startsWith(`/users/${focalId}`)
                ? { value: [person('r1-c4')] }
                : { value: [] };
            }
            if (path.endsWith('/manager')) return {};
            if (path.startsWith('/users/')) {
              return person(path.substring('/users/'.length));
            }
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

    mountChart({
      context,
      initialUserId: focalId,
      showManagerChain: false,
      showPeers: false,
    });

    // Settle the asynchronous Graph chain inside act.
    const deadline = Date.now() + 2_000;
    while (!nameCountPresent('Person focal-c4', 5) && Date.now() < deadline) {
      await React.act(
        async () =>
          new Promise<void>((resolve) => {
            setImmediate(resolve);
          }),
      );
    }
    expect(nameCountPresent('Person focal-c4', 5)).toBe(true);

    const reportDeadline = Date.now() + 2_000;
    while (
      !nameCountPresent('Person r1-c4', 3) &&
      Date.now() < reportDeadline
    ) {
      await React.act(
        async () =>
          new Promise<void>((resolve) => {
            setImmediate(resolve);
          }),
      );
    }
    expect(nameCountPresent('Person r1-c4', 3)).toBe(true);
  });
});
