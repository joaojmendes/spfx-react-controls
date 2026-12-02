// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InfinitePhotoAlbum } from './InfinitePhotoAlbum';
import { PhotoAlbum } from './PhotoAlbum';
import { useInfinitePhotoAlbum } from './useInfinitePhotoAlbum';
import type { PhotoAlbumPhoto, UseInfinitePhotoAlbumResult } from './PhotoAlbum.types';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const initialPhoto: PhotoAlbumPhoto = { key: 'one', src: '/one.jpg', width: 100, height: 100 };
const nextPhoto: PhotoAlbumPhoto = { key: 'two', src: '/two.jpg', width: 100, height: 100 };
let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

interface HookHarnessProps {
  onReady: (result: UseInfinitePhotoAlbumResult<PhotoAlbumPhoto>) => void;
  loadMore: () => Promise<readonly PhotoAlbumPhoto[]>;
}

const HookHarness: React.FC<HookHarnessProps> = ({ onReady, loadMore }) => {
  const result = useInfinitePhotoAlbum({
    initialPhotos: [initialPhoto],
    loadMore: async () => loadMore(),
  });
  React.useEffect(() => onReady(result), [onReady, result]);
  return null;
};

async function mount(element: React.ReactElement): Promise<void> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
}

describe('useInfinitePhotoAlbum', () => {
  it('appends batches and marks the stream complete after an empty batch', async () => {
    const loadMore = vi
      .fn<() => Promise<readonly PhotoAlbumPhoto[]>>()
      .mockResolvedValueOnce([nextPhoto])
      .mockResolvedValueOnce([]);
    let result: UseInfinitePhotoAlbumResult<PhotoAlbumPhoto> | undefined;
    await mount(<HookHarness loadMore={loadMore} onReady={(value) => { result = value; }} />);

    await React.act(async () => result?.loadMore());
    expect(result?.photos).toEqual([initialPhoto, nextPhoto]);
    expect(result?.hasMore).toBe(true);

    await React.act(async () => result?.loadMore());
    expect(result?.status).toBe('complete');
    expect(result?.hasMore).toBe(false);
  });

  it('surfaces loader failures and supports reset', async () => {
    const loadMore = vi.fn<() => Promise<readonly PhotoAlbumPhoto[]>>().mockRejectedValue(new Error('Offline'));
    let result: UseInfinitePhotoAlbumResult<PhotoAlbumPhoto> | undefined;
    await mount(<HookHarness loadMore={loadMore} onReady={(value) => { result = value; }} />);

    await React.act(async () => result?.loadMore());
    expect(result?.status).toBe('error');
    expect(result?.error?.message).toBe('Offline');
    await React.act(async () => result?.reset());
    expect(result?.status).toBe('idle');
    expect(result?.photos).toEqual([initialPhoto]);
  });
});

