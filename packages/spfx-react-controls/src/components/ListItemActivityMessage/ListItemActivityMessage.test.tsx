// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { ListItemActivityMessage } from './ListItemActivityMessage';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const SITE_ID = 'contoso.sharepoint.com,11111111-1111-1111-1111-111111111111,22222222-2222-2222-2222-222222222222';
const LIST_ID = '33333333-3333-3333-3333-333333333333';
const ITEM_ID = '1';
const CURRENT_USER = 'me@contoso.com';

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

interface IFakeContextOptions {
  activities?: unknown[];
  activitiesStatus?: number;
  intervalActivities?: unknown[];
}

function createContext(options: IFakeContextOptions = {}) {
  const { activities = [], activitiesStatus = 200, intervalActivities = [] } = options;
  const calls: string[] = [];

  const respond = (path: string) => {
    if (path.includes('/activities')) {
      if (activitiesStatus !== 200) {
        const error = Object.assign(new Error('itemNotFound'), { statusCode: activitiesStatus });
        return Promise.reject(error);
      }
      return Promise.resolve({ value: activities });
    }
    return Promise.resolve({ value: intervalActivities });
  };

  const client = {
    api: vi.fn((path: string) => {
      calls.push(path);
      return { get: () => respond(path) };
    }),
  };

  const context = {
    msGraphClientFactory: {
      getClient: vi.fn(() => Promise.resolve(client)),
    },
  } as unknown as BaseComponentContext;

  return { context, calls };
}

const activity = (overrides: Record<string, unknown> = {}) => ({
  id: 'a1',
  action: { edit: {} },
  actor: { user: { email: CURRENT_USER, displayName: 'Me Myself' } },
  times: { recordedDateTime: '2024-05-01T10:00:00Z' },
  ...overrides,
});

async function render(element: React.ReactElement): Promise<HTMLElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return container;
}

describe('ListItemActivityMessage', () => {
  it('renders the activity feed from the /activities endpoint', async () => {
    const { context, calls } = createContext({ activities: [activity()] });

    const container = await render(
      <ListItemActivityMessage
        siteId={SITE_ID}
        listId={LIST_ID}
        itemId={ITEM_ID}
        currentUserEmail={CURRENT_USER}
        context={context}
      />,
    );

    expect(calls[0]).toBe(`/sites/${SITE_ID}/lists/${LIST_ID}/items/${ITEM_ID}/activities`);
    expect(container.textContent).toContain('You');
    expect(container.textContent).toContain('edited this');
  });

  it('falls back to getActivitiesByInterval when /activities returns 404', async () => {
    const { context, calls } = createContext({
      activitiesStatus: 404,
      intervalActivities: [activity({ id: 'a2', action: { create: {} } })],
    });

    const container = await render(
      <ListItemActivityMessage
        siteId={SITE_ID}
        listId={LIST_ID}
        itemId={ITEM_ID}
        currentUserEmail={CURRENT_USER}
        context={context}
      />,
    );

    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain('getActivitiesByInterval');
    expect(container.textContent).toContain('created this');
  });

  it('sorts activities newest first', async () => {
    const { context } = createContext({
      activities: [
        activity({ id: 'old', action: { create: {} }, times: { recordedDateTime: '2024-01-01T00:00:00Z' } }),
        activity({ id: 'new', action: { edit: {} }, times: { recordedDateTime: '2024-06-01T00:00:00Z' } }),
      ],
    });

    const container = await render(
      <ListItemActivityMessage
        siteId={SITE_ID}
        listId={LIST_ID}
        itemId={ITEM_ID}
        currentUserEmail={CURRENT_USER}
        context={context}
      />,
    );

    const text = container.textContent ?? '';
    expect(text.indexOf('edited this')).toBeLessThan(text.indexOf('created this'));
  });

  it('shows the actor display name for other users', async () => {
    const { context } = createContext({
      activities: [
        activity({ actor: { user: { email: 'other@contoso.com', displayName: 'Other User' } } }),
      ],
    });

    const container = await render(
      <ListItemActivityMessage
        siteId={SITE_ID}
        listId={LIST_ID}
        itemId={ITEM_ID}
        currentUserEmail={CURRENT_USER}
        context={context}
      />,
    );

    expect(container.textContent).toContain('Other User');
    expect(container.textContent).not.toContain('You');
  });

  it('renders an empty state when there are no activities', async () => {
    const { context } = createContext({ activities: [] });

    const container = await render(
      <ListItemActivityMessage
        siteId={SITE_ID}
        listId={LIST_ID}
        itemId={ITEM_ID}
        currentUserEmail={CURRENT_USER}
        context={context}
      />,
    );

    expect(container.textContent).toContain('No activity yet.');
  });

  it('renders an error state when the request fails', async () => {
    const { context } = createContext({ activitiesStatus: 500 });

    const container = await render(
      <ListItemActivityMessage
        siteId={SITE_ID}
        listId={LIST_ID}
        itemId={ITEM_ID}
        currentUserEmail={CURRENT_USER}
        context={context}
      />,
    );

    expect(container.textContent).toContain('Unable to load the activity feed.');
  });

  it('does not fetch when ids are missing', async () => {
    const { context, calls } = createContext({ activities: [activity()] });

    await render(
      <ListItemActivityMessage
        siteId=""
        listId={LIST_ID}
        itemId={ITEM_ID}
        currentUserEmail={CURRENT_USER}
        context={context}
      />,
    );

    expect(calls).toHaveLength(0);
  });
});
