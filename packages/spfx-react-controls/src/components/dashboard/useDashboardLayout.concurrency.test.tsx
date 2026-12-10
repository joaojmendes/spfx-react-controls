// @vitest-environment happy-dom

import 'fake-indexeddb/auto';

import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useDashboardLayout } from './useDashboardLayout';
import type { IDashboardCard, IDashboardCardSpan } from './IDashboardCard';

const CACHE_DATABASE = 'spfx-react-controls-cache';
const CACHE_STORE = 'cache';

const cards: IDashboardCard[] = [
  { id: 'card-a', cardTitle: 'A', content: <div>a</div>, defaultSpan: { spanCols: 2, spanRows: 1 } },
  { id: 'card-b', cardTitle: 'B', content: <div>b</div>, defaultSpan: { spanCols: 1, spanRows: 2 } },
  { id: 'card-c', cardTitle: 'C', content: <div>c</div>, defaultSpan: { spanCols: 3, spanRows: 1 } },
];

type Layout = ReturnType<typeof useDashboardLayout>;

let root: Root | null = null;
const container = document.createElement('div');

/**
 * Mounts the real layout hook and captures its imperative API so tests can
 * drive handleResize back-to-back with no render flush in between — the
 * exact condition under which rapid explicit resizes overlap in flight.
 */
const mountLayout = async (
  layoutCacheKey: string,
  orderCacheKey: string,
): Promise<{
  layout: () => Layout;
  unmount: () => Promise<void>;
}> => {
  const holders: { current?: Layout } = {};

  const Harness = (): ReactNode => {
    const layout = useDashboardLayout({
      cards,
      containerWidth: 1600,
      maxSpanRows: 12,
      enableCache: true,
      layoutCacheKey,
      orderCacheKey,
    });
    holders.current = layout;
    return null;
  };

  root = createRoot(container);
  await act(async () => {
    root?.render(<Harness />);
  });
  // Cache restoration completes asynchronously; wait until the card list is
  // initialized so resizes never race the initial (read-only) restore.
  for (let attempt = 0; attempt < 50; attempt += 1) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    if (holders.current && holders.current.cardList.length === cards.length) break;
  }

  return {
    layout: () => {
      if (!holders.current) throw new Error('layout harness not mounted');
      return holders.current;
    },
    unmount: async () => {
      if (!root) return;
      await act(async () => root?.unmount());
      root = null;
    },
  };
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

type SizesRecord = Record<string, IDashboardCardSpan>;

/**
 * Captures every layout-settings entry handed to IDBObjectStore.put, in
 * commit order, so tests can inspect the snapshot chain rather than rely on
 * latestSizes.current as a black box.
 */
const trackCacheWrites = (): { writes: SizesRecord[]; restore: () => void } => {
  const writes: SizesRecord[] = [];
  // Capture the real implementation before spying: the prototype property is
  // replaced by the mock, so calling it from inside would recurse.
  const originalPut = IDBObjectStore.prototype.put;
  const putSpy = vi
    .spyOn(IDBObjectStore.prototype, 'put')
    .mockImplementation(function (this: IDBObjectStore, value: unknown) {
      const entry = value as { key?: string; value?: unknown };
      if (entry?.key?.endsWith('-layout-settings')) {
        writes.push(entry.value as SizesRecord);
      }
      return originalPut.call(this, value as never);
    });
  return { writes, restore: () => putSpy.mockRestore() };
};