describe('InfinitePhotoAlbum', () => {
  it.each(['rows', 'columns', 'masonry'] as const)(
    'loads at 96% of the internal %s scroll area only',
    async (layout) => {
      const loadMore = vi.fn();

      await mount(
        <InfinitePhotoAlbum
          photos={[initialPhoto]}
          hasMore
          loadMore={loadMore}
          layout={layout}
          defaultContainerWidth={600}
          scrollAreaHeight="30rem"
          scrollAreaAriaLabel="Scrollable test gallery"
        />,
      );
      await React.act(async () => Promise.resolve());
      const scrollArea = document.querySelector<HTMLElement>(
        '[data-photo-album-scroll-area="true"]',
      );
      if (!scrollArea) {
        throw new Error('Expected a dedicated infinite scroll area');
      }

      Object.defineProperties(scrollArea, {
        scrollTop: { configurable: true, value: 850, writable: true },
        scrollHeight: { configurable: true, value: 1000 },
        clientHeight: { configurable: true, value: 100 },
      });
      const scrollAreaStyle = window.getComputedStyle(scrollArea);
      expect(scrollArea.getAttribute('role')).toBe('region');
      expect(scrollArea.getAttribute('aria-label')).toBe('Scrollable test gallery');
      expect(scrollArea.tabIndex).toBe(0);
      expect(scrollAreaStyle.height).toBe('480px');
      expect(scrollAreaStyle.flexBasis).toBe('auto');
      expect(scrollAreaStyle.overflowY).toBe('auto');
      expect(scrollAreaStyle.overscrollBehavior).toBe('contain');
      expect(scrollArea.querySelector('[data-photo-album-layout]')?.getAttribute('data-photo-album-layout')).toBe(layout);

      await React.act(async () => {
        window.dispatchEvent(new Event('scroll'));
        scrollArea.dispatchEvent(new Event('scroll', { bubbles: true }));
      });
      expect(loadMore).not.toHaveBeenCalled();

      scrollArea.scrollTop = 860;
      await React.act(async () => {
        scrollArea.dispatchEvent(new Event('scroll', { bubbles: true }));
      });
      expect(loadMore).toHaveBeenCalledTimes(1);
    },
  );

  it('loads through the public viewport mode when its sentinel becomes visible', async () => {
    const observe = vi.fn<(target: Element) => void>();
    const disconnect = vi.fn<() => void>();
    const loadMore = vi.fn();
    let observerCallback: IntersectionObserverCallback | undefined;
    let observerOptions: IntersectionObserverInit | undefined;
    const callbackObserver: IntersectionObserver = {
      root: null,
      rootMargin: '',
      thresholds: [0],
      observe,
      disconnect,
      unobserve: () => undefined,
      takeRecords: () => [],
    };

    class IntersectionObserverMock implements IntersectionObserver {
      public readonly root: Element | Document | null = null;
      public readonly rootMargin: string = '';
      public readonly thresholds: readonly number[] = [0];

      public constructor(
        callback: IntersectionObserverCallback,
        options?: IntersectionObserverInit,
      ) {
        observerCallback = callback;
        observerOptions = options;
      }

      public observe(target: Element): void {
        observe(target);
      }

      public disconnect(): void {
        disconnect();
      }

      public unobserve(): void {}

      public takeRecords(): IntersectionObserverEntry[] {
        return [];
      }
    }

    vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);
    await mount(
      <PhotoAlbum
        photos={[initialPhoto]}
        infinite
        infiniteScrollMode="viewport"
        hasMore
        loadMore={loadMore}
        defaultContainerWidth={600}
      />,
    );

    const viewportArea = document.querySelector<HTMLElement>(
      '[data-photo-album-infinite-mode="viewport"]',
    );
    const sentinel = document.querySelector<HTMLElement>(
      '[data-photo-album-sentinel="true"]',
    );
    if (!viewportArea || !sentinel || !observerCallback) {
      throw new Error('Expected the viewport observer and sentinel');
    }

    expect(viewportArea.hasAttribute('data-photo-album-scroll-area')).toBe(false);
    expect(viewportArea.tabIndex).toBe(-1);
    expect(observerOptions).toEqual({ root: null, threshold: 0 });
    expect(observe).toHaveBeenCalledWith(sentinel);

    const createEntry = (isIntersecting: boolean): IntersectionObserverEntry => ({
      time: 0,
      target: sentinel,
      rootBounds: null,
      boundingClientRect: new DOMRect(),
      intersectionRect: new DOMRect(),
      isIntersecting,
      intersectionRatio: isIntersecting ? 1 : 0,
    });

    await React.act(async () => {
      observerCallback?.([createEntry(false)], callbackObserver);
      await Promise.resolve();
    });
    expect(loadMore).not.toHaveBeenCalled();

    await React.act(async () => {
      observerCallback?.([createEntry(true)], callbackObserver);
      await Promise.resolve();
    });
    expect(loadMore).toHaveBeenCalledTimes(1);
  });

  it('offers manual loading when viewport observation is unavailable', async () => {
    const loadMore = vi.fn();
    vi.stubGlobal('IntersectionObserver', undefined);

    await mount(
      <PhotoAlbum
        photos={[initialPhoto]}
        infinite
        infiniteScrollMode="viewport"
        hasMore
        loadMore={loadMore}
        defaultContainerWidth={600}
      />,
    );

    const loadMoreButton = Array.from(document.querySelectorAll('button'))
      .find((button) => button.textContent?.includes('Load more photos'));
    if (!loadMoreButton) {
      throw new Error('Expected the viewport load-more fallback');
    }

    await React.act(async () => loadMoreButton.click());
    expect(loadMore).toHaveBeenCalledTimes(1);
  });

  it('supports sorting in every infinite layout', async () => {
    for (const layout of ['rows', 'columns', 'masonry'] as const) {
      await mount(
        <InfinitePhotoAlbum
          photos={[initialPhoto]}
          hasMore={false}
          loadMore={() => undefined}
          layout={layout}
          sortable
          onPhotosChange={() => undefined}
          defaultContainerWidth={600}
        />,
      );
      expect(document.querySelector('[data-photo-album-layout]')?.getAttribute('data-photo-album-layout')).toBe(layout);
      expect(document.querySelectorAll('[data-sortable-photo-id]')).toHaveLength(1);
      await React.act(async () => root?.unmount());
      root = undefined;
      document.body.replaceChildren();
    }
  });

  it('applies root sizing styles to the internal scroll area', async () => {
    await mount(
      <InfinitePhotoAlbum
        photos={[initialPhoto]}
        hasMore={false}
        loadMore={() => undefined}
        style={{ height: '36rem' }}
      />,
    );

    const scrollArea = document.querySelector<HTMLElement>(
      '[data-photo-album-scroll-area="true"]',
    );
    if (!scrollArea) {
      throw new Error('Expected a dedicated infinite scroll area');
    }

    expect(window.getComputedStyle(scrollArea).height).toBe('576px');
    expect(window.getComputedStyle(scrollArea).flexGrow).toBe('1');
    expect(window.getComputedStyle(scrollArea).boxSizing).toBe('border-box');
    expect(window.getComputedStyle(scrollArea).maxWidth).toBe('100%');
  });

  it('renders Fluent loading, error, and complete states', async () => {
    await mount(
      <InfinitePhotoAlbum
        photos={[initialPhoto]}
        hasMore
        loading
        loadMore={() => undefined}
        defaultContainerWidth={600}
      />,
    );
    expect(document.body.textContent).toContain('Loading more photos');

    await React.act(async () => root?.unmount());
    root = undefined;
    document.body.replaceChildren();
    await mount(
      <InfinitePhotoAlbum
        photos={[initialPhoto]}
        hasMore
        error={new Error('Network error')}
        loadMore={() => undefined}
        defaultContainerWidth={600}
      />,
    );
    expect(document.body.textContent).toContain('Network error');

    await React.act(async () => root?.unmount());
    root = undefined;
    document.body.replaceChildren();
    await mount(
      <InfinitePhotoAlbum
        photos={[initialPhoto]}
        hasMore={false}
        loadMore={() => undefined}
        defaultContainerWidth={600}
      />,
    );
    expect(document.body.textContent).toContain('All photos are loaded');
  });
});
