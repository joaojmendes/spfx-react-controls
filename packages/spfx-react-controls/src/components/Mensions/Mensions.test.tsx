// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { Mensions } from './Mensions';
import type { GraphUser } from './IMensionsProps';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function user(id: string, displayName = `User ${id}`): GraphUser {
  return { id, displayName, mail: `${id}@contoso.com` };
}

interface FakeGraph {
  context: BaseComponentContext;
  /** Paths requested through the Graph client, in call order. */
  requests: string[];
}

/**
 * Builds a minimal `BaseComponentContext` whose Graph client resolves the
 * supplied users. Only the members the control actually reads are provided.
 */
function createFakeGraph(users: GraphUser[]): FakeGraph {
  const requests: string[] = [];
  const client = {
    api: (path: string) => {
      requests.push(path);
      return { get: () => Promise.resolve({ value: users }) };
    },
  };

  const context = {
    instanceId: 'test-instance',
    pageContext: { web: { absoluteUrl: 'https://contoso.sharepoint.com/sites/dev' } },
    msGraphClientFactory: { getClient: () => Promise.resolve(client) },
  } as unknown as BaseComponentContext;

  return { context, requests };
}

interface HarnessProps {
  context: BaseComponentContext;
  onUserSelect: (selected: GraphUser, mentionChar: string) => void;
  maxSuggestions?: number;
}

/** Hosts the control with a real input element so caret logic can run. */
const Harness: React.FC<HarnessProps> = ({ context, onUserSelect, maxSuggestions }) => {
  const [value, setValue] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);

  return (
    <div>
      <input
        ref={inputRef}
        aria-label="message"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Mensions
        context={context}
        inputValue={value}
        parentRef={inputRef}
        mentionChars={['@']}
        onUserSelect={onUserSelect}
        maxSuggestions={maxSuggestions}
      />
    </div>
  );
};

async function mount(props: HarnessProps): Promise<HTMLDivElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>
        <Harness {...props} />
      </FluentProvider>,
    );
  });
  return host;
}

function getInput(host: HTMLElement): HTMLInputElement {
  const input = host.querySelector<HTMLInputElement>('input');
  if (!input) throw new Error('Host input was not rendered');
  return input;
}

/** Types into the host input the way a user would. */
async function type(host: HTMLElement, value: string): Promise<void> {
  const input = getInput(host);
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )?.set;
  await React.act(async () => {
    setter?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function queryPopup(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="dialog"]');
}

function queryListbox(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="listbox"]');
}

function queryOptions(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
}

