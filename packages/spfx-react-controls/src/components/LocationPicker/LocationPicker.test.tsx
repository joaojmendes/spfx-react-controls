// @vitest-environment happy-dom

import * as React from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { LocationPicker } from './LocationPicker';
import type { ILocationGeocoder, ILocationPickerValue } from './ILocationPickerProps';

/**
 * The real map surface needs WebGL, so the tests swap it for a button that
 * reports a fixed position. Everything else (draft state, geocoding, commit and
 * cancel) runs for real.
 */
vi.mock('./LocationPickerMap', () => ({
  LocationPickerMap: ({
    onPick,
    disabled,
    bounds,
    selectedZoom,
  }: {
    onPick: (coordinates: [number, number]) => void;
    disabled?: boolean;
    bounds?: [number, number, number, number];
    selectedZoom?: number;
  }) => (
    <button
      type="button"
      data-testid="pick"
      data-bounds={bounds?.join(",")}
      data-zoom={selectedZoom}
      disabled={disabled}
      onClick={() => onPick([2.29448, 48.85837])}
    >
      pick
    </button>
  ),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) {
    await React.act(async () => root?.unmount());
    root = undefined;
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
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

const geocoder: ILocationGeocoder = {
  search: vi.fn(async () => [
    {
      id: 'paris',
      label: 'Paris, France',
      coordinates: [2.3522, 48.8566] as [number, number],
      address: { formatted: 'Paris, France', city: 'Paris' },
    },
  ]),
  reverseGeocode: vi.fn(async () => ({
    formatted: '5 Avenue Anatole France, 75007 Paris, France',
    city: 'Paris',
  })),
};

/** The popover renders into a portal on `document.body`, not inside the host. */
const openPicker = async (host: HTMLElement): Promise<void> => {
  const trigger = host.querySelector<HTMLElement>('[role="button"]');
  expect(trigger).not.toBeNull();
  await React.act(async () => {
    trigger?.click();
  });
};

describe('LocationPicker', () => {
  it('shows the placeholder when nothing is selected', async () => {
    const host = await render(<LocationPicker placeholder="Pick a spot" />);

    expect(host.textContent).toContain('Pick a spot');
  });

  it('renders the committed address on the trigger', async () => {
    const value: ILocationPickerValue = {
      coordinates: [2.29448, 48.85837],
      address: { formatted: 'Eiffel Tower, Paris', city: 'Paris' },
    };
    const host = await render(<LocationPicker value={value} />);

    expect(host.textContent).toContain('Eiffel Tower, Paris');
  });

  it('commits the picked location only after OK', async () => {
    const onChange = vi.fn();
    const host = await render(<LocationPicker geocoder={geocoder} onChange={onChange} />);

    await openPicker(host);

    const pick = document.querySelector<HTMLButtonElement>('[data-testid="pick"]');
    await React.act(async () => {
      pick?.click();
    });

    expect(onChange).not.toHaveBeenCalled();
    expect(geocoder.reverseGeocode).toHaveBeenCalledWith([2.29448, 48.85837], expect.anything());

    const ok = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'OK',
    );
    await React.act(async () => {
      ok?.click();
    });

    expect(onChange).toHaveBeenCalledWith({
      coordinates: [2.29448, 48.85837],
      address: { formatted: '5 Avenue Anatole France, 75007 Paris, France', city: 'Paris' },
      zoom: 15,
    });
  });

  it('discards the draft on Cancel', async () => {
    const onChange = vi.fn();
    const host = await render(<LocationPicker geocoder={geocoder} onChange={onChange} />);

    await openPicker(host);
    const pick = document.querySelector<HTMLButtonElement>('[data-testid="pick"]');
    await React.act(async () => {
      pick?.click();
    });

    const cancel = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'Cancel',
    );
    await React.act(async () => {
      cancel?.click();
    });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('clears the value from the trigger', async () => {
    const onChange = vi.fn();
    const value: ILocationPickerValue = {
      coordinates: [2.29448, 48.85837],
      address: { formatted: 'Eiffel Tower, Paris' },
    };
    const host = await render(<LocationPicker value={value} onChange={onChange} />);

    const clear = host.querySelector<HTMLButtonElement>('button[aria-label="Clear"]');
    await React.act(async () => {
      clear?.click();
    });

    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('reports geocoding failures through onError', async () => {
    const onError = vi.fn();
    const failing: ILocationGeocoder = {
      search: vi.fn(async () => {
        throw new Error('boom');
      }),
    };
    const host = await render(<LocationPicker geocoder={failing} onError={onError} />);

    await openPicker(host);
    const input = document.querySelector<HTMLInputElement>('input');
    expect(input).not.toBeNull();

    await React.act(async () => {
      if (input) {
        const setter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        )?.set;
        setter?.call(input, 'Paris');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    await React.act(async () => {
      input?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });

    expect(onError).toHaveBeenCalled();
  });

  it('searches as the user types and frames the selected result', async () => {
    const search = vi.fn(async (query: string) => [
      {
        id: 'lisbon',
        label: `${query}, Portugal`,
        coordinates: [-9.1393, 38.7223] as [number, number],
        bbox: [-9.3, 38.6, -8.9, 38.9] as [
          number,
          number,
          number,
          number,
        ],
        zoom: 9,
        address: {
          formatted: 'Lisbon, Portugal',
          city: 'Lisbon',
          country: 'Portugal',
        },
      },
    ]);
    const onChange = vi.fn();
    const host = await render(
      <LocationPicker
        geocoder={{ search }}
        searchDebounceMs={0}
        onChange={onChange}
      />,
    );

    await openPicker(host);
    const input = document.querySelector<HTMLInputElement>('input');
    await React.act(async () => {
      if (input) {
        const setter = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        )?.set;
        setter?.call(input, 'Lisbon');
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 5));
      }
    });

    expect(search).toHaveBeenCalledWith('Lisbon', expect.anything());
    const suggestion = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'Lisbon, Portugal',
    );
    await React.act(async () => {
      suggestion?.click();
    });

    const pick = document.querySelector<HTMLButtonElement>('[data-testid="pick"]');
    expect(pick?.dataset.bounds).toBe('-9.3,38.6,-8.9,38.9');
    expect(pick?.dataset.zoom).toBe('9');

    const ok = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'OK',
    );
    await React.act(async () => {
      ok?.click();
    });

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        coordinates: [-9.1393, 38.7223],
        zoom: 9,
      }),
    );
  });

  it('matches the trigger width unless popoverWidth is explicit', async () => {
    const defaultHost = await render(<LocationPicker />);
    await openPicker(defaultHost);

    const defaultSurface = document.querySelector<HTMLElement>(
      '[data-location-picker-surface]',
    );
    expect(defaultSurface?.style.width).toBe('');

    await React.act(async () => root?.unmount());
    root = undefined;
    document.body.replaceChildren();

    const customHost = await render(
      <LocationPicker popoverWidth={560} />,
    );
    await openPicker(customHost);

    const customSurface = document.querySelector<HTMLElement>(
      '[data-location-picker-surface]',
    );
    expect(customSurface?.style.width).toBe('560px');
  });
});
