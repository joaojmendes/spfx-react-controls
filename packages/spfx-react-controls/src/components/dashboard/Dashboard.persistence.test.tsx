// @vitest-environment happy-dom

import 'fake-indexeddb/auto';

import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { webLightTheme } from '@fluentui/react-components';

import { Dashboard } from './Dashboard';
import type { IDashboardCard } from './IDashboardCard';
import { SPFxThemeContext } from '../../spfx/SPFxThemeContext';

vi.mock('@iconify/react/dist/iconify.js', () => ({ Icon: () => null }));

const CACHE_DATABASE = 'spfx-react-controls-cache';
const CACHE_STORE = 'cache';

const resizeObservers: ResizeObserverStub[] = [];

class ResizeObserverStub implements ResizeObserver {
  public readonly callback: ResizeObserverCallback;

  public constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    resizeObservers.push(this);
  }

  public observe(): void {
    /* tests drive updates through trigger() */
  }

  public unobserve(): void {
    /* no-op */
  }

  public disconnect(): void {
    const index = resizeObservers.indexOf(this);
    if (index >= 0) resizeObservers.splice(index, 1);
  }

  public trigger(width: number): void {
    this.callback(
      [{ contentRect: { width } } as ResizeObserverEntry],
      this as unknown as ResizeObserver,
    );
  }
}

let root: Root | null = null;
let containerWidth = 1600;
const container = document.createElement('div');

const makeCard = (
  id: string,
  spanCols: number,
  spanRows: number,
): IDashboardCard => ({
  id,
  cardTitle: id,
  content: <div>{id}</div>,
  defaultSpan: { spanCols, spanRows },
});

const cards: IDashboardCard[] = [
  makeCard('card-a', 2, 1),
  makeCard('card-b', 1, 2),
  makeCard('card-c', 3, 1),
  makeCard('card-d', 2, 2),
];

const themeContextValue = {
  theme: webLightTheme,
  isDarkTheme: false,
  isTeamsContext: false,
};

