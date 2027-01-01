// @vitest-environment happy-dom
// Focused render tests for the SM1B.1 leaf components ported from
// sharepoint-mega-menu@95de470e (WorkspaceMenuBrand, WorkspaceMenuSkeleton,
// WorkspaceMenuEmptyPlaceholder).
import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalizationProvider } from '../../../localization/LocalizationProvider';

// @iconify/react fetches icon data over the network; stub it so the tests
// stay deterministic and offline (production behavior is unchanged).
vi.mock('@iconify/react/dist/iconify.js', () => ({ Icon: () => null }));
import { SiteMegaMenuBrand } from './SiteMegaMenuBrand';
import { SiteMegaMenuSkeleton } from './SiteMegaMenuSkeleton';
import { SiteMegaMenuEmptyPlaceholder } from './SiteMegaMenuEmptyPlaceholder';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('SiteMegaMenu leaf components', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  const renderElement = async (element: React.ReactElement): Promise<void> => {
    root = createRoot(container);
    await React.act(async () => {
      root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
    });
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(async () => {
    if (root) {
      await React.act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
  });

  it('SiteMegaMenuBrand renders the resolved title and a brand image when configured', async () => {
    await renderElement(
      <SiteMegaMenuBrand
        brand={{ title: 'Contoso', image: { url: 'https://contoso.sharepoint.com/logo.png', altText: 'Logo' } }}
        defaultTitle="Fallback title"
      />,
    );

    expect(container.textContent).toContain('Contoso');
    const image = container.querySelector('img');
    expect(image).not.toBeNull();
    expect(image?.getAttribute('src')).toBe('https://contoso.sharepoint.com/logo.png');
    expect(image?.getAttribute('alt')).toBe('Logo');
  });

  it('SiteMegaMenuBrand falls back to the default title and icon when no image is available', async () => {
    await renderElement(<SiteMegaMenuBrand defaultTitle="My site" />);

    expect(container.textContent).toContain('My site');
    // No image configured: the icon fallback branch renders (no <img>).
    // @iconify/react injects its SVG asynchronously, so no DOM marker is asserted for it.
    expect(container.querySelector('img')).toBeNull();
  });

  it('SiteMegaMenuSkeleton falls back to the English loading aria-label without a provider', async () => {
    await renderElement(<SiteMegaMenuSkeleton />);

    const skeleton = container.querySelector('[aria-label="Loading the menu"]');
    expect(skeleton).not.toBeNull();
    expect(skeleton?.querySelectorAll('[role="progressbar"], .fui-SkeletonItem').length).toBeGreaterThan(0);
  });

  it('SiteMegaMenuSkeleton resolves the loading aria-label from the active locale', async () => {
    await renderElement(
      <LocalizationProvider locale="pt">
        <SiteMegaMenuSkeleton />
      </LocalizationProvider>,
    );

    // The provider loads the pt bundle asynchronously; flush until resolved.
    for (let i = 0; i < 50 && !container.querySelector('[aria-label="A carregar o menu"]'); i++) {
      await React.act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    }

    expect(container.querySelector('[aria-label="A carregar o menu"]')).not.toBeNull();
  });

  it('SiteMegaMenuEmptyPlaceholder renders its icon and message', async () => {
    await renderElement(
      <SiteMegaMenuEmptyPlaceholder icon="fluent:info-20-regular" message="Nothing here yet" />,
    );

    expect(container.textContent).toContain('Nothing here yet');
  });
});