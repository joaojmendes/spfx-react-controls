// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  dialogTitleClassNames,
  FluentProvider,
  webLightTheme,
} from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PhotoAlbum } from './PhotoAlbum';
import { PhotoAlbumSSR } from './PhotoAlbumSSR';
import { SortablePhotoAlbum } from './SortablePhotoAlbum';
import type { PhotoAlbumPhoto } from './PhotoAlbum.types';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const photos: readonly PhotoAlbumPhoto[] = [
  {
    key: 'one',
    src: '/one.jpg',
    width: 1600,
    height: 900,
    alt: 'First photo',
    srcSet: [{ src: '/one-small.jpg', width: 800, height: 450 }],
  },
  { key: 'two', src: '/two.jpg', width: 900, height: 1200, alt: 'Second photo' },
  { key: 'three', src: '/three.jpg', width: 1200, height: 800, alt: 'Third photo' },
];

let root: Root | undefined;
const originalScrollIntoView = HTMLElement.prototype.scrollIntoView;

afterEach(async () => {
  if (root) {
    await React.act(async () => root?.unmount());
    root = undefined;
  }
  if (originalScrollIntoView) {
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: originalScrollIntoView,
    });
  } else {
    Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  }
  document.body.replaceChildren();
});

async function render(element: React.ReactElement): Promise<HTMLElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return host;
}

async function click(element: Element): Promise<void> {
  await React.act(async () => {
    (element as HTMLElement).click();
  });
}

describe('PhotoAlbum', () => {
  it.each(['rows', 'columns', 'masonry'] as const)('renders the %s layout', async (layout) => {
    const host = await render(
      <PhotoAlbum photos={photos} layout={layout} defaultContainerWidth={900} spacing={8} />,
    );
    const album = host.querySelector<HTMLElement>('[data-photo-album-layout]');
    expect(album?.dataset.photoAlbumLayout).toBe(layout);
    expect(album?.querySelectorAll('img')).toHaveLength(3);
    expect(album?.querySelector('img')?.getAttribute('srcset')).toContain('/one-small.jpg 800w');
  });

  it('supports custom render slots, component props, extras, and click context', async () => {
    const onClick = vi.fn();
    const host = await render(
      <PhotoAlbum
        photos={photos}
        defaultContainerWidth={900}
        onClick={onClick}
        componentsProps={{ image: { 'data-custom-image': 'true' } }}
        render={{
          image: (props) => <img {...props} data-render-image="true" />,
          extras: (_props, { index }) => <span data-extra={index} />,
        }}
      />,
    );
    const first = host.querySelector('[data-photo-index="0"] button');
    if (!first) throw new Error('First photo button not found');
    await click(first);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toMatchObject({ index: 0, photo: photos[0] });
    expect(host.querySelectorAll('[data-render-image="true"]')).toHaveLength(3);
    expect(host.querySelector('[data-custom-image="true"]')).not.toBeNull();
    expect(host.querySelectorAll('[data-extra]')).toHaveLength(3);
  });

  it('renders skeleton and empty states', async () => {
    const skeletonHost = await render(
      <PhotoAlbum photos={photos} skeleton={<div data-skeleton="true" />} />,
    );
    expect(skeletonHost.querySelector('[data-skeleton="true"]')).not.toBeNull();
    await React.act(async () => root?.unmount());
    root = undefined;
    document.body.replaceChildren();

    const emptyHost = await render(
      <PhotoAlbum photos={[]} defaultContainerWidth={900} emptyContent={<div data-empty="true" />} />,
    );
    expect(emptyHost.querySelector('[data-empty="true"]')).not.toBeNull();
  });

  it('resolves container customization before the first width measurement', async () => {
    const widths: Array<number | undefined> = [];
    const host = await render(
      <PhotoAlbum
        photos={photos}
        skeleton={<div data-skeleton="true" />}
        componentsProps={(containerWidth) => {
          widths.push(containerWidth);
          return { container: { 'data-initial-container': 'true' } };
        }}
        render={(containerWidth) => ({
          container: ({ ref, ...props }) => <div ref={ref} {...props} data-render-width={containerWidth} />,
        })}
      />,
    );
    expect(widths).toContain(undefined);
    expect(host.querySelector('[data-initial-container="true"]')).not.toBeNull();
    expect(host.querySelector('[data-skeleton="true"]')).not.toBeNull();
  });

  it('renders deterministic zero-CLS SSR variants', async () => {
    const host = await render(
      <PhotoAlbumSSR photos={photos} breakpoints={[320, 720, 1200]} />,
    );
    expect(host.querySelector('[data-photo-album-ssr="true"]')).not.toBeNull();
    expect(host.querySelectorAll('[data-photo-album-ssr-width]')).toHaveLength(3);
    expect(host.querySelectorAll('[data-photo-album-layout="rows"]')).toHaveLength(3);
  });

  it('routes optional behaviors through the unified PhotoAlbum control', async () => {
    const host = await render(
      <PhotoAlbum
        photos={photos}
        layout="masonry"
        infinite
        hasMore={false}
        loadMore={() => undefined}
        sortable
        onPhotosChange={() => undefined}
        lightbox
        defaultContainerWidth={900}
      />,
    );
    expect(host.querySelector('[data-photo-album-scroll-area="true"]')).not.toBeNull();
    expect(host.querySelector('[data-photo-album-layout="masonry"]')).not.toBeNull();
    expect(host.querySelectorAll('[data-sortable-photo-id]')).toHaveLength(3);

    await React.act(async () => root?.unmount());
    root = undefined;
    document.body.replaceChildren();

    const selectionHost = await render(
      <PhotoAlbum
        photos={photos}
        layout="columns"
        selectionMode="multiple"
        defaultSelectedPhotoIds={['one']}
        defaultContainerWidth={900}
      />,
    );
    expect(selectionHost.querySelectorAll('[data-photo-album-selector="multiple"]')).toHaveLength(3);
  });

  it.each(['rows', 'columns', 'masonry'] as const)(
    'exposes sortable semantics for every photo in the %s layout',
    async (layout) => {
      const host = await render(
        <SortablePhotoAlbum
          photos={photos}
          onPhotosChange={() => undefined}
          layout={layout}
          defaultContainerWidth={900}
        />,
      );
      expect(host.querySelectorAll('[data-sortable-photo-id]')).toHaveLength(3);
      expect(host.querySelector('[data-sortable-photo-id]')?.getAttribute('role')).toBe('button');
    },
  );
});

