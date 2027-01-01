// @vitest-environment happy-dom

// SM3 targeted tests for the copy-first port of the source
// WorkspaceMenuToolsPopover (sharepoint-mega-menu@95de470e). Verifies the
// localized popover title contract, the safe-image sanitization applied to
// tool tiles and the initiallyOpen behavior.

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SiteMegaMenuToolsPopover } from './SiteMegaMenuToolsPopover';
import type { IWorkspaceMenuToolConfig } from '../models/IWorkspaceMenuToolConfig';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const safeTool: IWorkspaceMenuToolConfig = {
  id: 'tool-safe',
  title: 'Time Tracker',
  linkUrl: 'https://contoso.sharepoint.com/sites/project/SiteAssets/SitePages/time.aspx',
  imageUrl: 'https://contoso.sharepoint.com/sites/project/SiteAssets/time.png',
};

const unsafeTool: IWorkspaceMenuToolConfig = {
  id: 'tool-unsafe',
  title: 'Risky Tool',
  linkUrl: 'https://contoso.sharepoint.com/',
  // javascript: URLs must never reach the DOM as image sources.
  imageUrl: 'javascript:alert(1)',
};

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderPopover = async (
  props: Partial<React.ComponentProps<typeof SiteMegaMenuToolsPopover>> = {},
): Promise<void> => {
  root = createRoot(container!);
  await React.act(async () => {
    root!.render(
      <SiteMegaMenuToolsPopover
        trigger={<button type="button" aria-label="Tools trigger">T</button>}
        tooltipContent="Tooltip tools"
        tools={[safeTool, unsafeTool]}
        canManageTools={false}
        onItemAdd={vi.fn()}
        onItemEdit={vi.fn()}
        onItemDelete={vi.fn()}
        onItemsReorder={vi.fn()}
        initiallyOpen
        {...props}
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

describe('SiteMegaMenuToolsPopover', () => {
  it('renders the localized popover title on the surface and tiles', async () => {
    await renderPopover();

    // English default: WorkspaceMenuToolsPopoverTitle = "Company Tools".
    // Fluent renders the open PopoverSurface into a document.body portal.
    const surface = document.body.querySelector('[aria-label="Company Tools"]');
    expect(surface).not.toBeNull();
    expect(surface!.textContent).toContain('Company Tools');
    expect(surface!.textContent).toContain('Time Tracker');
    expect(surface!.textContent).toContain('Risky Tool');
  });

  it('sanitizes unsafe tool image URLs so they never reach the DOM', async () => {
    await renderPopover();

    const images = Array.from(document.body.querySelectorAll('img'));
    expect(images.some((img) => img.src.startsWith('javascript:'))).toBe(false);
    // The safe tool keeps its sanitized https image source.
    const safeImage = images.find((img) => img.src.includes('time.png'));
    expect(safeImage).toBeDefined();
  });

  it('stays closed until initiallyOpen or a trigger interaction opens it', async () => {
    root = createRoot(container!);
    await React.act(async () => {
      root!.render(
        <SiteMegaMenuToolsPopover
          trigger={<button type="button" aria-label="Tools trigger">T</button>}
          tooltipContent="Tooltip tools"
          tools={[safeTool]}
          canManageTools={false}
          onItemAdd={vi.fn()}
          onItemEdit={vi.fn()}
          onItemDelete={vi.fn()}
          onItemsReorder={vi.fn()}
        />,
      );
    });

    expect(document.body.querySelector('[aria-label="Company Tools"]')).toBeNull();
  });
});