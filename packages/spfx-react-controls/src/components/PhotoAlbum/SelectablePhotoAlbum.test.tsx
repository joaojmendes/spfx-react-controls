// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SelectablePhotoAlbum } from './SelectablePhotoAlbum';
import type { PhotoAlbumPhoto } from './PhotoAlbum.types';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const photos: readonly PhotoAlbumPhoto[] = [
  { key: 'one', src: '/one.jpg', width: 1600, height: 900, alt: 'First photo' },
  { key: 'two', src: '/two.jpg', width: 900, height: 1200, alt: 'Second photo' },
  { key: 'three', src: '/three.jpg', width: 1200, height: 800, alt: 'Third photo' },
];

let root: Root | undefined;

afterEach(async () => {
  if (root) {
    await React.act(async () => root?.unmount());
    root = undefined;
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

describe('SelectablePhotoAlbum', () => {
  it('renders one circular multiple selector per photo and toggles independently', async () => {
    const onSelectionChange = vi.fn();
    const host = await render(
      <SelectablePhotoAlbum
        photos={photos}
        defaultContainerWidth={900}
        defaultSelectedPhotoIds={['one']}
        onSelectionChange={onSelectionChange}
      />,
    );
    const selectors = host.querySelectorAll<HTMLInputElement>(
      'input[data-photo-album-selector="multiple"]',
    );
    expect(selectors).toHaveLength(3);
    expect(host.querySelector('[data-photo-album-selection-frame]')).toBeNull();
    expect(selectors[0].checked).toBe(true);
    expect(selectors[1].checked).toBe(false);

    await click(selectors[1]);
    expect(selectors[0].checked).toBe(true);
    expect(selectors[1].checked).toBe(true);
    expect(onSelectionChange.mock.calls[0][0]).toEqual(['one', 'two']);
    expect(onSelectionChange.mock.calls[0][1]).toMatchObject({
      mode: 'multiple',
      photoId: 'two',
      selected: true,
    });

    await click(selectors[0]);
    expect(selectors[0].checked).toBe(false);
    expect(selectors[1].checked).toBe(true);
    expect(onSelectionChange.mock.calls[1][0]).toEqual(['two']);
  });

  it('keeps only the compact Fluent selector without a decorative container', async () => {
    const host = await render(
      <SelectablePhotoAlbum photos={photos} defaultContainerWidth={900} />,
    );
    const selector = host.querySelector<HTMLInputElement>(
      'input[data-photo-album-selector="multiple"]',
    );
    const control = selector?.parentElement;
    const indicator = selector?.nextElementSibling;
    if (!control || !indicator) {
      throw new Error('Expected a rendered selection control');
    }

    const controlStyle = window.getComputedStyle(control);
    const indicatorStyle = window.getComputedStyle(indicator);
    expect(controlStyle.paddingTop).toBe('0px');
    expect(controlStyle.paddingRight).toBe('0px');
    expect(controlStyle.boxShadow).toBe('none');
    expect(indicatorStyle.width).toBe('24px');
    expect(indicatorStyle.height).toBe('24px');
    expect(indicatorStyle.marginTop).toBe('0px');
    expect(indicatorStyle.marginRight).toBe('0px');
  });

  it('enforces exactly one selected radio in single mode', async () => {
    const onSelectionChange = vi.fn();
    const host = await render(
      <SelectablePhotoAlbum
        photos={photos}
        selectionMode="single"
        defaultSelectedPhotoIds={['one', 'two']}
        onSelectionChange={onSelectionChange}
        defaultContainerWidth={900}
      />,
    );
    const selectors = host.querySelectorAll<HTMLInputElement>(
      'input[data-photo-album-selector="single"]',
    );
    expect(selectors).toHaveLength(3);
    expect(selectors[0].checked).toBe(true);
    expect(selectors[1].checked).toBe(false);
    expect(selectors[0].name).toBe(selectors[1].name);

    await click(selectors[1]);
    expect(selectors[0].checked).toBe(false);
    expect(selectors[1].checked).toBe(true);
    expect(onSelectionChange.mock.calls[0][0]).toEqual(['two']);
    expect(onSelectionChange.mock.calls[0][1]).toMatchObject({
      mode: 'single',
      photoId: 'two',
      selected: true,
    });
  });

  it('supports controlled selection without mutating the rendered value', async () => {
    const onSelectionChange = vi.fn();
    const host = await render(
      <SelectablePhotoAlbum
        photos={photos}
        selectedPhotoIds={['one']}
        onSelectionChange={onSelectionChange}
        defaultContainerWidth={900}
      />,
    );
    const selectors = host.querySelectorAll<HTMLInputElement>(
      'input[data-photo-album-selector="multiple"]',
    );
    await click(selectors[1]);

    expect(onSelectionChange.mock.calls[0][0]).toEqual(['one', 'two']);
    expect(selectors[0].checked).toBe(true);
    expect(selectors[1].checked).toBe(false);
  });

  it('keeps selection controls outside the clickable photo and preserves custom extras', async () => {
    const onClick = vi.fn();
    const host = await render(
      <SelectablePhotoAlbum
        photos={photos}
        onClick={onClick}
        defaultContainerWidth={900}
        render={{ extras: (_props, { index }) => <span data-extra={index} /> }}
      />,
    );
    const firstPhoto = host.querySelector('[data-photo-index="0"]');
    const selector = firstPhoto?.querySelector('input[data-photo-album-selector]');
    const photoButton = firstPhoto?.querySelector(':scope > button');
    if (!selector || !photoButton) {
      throw new Error('Expected photo interaction controls');
    }

    expect(firstPhoto?.querySelector('button input')).toBeNull();
    expect(host.querySelectorAll('[data-extra]')).toHaveLength(3);
    await click(selector);
    expect(onClick).not.toHaveBeenCalled();
    await click(photoButton);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disables all selectors while leaving photos visible', async () => {
    const host = await render(
      <SelectablePhotoAlbum
        photos={photos}
        selectionDisabled
        defaultContainerWidth={900}
      />,
    );
    const selectors = host.querySelectorAll<HTMLInputElement>('[data-photo-album-selector]');
    expect(selectors).toHaveLength(3);
    expect(Array.from(selectors).every((selector) => selector.disabled)).toBe(true);
    expect(host.querySelectorAll('img')).toHaveLength(3);
  });
});
