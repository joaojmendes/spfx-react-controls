// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteMegaMenuUserAccount } from './SiteMegaMenuUserAccount';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const LAYOUTS_URL = 'https://contoso.sharepoint.com/sites/project/_layouts/15';

let root: Root;
let container: HTMLElement;

const createContext = (
  getOrganization: () => Promise<unknown>,
  pageContext: object = {},
  onGetClient: () => void = () => undefined,
): BaseComponentContext => {
  const request = { select: () => request, get: getOrganization };
  return {
    pageContext: {
      web: { absoluteUrl: 'https://contoso.sharepoint.com/sites/project' },
      user: {
        displayName: 'Adele Vance',
        email: 'adele@contoso.com',
        loginName: 'adele@contoso.com',
      },
      aadInfo: { userId: 'user-id', tenantId: 'tenant-id' },
      ...pageContext,
    },
    msGraphClientFactory: {
      getClient: async () => {
        onGetClient();
        return { api: () => request };
      },
    },
  } as unknown as BaseComponentContext;
};

const render = async (context: BaseComponentContext): Promise<void> => {
  await React.act(async () => root.render(<SiteMegaMenuUserAccount context={context} />));
};

const openPopup = async (): Promise<void> => {
  await React.act(async () => container.querySelector('button')!.click());
};

const findLink = (text: string): HTMLAnchorElement | undefined =>
  Array.from(document.body.querySelectorAll('a')).find((link) => link.textContent === text);

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await React.act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe('SiteMegaMenuUserAccount', () => {
  it('shows only the avatar, without a presence badge or Graph client, until it is opened', async () => {
    const onGetClient = vi.fn();
    await render(createContext(async () => ({}), {}, onGetClient));

    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Account: Adele Vance');
    expect(container.textContent).not.toContain('Adele Vance');
    expect(container.querySelector('.fui-PresenceBadge')).toBeNull();
    expect(container.querySelector('img')!.getAttribute('src')).toBe(
      `${LAYOUTS_URL}/userphoto.aspx?size=L&accountname=adele%40contoso.com`,
    );
    expect(onGetClient).not.toHaveBeenCalled();
  });

  it('opens a popup with the organization, the user and the account links', async () => {
    const getOrganization = vi.fn(async () => ({ value: [{ displayName: 'Contoso' }] }));
    await render(createContext(getOrganization));
    await openPopup();

    const popup = document.body.querySelector('[role="dialog"]')!;
    for (const text of ['Contoso', 'Adele Vance', 'adele@contoso.com']) {
      expect(popup.textContent).toContain(text);
    }
    expect(findLink('Sign out')!.getAttribute('href')).toBe(`${LAYOUTS_URL}/SignOut.aspx`);
    expect(findLink('Sign in with a different account')!.getAttribute('href')).toBe(
      `${LAYOUTS_URL}/closeConnection.aspx?loginasanotheruser=true`,
    );
    expect(findLink('View account')!.getAttribute('href')).toBe('https://myaccount.microsoft.com/');
    expect(findLink('My Microsoft 365 profile')!.getAttribute('href')).toBe(
      'https://m365.cloud.microsoft/search/overview?pp=user-id%40tenant-id%7Cadele%40contoso.com',
    );

    await openPopup();
    await openPopup();
    expect(getOrganization).toHaveBeenCalledTimes(1);
  });

  it('keeps the popup usable without the organization name or an Entra identity', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await render(
      createContext(async () => Promise.reject(new Error('403')), { aadInfo: undefined }),
    );
    await openPopup();

    expect(findLink('Sign out')).toBeDefined();
    expect(findLink('My Microsoft 365 profile')).toBeUndefined();
  });

  it('renders nothing for an anonymous guest', async () => {
    await render(
      createContext(async () => ({}), {
        user: { displayName: '', email: '', loginName: 'anonymous', isAnonymousGuestUser: true },
      }),
    );

    expect(container.querySelector('button')).toBeNull();
  });
});