describe('PhotoAlbum lightbox', () => {
  it.each(['rows', 'columns', 'masonry'] as const)(
    'opens from the %s layout',
    async (layout) => {
      const host = await render(
        <PhotoAlbum
          photos={photos}
          layout={layout}
          lightbox
          defaultContainerWidth={900}
        />,
      );
      expect(host.querySelector('[data-photo-album-layout]')?.getAttribute('data-photo-album-layout')).toBe(layout);

      const first = host.querySelector('[data-photo-index="0"] button');
      if (!first) throw new Error('First photo button not found');
      await click(first);

      expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    },
  );

  it('centers the selected thumbnail when the viewer opens and the active photo changes', async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    });
    const host = await render(
      <PhotoAlbum photos={photos} lightbox defaultContainerWidth={900} />,
    );
    const third = host.querySelector('[data-photo-index="2"] button');
    if (!third) throw new Error('Third photo button not found');
    await click(third);

    const thirdThumbnail = document.querySelector(
      '[data-photo-album-thumbnail-index="2"]',
    );
    expect(thirdThumbnail?.getAttribute('aria-current')).toBe('true');
    expect(scrollIntoView.mock.contexts.at(-1)).toBe(thirdThumbnail);
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });

    const previous = document.querySelector('[aria-label="Previous photo"]');
    if (!previous) throw new Error('Previous photo control not found');
    await click(previous);

    const secondThumbnail = document.querySelector(
      '[data-photo-album-thumbnail-index="1"]',
    );
    expect(secondThumbnail?.getAttribute('aria-current')).toBe('true');
    expect(scrollIntoView.mock.contexts.at(-1)).toBe(secondThumbnail);
  });

  it('opens from a photo and exposes navigation, zoom, slideshow, fullscreen, and thumbnails', async () => {
    const host = await render(
      <PhotoAlbum photos={photos} lightbox defaultContainerWidth={900} />,
    );
    const first = host.querySelector('[data-photo-index="0"] button');
    if (!first) throw new Error('First photo button not found');
    await click(first);

    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(document.querySelector('[aria-label="Previous photo"]')).not.toBeNull();
    expect(document.querySelector('[aria-label="Next photo"]')).not.toBeNull();
    expect(document.querySelector('[aria-label="Zoom in"]')).not.toBeNull();
    expect(document.querySelector('[aria-label="Start slideshow"]')).not.toBeNull();
    expect(document.querySelector('[aria-label="Enter fullscreen"]')).not.toBeNull();
    expect(document.querySelectorAll('[role="listitem"]')).toHaveLength(3);

    const next = document.querySelector('[aria-label="Next photo"]');
    if (!next) throw new Error('Next photo control not found');
    await click(next);
    expect(document.querySelector('[aria-label="Photo viewer controls"]')?.textContent).toContain('2 of 3');

    const close = document.querySelector('[aria-label="Close photo viewer"]');
    if (!close) throw new Error('Close photo viewer control not found');
    const dialogAction = document.querySelector(`.${dialogTitleClassNames.action}`);
    const viewerToolbar = document.querySelector('[aria-label="Photo viewer controls"]');
    expect(dialogAction?.contains(close)).toBe(true);
    expect(viewerToolbar?.contains(close)).toBe(false);
    await click(close);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });
});