describe('Mensions', () => {
  it('does not request users before a mention is typed', async () => {
    const graph = createFakeGraph([user('1')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, 'hello there');

    expect(graph.requests).toHaveLength(0);
    expect(queryPopup()).toBeNull();
  });

  it('opens the popup and requests users when a mention is typed', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([user('1', 'Alice')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, 'hi @');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(graph.requests).toHaveLength(1);
    expect(queryPopup()).not.toBeNull();
    expect(queryOptions()).toHaveLength(1);
  });

  it('shows a loading indicator while the request is in flight', async () => {
    vi.useFakeTimers();
    let resolveFetch: ((value: { value: GraphUser[] }) => void) | undefined;
    const client = {
      api: () => ({
        get: () =>
          new Promise<{ value: GraphUser[] }>((resolve) => {
            resolveFetch = resolve;
          }),
      }),
    };
    const context = {
      instanceId: 'test-instance',
      pageContext: { web: { absoluteUrl: 'https://contoso.sharepoint.com/sites/dev' } },
      msGraphClientFactory: { getClient: () => Promise.resolve(client) },
    } as unknown as BaseComponentContext;

    const host = await mount({ context, onUserSelect: vi.fn() });
    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(document.querySelector('[role="progressbar"]')).not.toBeNull();

    await React.act(async () => {
      resolveFetch?.({ value: [user('1', 'Alice')] });
    });

    expect(document.querySelector('[role="progressbar"]')).toBeNull();
    expect(queryOptions()).toHaveLength(1);
  });

  it('renders an error state with a retry action when the request fails', async () => {
    vi.useFakeTimers();
    const get = vi
      .fn<() => Promise<{ value: GraphUser[] }>>()
      .mockRejectedValueOnce(new Error('graph down'))
      .mockResolvedValueOnce({ value: [user('1', 'Alice')] });
    const context = {
      instanceId: 'test-instance',
      pageContext: { web: { absoluteUrl: 'https://contoso.sharepoint.com/sites/dev' } },
      msGraphClientFactory: { getClient: () => Promise.resolve({ api: () => ({ get }) }) },
    } as unknown as BaseComponentContext;

    const host = await mount({ context, onUserSelect: vi.fn() });
    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    const alert = document.querySelector<HTMLElement>('[role="alert"]');
    expect(alert).not.toBeNull();

    const retryButton = Array.from(document.querySelectorAll('button')).find((button) =>
      /retry/i.test(button.textContent ?? ''),
    );
    expect(retryButton).toBeDefined();

    await React.act(async () => {
      retryButton?.click();
    });

    expect(queryOptions()).toHaveLength(1);
  });

  it('renders an empty state when the query returns no users', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, '@zzz');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(queryOptions()).toHaveLength(0);
    expect(queryPopup()?.textContent).toContain('No results found');
  });

  it('selects a user on click and reports the trigger character', async () => {
    vi.useFakeTimers();
    const onUserSelect = vi.fn();
    const graph = createFakeGraph([user('1', 'Alice')]);
    const host = await mount({ context: graph.context, onUserSelect });

    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    const option = queryOptions()[0];
    await React.act(async () => {
      option.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(onUserSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: '1', displayName: 'Alice' }),
      '@',
    );
    expect(queryPopup()).toBeNull();
  });

  it('navigates with the keyboard and selects with Enter', async () => {
    vi.useFakeTimers();
    const onUserSelect = vi.fn();
    const graph = createFakeGraph([user('1', 'Alice'), user('2', 'Bob')]);
    const host = await mount({ context: graph.context, onUserSelect });

    await type(host, '@');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    const input = getInput(host);

    await React.act(async () => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(queryOptions()[0].getAttribute('aria-selected')).toBe('true');

    await React.act(async () => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    });
    expect(queryOptions()[1].getAttribute('aria-selected')).toBe('true');

    await React.act(async () => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });

    expect(onUserSelect).toHaveBeenCalledWith(expect.objectContaining({ id: '2' }), '@');
  });

  it('wraps keyboard navigation from the last option to the first', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([user('1', 'Alice'), user('2', 'Bob')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, '@');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    const input = getInput(host);
    await React.act(async () => {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    });

    expect(queryOptions()[1].getAttribute('aria-selected')).toBe('true');
  });

  it('closes the popup on Escape', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([user('1', 'Alice')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(queryPopup()).not.toBeNull();

    await React.act(async () => {
      getInput(host).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    });

    expect(queryPopup()).toBeNull();
  });

  it('exposes the listbox with an accessible label and active descendant', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([user('1', 'Alice')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    const listbox = queryListbox();
    expect(listbox).not.toBeNull();
    expect(listbox?.getAttribute('aria-label')).toBe('User suggestions');

    await React.act(async () => {
      getInput(host).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
    });

    const activeId = queryListbox()?.getAttribute('aria-activedescendant');
    expect(activeId).toBeTruthy();
    expect(document.getElementById(activeId ?? '')).not.toBeNull();
  });

  it('closes the popup when the mention is completed with a space', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([user('1', 'Alice')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(queryPopup()).not.toBeNull();

    await type(host, '@alice ');
    expect(queryPopup()).toBeNull();
  });

  it('does not re-request the same query when the popup reopens', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([user('1', 'Alice')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(graph.requests).toHaveLength(1);

    await type(host, '@a ');
    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });

    expect(graph.requests).toHaveLength(1);
    expect(queryOptions()).toHaveLength(1);
  });

  it('does not re-request when the parent re-renders without input changes', async () => {
    vi.useFakeTimers();
    const graph = createFakeGraph([user('1', 'Alice')]);
    const host = await mount({ context: graph.context, onUserSelect: vi.fn() });

    await type(host, '@a');
    await React.act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(graph.requests).toHaveLength(1);

    // Force several parent re-renders; the mention is unchanged, so the
    // debounced lookup must not be re-issued (this is the flicker regression).
    for (let index = 0; index < 3; index += 1) {
      await React.act(async () => {
        root?.render(
          <FluentProvider theme={webLightTheme}>
            <Harness context={graph.context} onUserSelect={vi.fn()} />
          </FluentProvider>,
        );
      });
      await React.act(async () => {
        vi.advanceTimersByTime(300);
      });
    }

    expect(graph.requests).toHaveLength(1);
    expect(queryOptions()).toHaveLength(1);
  });
});
