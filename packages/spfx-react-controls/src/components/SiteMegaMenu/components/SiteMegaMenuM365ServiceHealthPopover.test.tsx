// @vitest-environment happy-dom

// SM3 targeted tests for the copy-first port of the source
// WorkspaceMenuM365ServiceHealthPopover (sharepoint-mega-menu@95de470e).
// The heavy widget module is stubbed so this suite pins the popover seam:
// localized title, high z-index surface and the exact widget props
// (DEFAULT settings, theme, showSummary=false, no context).

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { webLightTheme } from '@fluentui/react-components';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS,
  type IM365ServiceHealthWidgetProps,
} from '../serviceHealth/IM365ServiceHealthWidget';
import { SiteMegaMenuM365ServiceHealthPopover } from './SiteMegaMenuM365ServiceHealthPopover';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const widgetProbe = vi.hoisted(() => ({
  props: undefined as IM365ServiceHealthWidgetProps | undefined,
}));

vi.mock('../serviceHealth/M365ServiceHealthWidget', async () => {
  const { createElement } = await import('react');
  return {
    M365ServiceHealthWidget: (props: IM365ServiceHealthWidgetProps) => {
      widgetProbe.props = props;
      return createElement('div', null, 'Stubbed service health widget');
    },
  };
});

let root: Root | undefined;
let container: HTMLElement | undefined;

const renderPopover = async (): Promise<void> => {
  root = createRoot(container!);
  await React.act(async () => {
    root!.render(
      <SiteMegaMenuM365ServiceHealthPopover
        trigger={<button type="button" aria-label="Health trigger">H</button>}
        tooltipContent="Tooltip health"
        theme={webLightTheme}
        initiallyOpen
      />,
    );
  });
};

beforeEach(() => {
  widgetProbe.props = undefined;
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(async () => {
  await React.act(async () => root?.unmount());
  container?.remove();
});

describe('SiteMegaMenuM365ServiceHealthPopover', () => {
  it('renders the localized title on a high z-index surface', async () => {
    await renderPopover();

    // English default: WorkspaceMenuM365ServiceHealthPopoverTitle = "M365 Service Health".
    // Fluent renders the open PopoverSurface into a document.body portal.
    const surface = document.body.querySelector('[aria-label="M365 Service Health"]');
    expect(surface).not.toBeNull();
    expect((surface as HTMLElement).style.zIndex).toBe('1000000');
    expect(surface!.textContent).toContain('Stubbed service health widget');
  });

  it('passes the DEFAULT settings, theme and showSummary=false to the widget', async () => {
    await renderPopover();

    expect(widgetProbe.props).toBeDefined();
    expect(widgetProbe.props!.settings).toEqual(
      DEFAULT_M365_SERVICE_HEALTH_WIDGET_SETTINGS as unknown as Record<string, unknown>,
    );
    expect(widgetProbe.props!.theme).toBe(webLightTheme);
    expect(widgetProbe.props!.showSummary).toBe(false);
    // The applicationContext removal means no context prop is forwarded.
    expect((widgetProbe.props as unknown as Record<string, unknown>).context).toBeUndefined();
  });
});