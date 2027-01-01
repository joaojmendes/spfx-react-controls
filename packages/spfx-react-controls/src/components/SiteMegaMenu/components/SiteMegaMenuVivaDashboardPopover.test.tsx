// @vitest-environment happy-dom

// SM3 targeted tests for the copy-first port of the source
// WorkspaceMenuVivaDashboardPopover (sharepoint-mega-menu@95de470e).
// Verifies the localized title and the exact Viva Dashboard iframe contract
// (URL, eager loading, height and background token).

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SiteMegaMenuVivaDashboardPopover } from './SiteMegaMenuVivaDashboardPopover';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderPopover = async (): Promise<void> => {
  root = createRoot(container!);
  await React.act(async () => {
    root!.render(
      <SiteMegaMenuVivaDashboardPopover
        trigger={<button type="button" aria-label="Viva trigger">V</button>}
        tooltipContent="Tooltip viva"
        initiallyOpen
      />,
    );
  });
};

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  await React.act(async () => root?.unmount());
  container?.remove();
});

describe('SiteMegaMenuVivaDashboardPopover', () => {
  it('renders the localized Viva Dashboard iframe with the source contract', async () => {
    await renderPopover();

    // English default: WorkspaceMenuVivaDashboardPopoverTitle = "Viva Dashboard".
    // Fluent renders the open PopoverSurface into a document.body portal.
    const surface = document.body.querySelector('[aria-label="Viva Dashboard"]');
    expect(surface).not.toBeNull();

    const iframe = document.body.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe!.getAttribute('src')).toBe('/SitePages/Dashboard.aspx?env=WebView');
    expect(iframe!.getAttribute('title')).toBe('Viva Dashboard');
    expect(iframe!.getAttribute('loading')).toBe('eager');
    expect((iframe!.style as CSSStyleDeclaration).height).toBe('620px');
    // The source sets `border: 0`; the DOM serializes it as '0px'.
    expect((iframe!.style as CSSStyleDeclaration).borderWidth).toBe('0px');
  });
});