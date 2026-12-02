// @vitest-environment happy-dom

import 'fake-indexeddb/auto';
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';

import type { IUseIndexedDBCacheReturn } from '../models/IUseIndexedDB';
import { useIndexedDBCache } from './useIndexedDB';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

interface ICacheHarnessProps<T> {
  onReady: (cache: IUseIndexedDBCacheReturn<T>) => void;
}

interface IStructuredCacheValue {
  createdAt: Date;
  labels: Map<string, number>;
}

let root: Root | undefined;

const CacheHarness = <T,>({ onReady }: ICacheHarnessProps<T>): null => {
  const cache = useIndexedDBCache<T>();

  React.useEffect(() => {
    onReady(cache);
  }, [cache, onReady]);

  return null;
};

const renderCache = async <T,>(): Promise<IUseIndexedDBCacheReturn<T>> => {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);

  let renderedCache: IUseIndexedDBCacheReturn<T> | undefined;
  await React.act(async () => {
    root?.render(
      <CacheHarness<T>
        onReady={(cache) => {
          renderedCache = cache;
        }}
      />,
    );
  });

  if (!renderedCache) {
    throw new Error('IndexedDB cache hook did not render');
  }

  return renderedCache;
};

afterEach(async () => {
  if (root) {
    await React.act(async () => root?.unmount());
    root = undefined;
  }

  document.body.replaceChildren();
  window.localStorage.clear();
});

describe('useIndexedDBCache', () => {
  it('stores structured-clone values in IndexedDB without using localStorage', async () => {
    const cache = await renderCache<IStructuredCacheValue>();
    await cache.clearCache();
    window.localStorage.setItem(
      'spfx-rc-cache:structured-value',
      JSON.stringify({ value: 'local-storage-value' }),
    );
    const value: IStructuredCacheValue = {
      createdAt: new Date('2026-09-01T12:00:00.000Z'),
      labels: new Map([['important', 1]]),
    };

    await cache.setCachedData('structured-value', value);

    const cachedValue = await cache.getCachedData('structured-value');
    expect(cachedValue?.createdAt).toBeInstanceOf(Date);
    expect(cachedValue?.createdAt.toISOString()).toBe(value.createdAt.toISOString());
    expect(cachedValue?.labels).toEqual(value.labels);
    expect(window.localStorage.getItem('spfx-rc-cache:structured-value')).toBe(
      JSON.stringify({ value: 'local-storage-value' }),
    );
  });

  it('deletes expired entries when they are read', async () => {
    const cache = await renderCache<string>();
    await cache.clearCache();

    await cache.setCachedData('expired-value', 'stale', -1);

    expect(await cache.getCachedData('expired-value')).toBeUndefined();
    expect(await cache.getCachedData('expired-value')).toBeUndefined();
  });

  it('removes individual entries and clears the complete object store', async () => {
    const cache = await renderCache<string>();
    await cache.clearCache();
    await cache.setCachedData('first', 'one');
    await cache.setCachedData('second', 'two');

    await cache.removeCachedData('first');

    expect(await cache.getCachedData('first')).toBeUndefined();
    expect(await cache.getCachedData('second')).toBe('two');

    await cache.clearCache();

    expect(await cache.getCachedData('second')).toBeUndefined();
  });
});
