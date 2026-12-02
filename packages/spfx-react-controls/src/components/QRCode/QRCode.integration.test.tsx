// @vitest-environment happy-dom

import * as React from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { QRCode } from './QRCode';
import type {
  QRCodeDataModulesStyle,
  QRCodeFinderPatternInnerStyle,
  QRCodeFinderPatternOuterStyle,
  QRCodeHandle,
} from './QRCode.types';
import { getQRCodeTextValue } from './qrCodeHelpers';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const DATA_STYLES: readonly QRCodeDataModulesStyle[] = [
  'square', 'square-sm', 'pinched-square', 'rounded', 'leaf', 'vertical-line',
  'horizontal-line', 'circuit-board', 'circle', 'diamond', 'star', 'heart', 'hashtag',
];
const OUTER_STYLES: readonly QRCodeFinderPatternOuterStyle[] = [
  'square', 'pinched-square', 'rounded-sm', 'rounded', 'rounded-lg', 'circle',
  'inpoint-sm', 'inpoint', 'inpoint-lg', 'outpoint-sm', 'outpoint', 'outpoint-lg',
  'leaf-sm', 'leaf', 'leaf-lg',
];
const INNER_STYLES: readonly QRCodeFinderPatternInnerStyle[] = [
  ...OUTER_STYLES, 'diamond', 'star', 'heart', 'hashtag', 'microchip',
];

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

describe('QRCode', () => {
  it('renders an accessible SVG with specification defaults and exposes its handle', async () => {
    const ref = React.createRef<QRCodeHandle>();
    const host = await render(
      <QRCode ref={ref} value="https://spteck.dev" size={192} ariaLabel="SPTeck QR" />,
    );
    const svg = host.querySelector<SVGSVGElement>('svg[role="img"]');

    expect(svg?.getAttribute('aria-label')).toBe('SPTeck QR');
    expect(svg?.getAttribute('width')).toBe('192');
    expect(svg?.getAttribute('height')).toBe('192');
    expect(svg?.querySelector('[data-testid="background"]')?.getAttribute('fill')).toBe('#FFFFFF');
    expect(svg?.querySelector('[data-testid="data-modules"]')?.getAttribute('d')).not.toBe('');
    expect(ref.current?.svg).toBe(svg);
    expect(ref.current?.download).toEqual(expect.any(Function));
  });

  it.each(DATA_STYLES)('renders the %s data-module style', async (style) => {
    const host = await render(
      <QRCode
        value={`https://spteck.dev/module/${style}`}
        level="H"
        dataModulesSettings={{ style, size: 0.9, lineWidth: 0.6 }}
      />,
    );
    const modules = host.querySelector('[data-testid="data-modules"]');
    expect(modules?.getAttribute('d')?.length).toBeGreaterThan(0);
  });

  it.each(OUTER_STYLES)('renders the %s outer finder style', async (style) => {
    const host = await render(
      <QRCode value={`outer-${style}`} level="H" finderPatternOuterSettings={{ style }} />,
    );
    expect(host.querySelectorAll('[data-testid="finder-patterns-outer"]').length).toBeGreaterThan(0);
  });

  it.each(INNER_STYLES)('renders the %s inner finder style', async (style) => {
    const host = await render(
      <QRCode value={`inner-${style}`} level="H" finderPatternInnerSettings={{ style }} />,
    );
    expect(host.querySelectorAll('[data-testid="finder-patterns-inner"]').length).toBeGreaterThan(0);
  });

  it('renders foreground/background gradients and an excavated image', async () => {
    const host = await render(
      <QRCode
        value="gradient-logo"
        level="H"
        gradient={{
          type: 'linear',
          stops: [{ offset: '0%', color: '#0f6cbd' }, { offset: '100%', color: '#6b2fb8' }],
        }}
        background={{
          type: 'radial',
          stops: [{ offset: '0%', color: '#ffffff' }, { offset: '100%', color: '#deecf9' }],
        }}
        imageSettings={{
          src: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E',
          width: 24,
          height: 24,
          excavate: true,
          opacity: 0.8,
        }}
      />,
    );

    expect(host.querySelector('linearGradient')).not.toBeNull();
    expect(host.querySelector('radialGradient')).not.toBeNull();
    expect(host.querySelectorAll('stop')).toHaveLength(4);
    expect(host.querySelector('image')?.getAttribute('opacity')).toBe('0.8');
  });

  it('supports responsive sizing, Fluent actions, copy, and action composition', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const onCopy = vi.fn();
    const host = await render(
      <QRCode
        value={['https://', 'spteck.dev']}
        size={320}
        responsive
        showActions
        downloadFormats={[]}
        onCopy={onCopy}
        renderActions={() => <button data-composed-action="true">Custom</button>}
      />,
    );

    const svg = host.querySelector<SVGSVGElement>('svg');
    expect(svg?.style.width).toBe('100%');
    expect(svg?.style.height).toBe('auto');
    expect(host.querySelector('[data-composed-action="true"]')).not.toBeNull();

    const copyButton = host.querySelector<HTMLButtonElement>('button[aria-label="Copy encoded value"]');
    if (!copyButton) throw new Error('Copy action not found');
    await React.act(async () => copyButton.click());
    expect(writeText).toHaveBeenCalledWith('https://spteck.dev');
    expect(onCopy).toHaveBeenCalledWith('https://spteck.dev');
  });
});

describe('QR code helpers', () => {
  it('combines optimized segments in their encoded order', () => {
    expect(getQRCodeTextValue(['WIFI:T:WPA;S:', 'Contoso', ';;'])).toBe('WIFI:T:WPA;S:Contoso;;');
    expect(getQRCodeTextValue('plain')).toBe('plain');
  });
});