const flush = async (): Promise<void> => {
  for (let i = 0; i < 4; i += 1) {
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
};

const renderDashboard = async (
  props: Partial<React.ComponentProps<typeof Dashboard>> = {},
): Promise<void> => {
  root = createRoot(container);
  await React.act(async () => {
    root?.render(
      <SPFxThemeContext.Provider value={themeContextValue}>
        <Dashboard
          cards={cards}
          containerWidth={1600}
          containerHeight="800px"
          enableDragAndDrop={false}
          {...props}
        />
      </SPFxThemeContext.Provider>,
    );
  });
  await flush();
};

const unmountDashboard = async (): Promise<void> => {
  if (!root) return;
  await React.act(async () => root?.unmount());
  root = null;
  await flush();
};

/** Emotion injects rules as text; happy-dom cannot resolve them via getComputedStyle. */
const readDeclarations = (element: Element): Record<string, string> => {
  const classes = Array.from(element.classList);
  const declarations: Record<string, string> = {};

  for (const styleTag of Array.from(document.querySelectorAll('style'))) {
    const text = styleTag.textContent ?? '';
    for (const match of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selectors = match[1].split(',').map((selector) => selector.trim());
      const ownsSelector = selectors.some((selector) =>
        classes.some((className) => selector === `.${className}`),
      );
      if (!ownsSelector) continue;

      for (const declaration of match[2].split(';')) {
        const separator = declaration.indexOf(':');
        if (separator === -1) continue;
        const property = declaration.slice(0, separator).trim();
        const value = declaration.slice(separator + 1).trim();
        if (property) declarations[property] = value;
      }
    }
  }

  return declarations;
};

const getGrid = (columns: number): HTMLElement => {
  const expected = `repeat(${columns}, minmax(0, 1fr))`;
  const grid = Array.from(
    container.querySelectorAll<HTMLElement>('[class*="css-"]'),
  ).find(
    (element) =>
      readDeclarations(element)['grid-template-columns'] === expected,
  );

  expect(grid, `expected a grid with ${columns} columns`).toBeDefined();
  return grid as HTMLElement;
};

const readCardIds = (grid: Element): string[] =>
  Array.from(grid.children).map(
    (card) =>
      card.getAttribute('data-automation-id')?.replace('dashboard-card-', '') ??
      '',
  );

const readSpans = (grid: Element): Record<string, { spanCols: number; spanRows: number }> =>
  Object.fromEntries(
    Array.from(grid.children).map((card) => {
      const declarations = readDeclarations(card);
      return [
        card
          .getAttribute('data-automation-id')
          ?.replace('dashboard-card-', '') ?? '',
        {
          spanCols: Number(
            (declarations['grid-column-end'] ?? '').replace(/[^\d]/g, '') || 0,
          ),
          spanRows: Number(
            (declarations['grid-row-end'] ?? '').replace(/[^\d]/g, '') || 0,
          ),
        },
      ];
    }),
  );

const resizeTo = async (width: number): Promise<void> => {
  containerWidth = width;
  const observer = resizeObservers[resizeObservers.length - 1];
  expect(observer, 'expected a ResizeObserver subscription').toBeDefined();
  await React.act(async () => observer.trigger(width));
  await flush();
};

/**
 * Drives the real zoom picker: opens the card's menu and clicks the grid cell
 * that represents `spanCols` x `spanRows` in the currently available grid.
 */
const selectSpan = async (
  cardId: string,
  spanCols: number,
  spanRows: number,
  availableCols: number,
): Promise<void> => {
  const card = container.querySelector<HTMLElement>(
    `[data-automation-id="dashboard-card-${cardId}"]`,
  );
  expect(card, `expected card ${cardId}`).toBeDefined();

  const trigger = card?.querySelector<HTMLElement>('[aria-haspopup="menu"]');
  expect(trigger, `expected zoom trigger for ${cardId}`).toBeDefined();

  await React.act(async () => trigger?.click());

  const cells = Array.from(document.querySelectorAll<HTMLElement>('[role="gridcell"]'));
  expect(cells.length).toBeGreaterThan(0);

  const index = (spanRows - 1) * availableCols + (spanCols - 1);
  const cell = cells[index];
  expect(cell, `expected grid cell ${index}`).toBeDefined();

  await React.act(async () => cell.click());
  await flush();
};

const readCacheEntry = async <T,>(key: string): Promise<T | undefined> =>
  new Promise<T | undefined>((resolve, reject) => {
    const request = indexedDB.open(CACHE_DATABASE);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction(CACHE_STORE, 'readonly');
      const getRequest = transaction.objectStore(CACHE_STORE).get(key);
      getRequest.onsuccess = () => {
        resolve((getRequest.result as { value?: T } | undefined)?.value);
        database.close();
      };
      getRequest.onerror = () => {
        reject(getRequest.error);
        database.close();
      };
    };
  });

const seedCacheEntries = async (
  entries: Array<{ key: string; value: unknown; expiresAt?: number }>,
): Promise<void> => new Promise((resolve, reject) => {
  const request = indexedDB.open(CACHE_DATABASE);
  request.onupgradeneeded = () => {
    request.result.createObjectStore(CACHE_STORE, { keyPath: 'key' });
  };
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
    const database = request.result;
    const transaction = database.transaction(CACHE_STORE, 'readwrite');
    const store = transaction.objectStore(CACHE_STORE);
    entries.forEach((entry) => store.put(entry));
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error);
    };
  };
});

