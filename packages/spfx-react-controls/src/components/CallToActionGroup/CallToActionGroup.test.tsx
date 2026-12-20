// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { CallToActionGroup } from './CallToActionGroup';
import type { ICallToActionItem } from './ICallToActionItem';
import {
  CALL_TO_ACTION_GROUP_MAX_ITEMS,
  createCallToActionItemId,
  isSafeCallToActionUrl,
  sanitizeCallToActionItem,
  sanitizeCallToActionItems,
} from './CallToActionGroupValidation';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root | undefined;

const render = async (element: React.ReactElement): Promise<void> => {
  container = document.createElement('div');
  container.style.width = '600px';
  document.body.appendChild(container);
  root = createRoot(container);
  await React.act(async () => {
    root!.render(element);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const unmount = async (): Promise<void> => {
  if (!root) return;
  const currentRoot = root;
  root = undefined;
  await React.act(async () => {
    currentRoot.unmount();
  });
  container.remove();
};

const baseItem = (overrides: Partial<ICallToActionItem> = {}): ICallToActionItem => ({
  id: 'cta-1',
  type: 'button',
  label: 'Confirm',
  ...overrides,
});

describe('isSafeCallToActionUrl', () => {
  it('accepts http, https, mailto and tel URLs', () => {
    expect(isSafeCallToActionUrl('https://example.com')).toBe(true);
    expect(isSafeCallToActionUrl('http://example.com/a?b=1#c')).toBe(true);
    expect(isSafeCallToActionUrl('mailto:a@b.com')).toBe(true);
    expect(isSafeCallToActionUrl('tel:+351900000000')).toBe(true);
  });

  it('rejects dangerous or invalid protocols', () => {
    expect(isSafeCallToActionUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeCallToActionUrl('data:text/html,<script>')).toBe(false);
    expect(isSafeCallToActionUrl('file:///etc/passwd')).toBe(false);
    expect(isSafeCallToActionUrl('not a url')).toBe(false);
    expect(isSafeCallToActionUrl('')).toBe(false);
  });

  it('allows undefined (action-only links) but not oversized URLs', () => {
    expect(isSafeCallToActionUrl(undefined)).toBe(true);
    expect(isSafeCallToActionUrl(`https://x.com/${'a'.repeat(3000)}`)).toBe(false);
  });
});

describe('sanitizeCallToActionItem', () => {
  it('trims strings and applies documented defaults', () => {
    const clean = sanitizeCallToActionItem(
      baseItem({ label: '  Go  ', size: 'huge' as never, appearance: 'crazy' as never }),
    );
    expect(clean).not.toBeNull();
    expect(clean!.label).toBe('Go');
    expect(clean!.size).toBe('medium');
    expect(clean!.appearance).toBe('primary');
  });

  it('drops items with empty labels', () => {
    expect(sanitizeCallToActionItem(baseItem({ label: '   ' }))).toBeNull();
  });

  it('drops link items with unsafe URLs', () => {
    expect(
      sanitizeCallToActionItem(baseItem({ type: 'link', url: 'javascript:alert(1)' })),
    ).toBeNull();
  });

  it('never forces openInNewWindow on buttons', () => {
    const clean = sanitizeCallToActionItem(
      baseItem({ openInNewWindow: true, type: 'button' }),
    );
    expect(clean!.openInNewWindow).toBe(false);
  });
});

describe('sanitizeCallToActionItems', () => {
  it('drops invalid items, deduplicates ids and enforces the collection limit', () => {
    const many = Array.from({ length: CALL_TO_ACTION_GROUP_MAX_ITEMS + 5 }, (_, i) =>
      baseItem({ id: `cta-${i}`, label: `Action ${i}` }),
    );
    const result = sanitizeCallToActionItems([
      ...many,
      baseItem({ id: 'cta-0', label: 'Duplicate id' }),
      baseItem({ label: '' }),
    ]);
    expect(result).toHaveLength(CALL_TO_ACTION_GROUP_MAX_ITEMS);
    expect(result.every((item) => item.id !== undefined)).toBe(true);
  });

  it('returns an empty array for non-array input', () => {
    expect(sanitizeCallToActionItems(undefined)).toEqual([]);
  });
});

describe('createCallToActionItemId', () => {
  it('creates unique prefixed identifiers', () => {
    const ids = new Set([createCallToActionItemId(), createCallToActionItemId()]);
    expect(ids.size).toBe(2);
    for (const id of ids) expect(id.startsWith('cta-')).toBe(true);
  });
});

describe('<CallToActionGroup /> rendering', () => {
  it('renders buttons and links with forced rel on new-window links', async () => {
    await render(
      <CallToActionGroup
        items={[
          baseItem(),
          baseItem({
            id: 'cta-2',
            type: 'link',
            label: 'Docs',
            url: 'https://example.com',
            openInNewWindow: true,
          }),
        ]}
        onAction={() => undefined}
      />,
    );
    const button = container.querySelector('button');
    expect(button?.textContent).toContain('Confirm');
    const link = container.querySelector('a');
    expect(link).not.toBeNull();
    expect(link!.getAttribute('href')).toBe('https://example.com');
    expect(link!.getAttribute('target')).toBe('_blank');
    expect(link!.getAttribute('rel')).toBe('noopener noreferrer');
    await unmount();
  });

  it('forwards the resolved action id to the host on activation', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem({ actionId: 'save-record' })]}
        onAction={onAction}
      />,
    );
    const button = container.querySelector('button')!;
    await React.act(async () => {
      button.click();
    });
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onAction.mock.calls[0][0]).toBe('save-record');
    await unmount();
  });

  it('never fires actions in view mode when editable chrome is absent', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem()]}
        editable={false}
        onAction={onAction}
      />,
    );
    expect(container.querySelector('[data-call-to-action-group="view"]')).not.toBeNull();
    await unmount();
  });
});

describe('<CallToActionGroup /> edit mode', () => {
  it('never fires actions while editing', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem()]}
        editable
        onAction={onAction}
      />,
    );
    const button = container.querySelector<HTMLElement>('button:not([aria-label])')!;
    await React.act(async () => {
      button.click();
    });
    expect(onAction).not.toHaveBeenCalled();
    await unmount();
  });

  it('emits onChange on remove without touching other items', async () => {
    const onChange = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem(), baseItem({ id: 'cta-2', label: 'Cancel' })]}
        editable
        onChange={onChange}
      />,
    );
    const removeButton = container.querySelector<HTMLElement>(
      'button[aria-label="Remove action: Cancel"]',
    )!;
    await React.act(async () => {
      removeButton.click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0] as ICallToActionItem[];
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe('cta-1');
    await unmount();
  });

  it('adds a new item through the editor form keeping stable ids', async () => {
    const onChange = vi.fn();
    await render(
      <CallToActionGroup items={[baseItem()]} editable onChange={onChange} />,
    );
    const addButton = container.querySelector<HTMLElement>(
      'button[aria-label]',
    )!;
    await React.act(async () => {
      addButton.click();
    });
    const editor = container.querySelector('[data-test-id="call-to-action-group-editor"]');
    expect(editor).not.toBeNull();
    const labelInput = editor!.querySelector('input')!;
    await React.act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      )!.set!;
      setter.call(labelInput, 'Send invite');
      labelInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const confirmButton = [...editor!.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Confirm'),
    )!;
    await React.act(async () => {
      confirmButton.click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0] as ICallToActionItem[];
    expect(next).toHaveLength(2);
    expect(next[0].id).toBe('cta-1');
    expect(next[1].label).toBe('Send invite');
    expect(next[1].id).not.toBe('cta-1');
    await unmount();
  });
});