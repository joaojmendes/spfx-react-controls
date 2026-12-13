// @vitest-environment happy-dom
// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import 'fake-indexeddb/auto';
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPFxThemeContext } from '../../spfx/SPFxThemeContext';
import type { IPerson } from '../../models/IPerson';
import type { IOrganizationChartDataCallbacks } from '../../models/IOrganizationChartDataCallbacks';
import { OrganizationChart } from './OrganizationChart';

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

function mount(props: Parameters<typeof OrganizationChart>[0]): void {
  root = createRoot(document.body);
  React.act(() => {
    root?.render(
      React.createElement(
        SPFxThemeContext.Provider,
        { value: themeContextValue },
        React.createElement(OrganizationChart, props),
      ),
    );
  });
}

const text = (): string => document.body.textContent ?? '';

describe('OrganizationChart — static mode', () => {
  it('renders the focal person, manager chain and direct reports', async () => {
    const people: IPerson[] = [
      person('ceo', { jobTitle: 'CEO' }),
      person('mgr', { jobTitle: 'Manager', managerId: 'ceo' }),
      person('dev', { jobTitle: 'Developer', managerId: 'mgr' }),
    ];

    mount({
      people,
      startUserId: 'mgr',
      showPicker: false,
    });

    await act(() => Promise.resolve());

    expect(text()).toContain('Person mgr');
    expect(text()).toContain('Person ceo');
    expect(text()).toContain('Showing Direct Reports (1)');
    expect(text()).toContain('Person dev');
  });

  it('shows the peers section for a non-top-of-house person', async () => {
    const people: IPerson[] = [
      person('ceo'),
      person('mgr', { managerId: 'ceo' }),
      person('dev1', { managerId: 'mgr' }),
      person('dev2', { managerId: 'mgr' }),
    ];

    mount({
      people,
      startUserId: 'dev1',
      showPicker: false,
    });

    await act(() => Promise.resolve());

    expect(text()).toContain('Person dev1');
    expect(text()).toContain('also works with');
    expect(text()).toContain('Person dev2');
  });

  it('hides the peers section when showPeers is false', async () => {
    const people: IPerson[] = [
      person('ceo'),
      person('mgr', { managerId: 'ceo' }),
      person('dev1', { managerId: 'mgr' }),
      person('dev2', { managerId: 'mgr' }),
    ];

    mount({
      people,
      startUserId: 'dev1',
      showPeers: false,
      showPicker: false,
    });

    await act(() => Promise.resolve());

    expect(text()).not.toContain('also works with');
  });

  it('selects a new focal person when a person card is clicked', async () => {
    const people: IPerson[] = [
      person('ceo'),
      person('mgr', { managerId: 'ceo' }),
      person('dev', { managerId: 'mgr' }),
    ];
    const onUserSelect = vi.fn();

    mount({
      people,
      startUserId: 'mgr',
      showPicker: false,
      onUserSelect,
    });

    await act(() => Promise.resolve());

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

    expect(text()).toContain('Person dev');
    expect(onUserSelect).toHaveBeenCalled();
  });
});

describe('OrganizationChart — custom mode', () => {
  it('renders through the loadData callbacks', async () => {
    const callbacks: IOrganizationChartDataCallbacks = {
      loadPerson: vi.fn(async () => person('u1', { jobTitle: 'Analyst' })),
      loadManager: vi.fn(async () => person('boss')),
      loadManagerChain: vi.fn(async () => [person('ceo')]),
      loadDirectReports: vi.fn(async () => ({
        items: [person('report1')],
        hasMore: false,
      })),
      loadPeers: vi.fn(async () => ({ items: [], hasMore: false })),
    };

    mount({ loadData: callbacks, showPicker: false });

    await act(() => Promise.resolve());

    expect(text()).toContain('Person u1');
    expect(text()).toContain('Person ceo');
    expect(text()).toContain('Showing Direct Reports (1)');
    expect(callbacks.loadPerson).toHaveBeenCalled();
  });
});

describe('OrganizationChart — automatic mode', () => {
  it('does not render the picker without an SPFx context', async () => {
    // No context: the Graph hook reports `contextUnavailable` through the
    // error surface; the picker (automatic-only) must not render.
    mount({ showPicker: true });

    await act(() => Promise.resolve());

    expect(
      document.querySelector('[role="combobox"], [aria-label="Select Users"]'),
    ).toBeNull();
  });
});