describe('Dashboard canonical layout persistence', () => {
  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    document.body.replaceChildren(container);
    resizeObservers.length = 0;
    containerWidth = 1600;

    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () =>
        ({
          width: containerWidth,
          height: 800,
          top: 0,
          left: 0,
          right: containerWidth,
          bottom: 800,
        }) as DOMRect,
    );
  });

  afterEach(async () => {
    await unmountDashboard();
    document.body.replaceChildren();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([false, true])('mounts with read-only cache access when smart packing is %s', async (enableSmartPacking) => {
    const cacheKeyPrefix = `read-only-mount-${enableSmartPacking}`;
    const transactions = vi.spyOn(IDBDatabase.prototype, 'transaction');
    const putSpy = vi.spyOn(IDBObjectStore.prototype, 'put');

    await renderDashboard({ cacheKeyPrefix, enableSmartPacking });

    expect(readCardIds(getGrid(4))).toHaveLength(cards.length);
    const modes = transactions.mock.calls.map(([, mode]) => mode);
    expect(modes).toContain('readonly');
    expect(modes).not.toContain('readwrite');
    expect(putSpy).not.toHaveBeenCalled();
    expect(await readCacheEntry(`${cacheKeyPrefix}-layout-settings`)).toBeUndefined();
    expect(await readCacheEntry(`${cacheKeyPrefix}-card-order`)).toBeUndefined();
  });

  it('ignores expired cached sizes and order without deleting either record', async () => {
    const cacheKeyPrefix = 'read-only-expired';
    const sizesKey = `${cacheKeyPrefix}-layout-settings`;
    const orderKey = `${cacheKeyPrefix}-card-order`;
    const sizes = { 'card-a': { spanCols: 3, spanRows: 2 } };
    const order = ['card-b', 'card-a', 'card-c', 'card-d'];
    await seedCacheEntries([
      { key: sizesKey, value: sizes, expiresAt: 1 },
      { key: orderKey, value: order, expiresAt: 1 },
    ]);
    const putSpy = vi.spyOn(IDBObjectStore.prototype, 'put');
    const deleteSpy = vi.spyOn(IDBObjectStore.prototype, 'delete');

    await renderDashboard({ cacheKeyPrefix, enableSmartPacking: false });

    const grid = getGrid(4);
    expect(readCardIds(grid)).toEqual(cards.map(({ id }) => id));
    expect(readSpans(grid)['card-a']).toEqual({ spanCols: 2, spanRows: 1 });
    expect(putSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
    expect(await readCacheEntry(sizesKey)).toEqual(sizes);
    expect(await readCacheEntry(orderKey)).toEqual(order);
  });

  it('saves a classic resize while retaining other cached sizes and order', async () => {
    const cacheKeyPrefix = 'classic-explicit-resize';
    const sizesKey = `${cacheKeyPrefix}-layout-settings`;
    const orderKey = `${cacheKeyPrefix}-card-order`;
    const cachedSizes = {
      'card-c': { spanCols: 2, spanRows: 3 },
      'inactive-card': { spanCols: 3, spanRows: 2 },
    };
    const order = ['card-b', 'card-a', 'card-c', 'card-d'];
    await seedCacheEntries([
      { key: sizesKey, value: cachedSizes },
      { key: orderKey, value: order },
    ]);
    const putSpy = vi.spyOn(IDBObjectStore.prototype, 'put');
    await renderDashboard({ cacheKeyPrefix, enableSmartPacking: false });

    expect(readCardIds(getGrid(4))).toEqual(order);
    expect(readSpans(getGrid(4))['card-c']).toEqual(cachedSizes['card-c']);
    expect(putSpy).not.toHaveBeenCalled();

    await selectSpan('card-a', 2, 2, 4);

    expect(putSpy).toHaveBeenCalledTimes(1);
    expect(await readCacheEntry(sizesKey)).toMatchObject({
      ...cachedSizes,
      'card-a': { spanCols: 2, spanRows: 2 },
    });
    expect(await readCacheEntry(orderKey)).toEqual(order);
  });

  it('restores dimensions and order after a standalone reload', async () => {
    const cacheKeyPrefix = 'standalone-reload';
    const putSpy = vi.spyOn(IDBObjectStore.prototype, 'put');

    await renderDashboard({ cacheKeyPrefix, enableSmartPacking: true, enableDragAndDrop: true });

    expect(putSpy).not.toHaveBeenCalled();
    await selectSpan('card-a', 3, 2, 4);
    expect(putSpy).toHaveBeenCalledTimes(1);
    expect(await readCacheEntry<string[]>(`${cacheKeyPrefix}-card-order`)).toBeUndefined();

    const dragGrid = getGrid(4);
    const dragRects = new Map(Array.from(dragGrid.children, (card, index) =>
      [card, new DOMRect(index * 400, 0, 320, 120)] as const,
    ));
    vi.mocked(HTMLElement.prototype.getBoundingClientRect).mockImplementation(function (this: HTMLElement) {
      return dragRects.get(this) ?? new DOMRect(0, 0, containerWidth, 800);
    });
    const handle = dragGrid.querySelector<HTMLButtonElement>(
      '[data-automation-id="dashboard-card-card-b"] button[aria-roledescription="sortable"]',
    );
    if (!handle) throw new Error('Missing drag handle for card-b');
    const press = async (code: string): Promise<void> => {
      await React.act(async () => {
        handle.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
      });
      await flush();
    };
    putSpy.mockClear();
    handle.focus();
    await press('Space');
    expect(readCardIds(dragGrid)).toEqual(['card-a', 'card-b', 'card-c', 'card-d']);
    await press('ArrowLeft');
    expect(readCardIds(dragGrid)).toEqual(['card-b', 'card-a', 'card-c', 'card-d']);
    expect(putSpy).not.toHaveBeenCalled();
    await press('Enter');
    expect(putSpy).toHaveBeenCalledTimes(1);
    expect(await readCacheEntry<string[]>(`${cacheKeyPrefix}-card-order`)).toEqual([
      'card-b', 'card-a', 'card-c', 'card-d',
    ]);

    await unmountDashboard();
    putSpy.mockClear();

    // Reload with the cards supplied in a different order: the cached order
    // must win, proving order is restored from the standalone cache.
    const reorderedCards = [cards[3], cards[2], cards[1], cards[0]];
    root = createRoot(container);
    await React.act(async () => {
      root?.render(
        <SPFxThemeContext.Provider value={themeContextValue}>
          <Dashboard
            cards={reorderedCards}
            containerWidth={1600}
            containerHeight="800px"
            enableDragAndDrop={false}
            cacheKeyPrefix={cacheKeyPrefix}
            enableSmartPacking
          />
        </SPFxThemeContext.Provider>,
      );
    });
    await flush();

    const grid = getGrid(4);
    expect(readCardIds(grid)).toEqual([
      'card-b',
      'card-a',
      'card-c',
      'card-d',
    ]);
    expect(readSpans(grid)['card-a']).toEqual({ spanCols: 3, spanRows: 2 });
    expect(putSpy).not.toHaveBeenCalled();
  });

  it('keeps canonical spans across desktop → mobile → desktop', async () => {
    const cacheKeyPrefix = 'responsive-round-trip';

    await renderDashboard({ cacheKeyPrefix, enableSmartPacking: true });

    const desktopSpans = readSpans(getGrid(4));
    expect(desktopSpans['card-c']).toEqual({ spanCols: 3, spanRows: 1 });

    await resizeTo(400);
    const mobileSpans = readSpans(getGrid(1));
    for (const span of Object.values(mobileSpans)) {
      expect(span.spanCols).toBe(1);
    }

    await resizeTo(1600);
    expect(readSpans(getGrid(4))).toEqual(desktopSpans);

    expect(await readCacheEntry(`${cacheKeyPrefix}-layout-settings`)).toBeUndefined();
  });

  it('persists the canonical span for an explicit resize on mobile', async () => {
    const onCardResize = vi.fn();

    await renderDashboard({
      cacheKeyPrefix: 'mobile-explicit-resize',
      enableSmartPacking: true,
      onCardResize,
    });

    await resizeTo(400);
    expect(readSpans(getGrid(1))['card-a']).toEqual({
      spanCols: 1,
      spanRows: 1,
    });

    // Only one column is selectable on mobile; the widget layer maps
    // "all available columns" back to the canonical full-width intent.
    await selectSpan('card-a', 1, 2, 1);

    expect(onCardResize).toHaveBeenCalledTimes(1);
    expect(onCardResize).toHaveBeenCalledWith('card-a', {
      spanCols: 4,
      spanRows: 2,
    });

    // Widening restores the canonical span the user actually chose.
    await resizeTo(1600);
    expect(readSpans(getGrid(4))['card-a']).toEqual({
      spanCols: 4,
      spanRows: 2,
    });
  });

  it('never writes to the cache because of viewport resizing alone', async () => {
    const cacheKeyPrefix = 'no-viewport-writes';
    const putSpy = vi.spyOn(IDBObjectStore.prototype, 'put');

    await renderDashboard({ cacheKeyPrefix, enableSmartPacking: true });

    await selectSpan('card-a', 3, 2, 4);
    const cachedSizes = await readCacheEntry<
      Record<string, { spanCols: number; spanRows: number }>
    >(`${cacheKeyPrefix}-layout-settings`);
    expect(cachedSizes?.['card-a']).toEqual({ spanCols: 3, spanRows: 2 });
    expect(putSpy).toHaveBeenCalledTimes(1);

    putSpy.mockClear();

    await resizeTo(400);
    await resizeTo(900);
    await resizeTo(1600);

    expect(putSpy).not.toHaveBeenCalled();
    expect(await readCacheEntry(`${cacheKeyPrefix}-layout-settings`)).toEqual(cachedSizes);
  });
});
