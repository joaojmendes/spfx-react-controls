// @vitest-environment happy-dom

import * as React from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { DocumentRegular } from '@fluentui/react-icons';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Placeholder } from './Placeholder';
import type { IPlaceholderProps } from './IPlaceholderProps';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>{element}</FluentProvider>,
    );
  });
  return host;
}

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
});

async function render(props: Partial<IPlaceholderProps> = {}): Promise<HTMLDivElement> {
  return mount(
    <Placeholder
      iconText="Configure your web part"
      description="Please configure the web part."
      {...props}
    />,
  );
}

describe('Placeholder', () => {
  it('renders the heading, the description and a default configure button', async () => {
    const host = await render({ onConfigure: vi.fn() });

    expect(host.textContent).toContain('Configure your web part');
    expect(host.textContent).toContain('Please configure the web part.');
    const button = host.querySelector('button');
    expect(button?.textContent).toContain('Configure');
    expect(host.querySelector('svg')).not.toBeNull();
  });

  it('renders without a button when no configure action is provided', async () => {
    const host = await render();
    expect(host.querySelector('button')).toBeNull();
  });

  it('renders a custom button label when provided', async () => {
    const host = await render({ buttonLabel: 'Open settings' });
    expect(host.querySelector('button')?.textContent).toContain('Open settings');
  });

  it('invokes onConfigure when the button is clicked', async () => {
    const onConfigure = vi.fn();
    const host = await render({ onConfigure });
    const button = host.querySelector('button');
    expect(button).not.toBeNull();
    await React.act(async () => {
      button?.click();
    });
    expect(onConfigure).toHaveBeenCalledTimes(1);
  });

  it('hides the button when hideButton is set', async () => {
    const host = await render({ hideButton: true, onConfigure: vi.fn() });
    expect(host.querySelector('button')).toBeNull();
  });

  it('resolves a PnP-style iconName to a Fluent icon', async () => {
    const host = await render({ iconName: 'Page' });
    expect(host.querySelector('svg')).not.toBeNull();
  });

  it('prefers a custom icon element over iconName', async () => {
    const host = await render({ iconName: 'Edit', icon: <DocumentRegular data-testid="custom-icon" /> });
    expect(host.querySelector('svg[data-testid="custom-icon"]')).not.toBeNull();
  });

  it('renders the badge and the footer slots', async () => {
    const host = await render({
      badge: 'Beta',
      footer: <button type="button">Secondary</button>,
    });
    expect(host.textContent).toContain('Beta');
    expect(host.textContent).toContain('Secondary');
  });

  it('renders extra children inside the content zone', async () => {
    const host = await render({ children: <span data-testid="extra">Extra</span> });
    expect(host.querySelector('[data-testid="extra"]')?.textContent).toBe('Extra');
  });

  it('exposes the variant and size as data attributes', async () => {
    const host = await render({ variant: 'centered', size: 'large' });
    const root = host.querySelector('[data-variant]');
    expect(root?.getAttribute('data-variant')).toBe('centered');
    expect(root?.getAttribute('data-size')).toBe('large');
  });

  it('applies the contentClassName to the content zone', async () => {
    const host = await render({ contentClassName: 'my-content-zone' });
    expect(host.querySelector('.my-content-zone')).not.toBeNull();
  });
});