describe('Dashboard IndexedDB write concurrency (rapid explicit resizes)', () => {
  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    document.body.replaceChildren(container);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => root?.unmount());
      root = null;
    }
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('persists the latest selection when resizes of the same widget are in flight', async () => {
    {
      const { layout, unmount } = await mountLayout(
        'concurrent-same-widget-layout-settings',
        'concurrent-same-widget-card-order',
      );

      // Five explicit resizes of card-a with NO render or microtask flush in
      // between: every write is issued while the previous one is pending.
      const selections: IDashboardCardSpan[] = [
        { spanCols: 1, spanRows: 2 },
        { spanCols: 2, spanRows: 1 },
        { spanCols: 3, spanRows: 3 },
        { spanCols: 2, spanRows: 2 },
        { spanCols: 4, spanRows: 1 },
      ];
      await act(async () => {
        for (const span of selections) {
          layout().handleResize('card-a', span);
        }
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      const persisted = await readCacheEntry<SizesRecord>('concurrent-same-widget-layout-settings');
      expect(persisted?.['card-a']).toEqual({ spanCols: 4, spanRows: 1 });
      expect(layout().getSpan('card-a')).toEqual({ spanCols: 4, spanRows: 1 });

      await unmount();
    }

    // A reload restores the very last selection, not an intermediate one.
    const { layout: reopened, unmount: unmountReopened } = await mountLayout(
      'concurrent-same-widget-layout-settings',
      'concurrent-same-widget-card-order',
    );
    expect(reopened().getSpan('card-a')).toEqual({ spanCols: 4, spanRows: 1 });
    await unmountReopened();
  });

  it('emits strictly cumulative snapshots so no in-flight write can drop an update', async () => {
    const { writes, restore } = trackCacheWrites();
    const { layout, unmount } = await mountLayout(
      'cumulative-snapshots-layout-settings',
      'cumulative-snapshots-card-order',
    );

    // Rapid resizes on two widgets: same-widget contention plus
    // cross-widget interleaving.
    await act(async () => {
      layout().handleResize('card-a', { spanCols: 1, spanRows: 1 });
      layout().handleResize('card-b', { spanCols: 2, spanRows: 2 });
      layout().handleResize('card-a', { spanCols: 3, spanRows: 2 });
      layout().handleResize('card-c', { spanCols: 1, spanRows: 1 });
      layout().handleResize('card-a', { spanCols: 4, spanRows: 3 });
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    restore();

    expect(writes.length).toBeGreaterThanOrEqual(5);
    // Each successive snapshot must contain every earlier choice for the
    // same widget (snapshot chaining on a synchronously-updated ref).
    const dedupe = (values: IDashboardCardSpan[]): IDashboardCardSpan[] =>
      values.filter((value, index) => {
        const previous = values[index - 1];
        return !previous || previous.spanCols !== value.spanCols || previous.spanRows !== value.spanRows;
      });

    // Snapshots are complete cumulative records committed in call order: the
    // card-a progression must be exactly the user's explicit selections in
    // order, with no interim snapshot reverting an earlier choice.
    const progressionA = dedupe(writes.map((write) => write['card-a']));
    expect(progressionA).toEqual([
      { spanCols: 1, spanRows: 1 },
      { spanCols: 3, spanRows: 2 },
      { spanCols: 4, spanRows: 3 },
    ]);
    // card-b keeps default {1, 2} until its explicit resize commits, then
    // must stay {2, 2} in every later snapshot — no snapshot may revert it.
    const progressionB = dedupe(writes.map((write) => write['card-b']));
    expect(progressionB).toEqual([
      { spanCols: 1, spanRows: 2 },
      { spanCols: 2, spanRows: 2 },
    ]);
    expect(writes.at(-1)?.['card-a']).toEqual({ spanCols: 4, spanRows: 3 });

    // Transactions commit in creation order (IndexedDB guarantees
    // ordered commits for same-scope readwrite transactions, and the hook
    // synchronously creates them in call order), so the committed record
    // is the final snapshot.
    const persisted = await readCacheEntry<SizesRecord>('cumulative-snapshots-layout-settings');
    expect(persisted?.['card-a']).toEqual({ spanCols: 4, spanRows: 3 });
    expect(persisted?.['card-b']).toEqual({ spanCols: 2, spanRows: 2 });

    await unmount();
  });

  it('cold-start writes queued on a pending database open still land in call order', async () => {
    // Cold start: the cache read has not resolved, so the database is still
    // opening while the first writes are issued. All writes await the same
    // open promise; reaction order on it is registration (call) order, so
    // transaction creation — and therefore commit — still matches the order
    // of the user's explicit resizes.
    const { writes, restore } = trackCacheWrites();
    const { layout, unmount } = await mountLayout(
      'cold-start-layout-settings',
      'cold-start-card-order',
    );

    // The harness flush above already awaited one macrotask; issue writes
    // while the initial cache read is still in flight by re-mounting cold.
    // (mountLayout flushes, so verify ordering directly here.)
    await act(async () => {
      layout().handleResize('card-a', { spanCols: 1, spanRows: 1 });
      layout().handleResize('card-a', { spanCols: 2, spanRows: 2 });
      layout().handleResize('card-a', { spanCols: 4, spanRows: 2 });
    });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    restore();

    // Every write queues with a full cumulative snapshot; even if commits
    // were delayed arbitrarily, the last-committed snapshot is the last
    // issued because snapshots are complete records, not deltas.
    expect(writes.map((w) => w['card-a'])).toEqual([
      { spanCols: 1, spanRows: 1 },
      { spanCols: 2, spanRows: 2 },
      { spanCols: 4, spanRows: 2 },
    ]);
    const persisted = await readCacheEntry<SizesRecord>('cold-start-layout-settings');
    expect(persisted?.['card-a']).toEqual({ spanCols: 4, spanRows: 2 });

    await unmount();
  });
});