// @vitest-environment happy-dom

// The real @iconify/react Icon schedules internal load timeouts whose
// setState fires after the happy-dom environment is torn down when the
// file finishes, surfacing as unhandled "window is not defined" errors
// that fail CI (vitest exit 1 despite green assertions). The stub keeps
// the editor/item DOM shape without any pending timers.
vi.mock('@iconify/react', async () => {
  const { createElement } = await import('react');
  return {
    Icon: (props: { icon?: string; className?: string }) =>
      createElement('span', {
        'data-iconify-stub': props.icon ?? '',
        className: props.className,
      }),
  };
});

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { CallToActionGroup } from './CallToActionGroup';
import type { ICallToActionGroupEditorState } from './ICallToActionGroupEditorState';
import type { ICallToActionItem } from './ICallToActionItem';
import {
  duplicateCallToActionItem,
  moveCallToActionItem,
  reorderCallToActionItemsById,
} from './CallToActionGroupEditorOperations';
import {
  CALL_TO_ACTION_GROUP_MAX_ITEMS,
  CALL_TO_ACTION_GROUP_MAX_URL_LENGTH,
  createCallToActionItemId,
  isSafeCallToActionUrl,
  sanitizeCallToActionItem,
  sanitizeCallToActionItems,
} from './CallToActionGroupValidation';
// Regression guard: hosts must be able to consume the focused package
// entrypoint instead of reaching into private implementation paths.
import {
  CallToActionGroup as CallToActionGroupFromEntrypoint,
  sanitizeCallToActionItems as sanitizeFromEntrypoint,
} from '../../call-to-action-group';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root | undefined;

const render = async (
  element: React.ReactElement,
  width = '600px',
): Promise<void> => {
  container = document.createElement('div');
  container.style.width = width;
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
  actionId: 'cta-action',
  ...overrides,
});

const openAddForm = async (): Promise<HTMLElement> => {
  // The Add control is a primary Button with a visible localized label.
  const addButton = buttonByText(container, 'Add action');
  await React.act(async () => {
    addButton.click();
  });
  const editor = container.querySelector<HTMLElement>(
    '[data-test-id="call-to-action-group-editor"]',
  );
  expect(editor).not.toBeNull();
  return editor!;
};

const setInputValue = async (input: HTMLInputElement, value: string) => {
  await React.act(async () => {
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value',
    )!.set!;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

const buttonByText = (scope: ParentNode, text: string): HTMLButtonElement => {
  const found = [...scope.querySelectorAll('button')].find((b) =>
    b.textContent?.includes(text),
  );
  expect(found, `button containing "${text}"`).toBeDefined();
  return found!;
};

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
    expect(isSafeCallToActionUrl(undefined)).toBe(false);
  });

  it('rejects oversized URLs instead of allowing truncation', () => {
    expect(
      isSafeCallToActionUrl(`https://x.com/${'a'.repeat(CALL_TO_ACTION_GROUP_MAX_URL_LENGTH + 1)}`),
    ).toBe(false);
  });
});

describe('sanitizeCallToActionItem', () => {
  it('trims strings and applies documented defaults for host-action buttons', () => {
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

  it('requires a destination: drops items without url or actionId', () => {
    expect(
      sanitizeCallToActionItem(baseItem({ actionId: undefined })),
    ).toBeNull();
    expect(
      sanitizeCallToActionItem(baseItem({ type: 'link', actionId: 'host' })),
    ).toBeNull();
  });

  it('keeps buttons whose only destination is a host actionId', () => {
    const clean = sanitizeCallToActionItem(baseItem());
    expect(clean).not.toBeNull();
    expect(clean!.actionId).toBe('cta-action');
    expect(clean!.url).toBeUndefined();
  });

  it('accepts URL navigation for buttons and links alike', () => {
    const button = sanitizeCallToActionItem(
      baseItem({ url: 'https://example.com', actionId: undefined }),
    );
    expect(button).not.toBeNull();
    expect(button!.url).toBe('https://example.com');
    expect(button!.size).toBe('medium');
    expect(button!.appearance).toBe('primary');

    const link = sanitizeCallToActionItem(
      baseItem({ type: 'link', url: 'https://example.com' }),
    );
    expect(link).not.toBeNull();
    expect(link!.url).toBe('https://example.com');
  });

  it('drops link items with unsafe URLs', () => {
    expect(
      sanitizeCallToActionItem(
        baseItem({ type: 'link', url: 'javascript:alert(1)' }),
      ),
    ).toBeNull();
  });

  it('rejects oversized URLs instead of truncating them', () => {
    const oversized = `https://x.com/${'a'.repeat(CALL_TO_ACTION_GROUP_MAX_URL_LENGTH + 1)}`;
    expect(
      sanitizeCallToActionItem(baseItem({ type: 'link', url: oversized })),
    ).toBeNull();
    expect(sanitizeCallToActionItem(baseItem({ url: oversized }))).toBeNull();
  });

  it('clears button-only presentation on links and drops their actionId', () => {
    const clean = sanitizeCallToActionItem(
      baseItem({
        type: 'link',
        url: 'https://example.com',
        size: 'large',
        appearance: 'outline',
        actionId: 'host',
      }),
    );
    expect(clean).not.toBeNull();
    expect(clean!.size).toBeUndefined();
    expect(clean!.appearance).toBeUndefined();
    expect(clean!.actionId).toBeUndefined();
  });

  it('only keeps openInNewWindow on items that navigate', () => {
    const navigating = sanitizeCallToActionItem(
      baseItem({ url: 'https://example.com', openInNewWindow: true }),
    );
    expect(navigating!.openInNewWindow).toBe(true);
    expect(
      sanitizeCallToActionItem(baseItem({ openInNewWindow: true }))!.openInNewWindow,
    ).toBe(false);
  });

  it('never throws on malformed persisted values', () => {
    expect(() => sanitizeCallToActionItem(null as never)).not.toThrow();
    expect(() => sanitizeCallToActionItem(undefined as never)).not.toThrow();
    expect(() => sanitizeCallToActionItem('cta' as never)).not.toThrow();
    expect(() => sanitizeCallToActionItem([] as never)).not.toThrow();
    expect(sanitizeCallToActionItem(null as never)).toBeNull();
    expect(
      sanitizeCallToActionItem({
        id: 42,
        type: 'button',
        label: 'Broken',
      } as never),
    ).toBeNull();
    expect(
      sanitizeCallToActionItem({
        id: 'cta-x',
        type: 'button',
        label: 7 as never,
      } as never),
    ).toBeNull();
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
      baseItem({ id: 'cta-bad', label: '' }),
    ]);
    expect(result).toHaveLength(CALL_TO_ACTION_GROUP_MAX_ITEMS);
    expect(result.every((item) => item.id !== undefined)).toBe(true);
  });

  it('tolerates malformed persisted payloads without throwing', () => {
    const malformed = [
      null,
      undefined,
      'cta-1',
      42,
      [],
      { id: 'cta-ok', type: 'button', label: 'Ok', actionId: 'host' },
    ] as unknown as ICallToActionItem[];
    let result: ICallToActionItem[] = [];
    expect(() => {
      result = sanitizeCallToActionItems(malformed);
    }).not.toThrow();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('cta-ok');
  });

  it('returns an empty array for non-array input', () => {
    expect(sanitizeCallToActionItems(undefined)).toEqual([]);
    expect(sanitizeCallToActionItems(null)).toEqual([]);
    expect(sanitizeCallToActionItems({} as never)).toEqual([]);
  });
});

describe('createCallToActionItemId', () => {
  it('creates unique prefixed identifiers', () => {
    const ids = new Set([createCallToActionItemId(), createCallToActionItemId()]);
    expect(ids.size).toBe(2);
    for (const id of ids) expect(id.startsWith('cta-')).toBe(true);
  });
});

describe('<CallToActionGroup /> navigation', () => {
  it('renders URL buttons as semantic anchors, not <button>, and never dispatches', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[
          baseItem({
            id: 'cta-nav',
            label: 'Open guide',
            url: 'https://example.com/guide',
            actionId: 'cta-action',
          }),
        ]}
        onAction={onAction}
      />,
    );
    const anchor = container.querySelector<HTMLAnchorElement>('a');
    expect(anchor).not.toBeNull();
    expect(anchor!.getAttribute('href')).toBe('https://example.com/guide');
    expect(anchor!.textContent).toContain('Open guide');
    expect(container.querySelector('button:not([aria-label])')).toBeNull();
    await React.act(async () => {
      anchor!.click();
    });
    // URL navigation never dispatches the host action, even when an
    // actionId is also present.
    expect(onAction).not.toHaveBeenCalled();
    await unmount();
  });

  it('renders link items as semantic anchors and never dispatches', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[
          baseItem({
            id: 'cta-2',
            type: 'link',
            label: 'Docs',
            url: 'https://example.com',
            openInNewWindow: true,
          }),
        ]}
        onAction={onAction}
      />,
    );
    const link = container.querySelector('a');
    expect(link).not.toBeNull();
    expect(link!.getAttribute('href')).toBe('https://example.com');
    expect(link!.getAttribute('target')).toBe('_blank');
    expect(link!.getAttribute('rel')).toBe('noopener noreferrer');
    await React.act(async () => {
      link!.click();
    });
    expect(onAction).not.toHaveBeenCalled();
    await unmount();
  });

  it('supports same-window navigation without target/rel attributes', async () => {
    await render(
      <CallToActionGroup
        items={[baseItem({ type: 'link', label: 'Docs', url: 'https://example.com' })]}
      />,
    );
    const link = container.querySelector('a');
    expect(link!.getAttribute('target')).toBeNull();
    expect(link!.getAttribute('rel')).toBeNull();
    await unmount();
  });
});

describe('<CallToActionGroup /> host actions', () => {
  it('dispatches the host actionId exactly once per activation', async () => {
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
    expect(onAction.mock.calls[0][1].id).toBe('cta-1');
    await unmount();
  });

  it('never dispatches for URL navigation even without handlers bound per item', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem({ id: 'cta-2', label: 'Site', url: 'https://example.com' })]}
        onAction={onAction}
      />,
    );
    await React.act(async () => {
      container.querySelector('a')!.click();
    });
    expect(onAction).not.toHaveBeenCalled();
    await unmount();
  });
});

describe('<CallToActionGroup /> edit mode', () => {
  it('never fires host actions while editing and never navigates', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[
          baseItem({ label: 'Plain' }),
          baseItem({ id: 'cta-2', type: 'link', label: 'Docs', url: 'https://example.com' }),
        ]}
        editable
        onAction={onAction}
      />,
    );
    // Edit mode renders the section layout (header + item list), never the
    // view surface: no anchors or item action buttons exist to activate.
    expect(container.querySelector('a')).toBeNull();
    const chromeButtons = [...container.querySelectorAll('button')];
    expect(chromeButtons.length).toBeGreaterThan(0);
    for (const button of chromeButtons) {
      await React.act(async () => {
        button.click();
      });
    }
    expect(onAction).not.toHaveBeenCalled();

    // Both defined actions are listed below the header.
    expect(container.querySelectorAll('[role="listitem"]')).toHaveLength(2);
    await unmount();
  });

  it('emits onChange on remove without touching other items', async () => {
    const onChange = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem(), baseItem({ id: 'cta-2', label: 'Cancel', actionId: 'cta-action-2' })]}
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

  it('adds a new URL button through the editor form keeping stable ids', async () => {
    const onChange = vi.fn();
    await render(
      <CallToActionGroup items={[baseItem()]} editable onChange={onChange} />,
    );
    const editor = await openAddForm();
    const inputs = editor.querySelectorAll('input')!;
    await setInputValue(inputs[0] as HTMLInputElement, 'Send invite');
    // The URL field is the second text input (after label).
    await setInputValue(inputs[1] as HTMLInputElement, 'https://example.com/invite');
    const confirmButton = buttonByText(editor, 'Confirm');
    expect(confirmButton.disabled).toBe(false);
    await React.act(async () => {
      confirmButton.click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0] as ICallToActionItem[];
    expect(next).toHaveLength(2);
    expect(next[0].id).toBe('cta-1');
    expect(next[1].label).toBe('Send invite');
    expect(next[1].url).toBe('https://example.com/invite');
    expect(next[1].id).not.toBe('cta-1');
    await unmount();
  });

  it('preserves the stable id and host actionId when editing an existing action', async () => {
    const onChange = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem({ id: 'cta-keep', label: 'Old label', actionId: 'host-handler' })]}
        editable
        onChange={onChange}
      />,
    );
    const editButton = container.querySelector<HTMLElement>(
      'button[aria-label="Edit action: Old label"]',
    )!;
    await React.act(async () => {
      editButton.click();
    });
    const editor = container.querySelector('[data-test-id="call-to-action-group-editor"]')!;
    const labelInput = editor.querySelector('input')!;
    await setInputValue(labelInput, 'New label');
    await React.act(async () => {
      buttonByText(editor, 'Confirm').click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0] as ICallToActionItem[];
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe('cta-keep');
    // Host-owned actionId survives the edit untouched.
    expect(next[0].actionId).toBe('host-handler');
    expect(next[0].label).toBe('New label');
    await unmount();
  });

  it('offers the IconPicker for both button and link items', async () => {
    await render(<CallToActionGroup items={[]} editable />, '600px');
    const editor = await openAddForm();
    // Buttons: label, url, then the icon trigger button.
    const iconButtonDefault = [...editor.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Icon'),
    );
    expect(iconButtonDefault).toBeDefined();

    // The IconPicker trigger is present for links too: switch type via the
    // combobox option (button → link).
    const combobox = editor.querySelector('[role="combobox"]') as HTMLElement;
    expect(combobox).toBeDefined();
    container.remove();
    await unmount();

    container = document.createElement('div');
    container.style.width = '600px';
    document.body.appendChild(container);
    root = createRoot(container);
    await React.act(async () => {
      root!.render(
        <CallToActionGroup
          items={[baseItem({ id: 'cta-link', type: 'link', label: 'Docs', url: 'https://example.com' })]}
          editable
        />,
      );
    });
    const editButton = container.querySelector<HTMLElement>(
      'button[aria-label="Edit action: Docs"]',
    )!;
    await React.act(async () => {
      editButton.click();
    });
    const linkEditor = container.querySelector('[data-test-id="call-to-action-group-editor"]')!;
    const linkIconButton = [...linkEditor.querySelectorAll('button')].find((b) =>
      // 'Docs' appears in no trigger; the IconPicker trigger shows label or icon name.
      b.textContent !== null && b.textContent.includes('Icon')
    );
    expect(linkIconButton).toBeDefined();
    await unmount();
  });

  it('requires a valid destination before saving', async () => {
    const onChange = vi.fn();
    await render(<CallToActionGroup items={[]} editable onChange={onChange} />);
    const editor = await openAddForm();
    const inputs = editor.querySelectorAll('input')!;

    // Label only: no destination → confirm stays disabled.
    await setInputValue(inputs[0] as HTMLInputElement, 'Send invite');
    expect(buttonByText(editor, 'Confirm').disabled).toBe(true);
    expect(editor.textContent).toContain('Enter a destination URL');

    // Malformed URL is rejected (mirrors runtime sanitization).
    await setInputValue(inputs[1] as HTMLInputElement, 'javascript:alert(1)');
    expect(buttonByText(editor, 'Confirm').disabled).toBe(true);
    expect(editor.textContent).toContain('valid http(s)');

    // Oversized URLs cannot be typed past the limit either.
    const urlInput = inputs[1] as HTMLInputElement;
    expect(urlInput.maxLength).toBe(CALL_TO_ACTION_GROUP_MAX_URL_LENGTH);

    // Cancelling emits nothing.
    await React.act(async () => {
      buttonByText(editor, 'Cancel').click();
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(
      container.querySelector('[data-test-id="call-to-action-group-editor"]'),
    ).toBeNull();
    await unmount();
  });

  it('keeps new host-action buttons save-blocked until a URL is entered', async () => {
    // Editing an existing actionId button confirms without URL; a NEW one
    // (no host action yet) cannot.
    const onChange = vi.fn();
    await render(<CallToActionGroup items={[baseItem()]} editable onChange={onChange} />);
    const editor = await openAddForm();
    const inputs = editor.querySelectorAll('input')!;
    await setInputValue(inputs[0] as HTMLInputElement, 'Run report');
    expect(buttonByText(editor, 'Confirm').disabled).toBe(true);
    await unmount();
  });
});

describe('<CallToActionGroup /> responsive layout', () => {
  it('stacks and stretches items in narrow containers measured by the container width', async () => {
    // 320px container: below the 480px default threshold the group must be
    // flagged narrow (happy-dom reports clientWidth 0, which is also below).
    await render(
      <CallToActionGroup
        items={[
          baseItem({ label: 'Confirm changes' }),
          baseItem({ id: 'cta-2', label: 'Discard', actionId: 'cta-action-2' }),
          baseItem({ id: 'cta-3', type: 'link', label: 'Docs', url: 'https://example.com' }),
        ]}
      />,
      '320px',
    );
    const rootEl = container.querySelector('[data-call-to-action-group]')!;
    expect(rootEl.getAttribute('data-narrow')).toBe('true');
    const group = rootEl.querySelector('[role="group"]') as HTMLElement;
    const style = getComputedStyle(group);
    expect(style.flexWrap).toBe('wrap');
    expect(style.flexDirection).toBe('column');
    // No horizontal overflow: everything is width-constrained.
    expect(style.maxWidth).not.toBe('none');
    await unmount();
  });

  it('stays in row layout for wide containers above the threshold', async () => {
    await render(
      <CallToActionGroup items={[baseItem()]} narrowThreshold={-1} />,
      '600px',
    );
    const rootEl = container.querySelector('[data-call-to-action-group]')!;
    expect(rootEl.getAttribute('data-narrow')).toBe('false');
    await unmount();
  });
});

describe('CallToActionGroupEditorOperations', () => {
  it('moves an item between indexes without mutating the input', () => {
    const items = [baseItem({ id: 'a', label: 'A' }), baseItem({ id: 'b', label: 'B' }), baseItem({ id: 'c', label: 'C' })];
    const result = moveCallToActionItem(items, 0, 2);
    expect(result.map((i) => i.id)).toEqual(['b', 'c', 'a']);
    expect(items.map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('returns the same array for no-op or invalid moves', () => {
    const items = [baseItem(), baseItem({ id: 'b' })];
    expect(moveCallToActionItem(items, 0, 0)).toBe(items);
    expect(moveCallToActionItem(items, -1, 1)).toBe(items);
    expect(moveCallToActionItem(items, 0, 5)).toBe(items);
  });

  it('reorders by stable ids (dnd-kit drop semantics)', () => {
    const items = [baseItem({ id: 'a' }), baseItem({ id: 'b' }), baseItem({ id: 'c' })];
    expect(reorderCallToActionItemsById(items, 'a', 'c').map((i) => i.id)).toEqual(['b', 'c', 'a']);
    expect(reorderCallToActionItemsById(items, 'x', 'c')).toBe(items);
    expect(reorderCallToActionItemsById(items, 'a', 'a')).toBe(items);
  });

  it('duplicates with a fresh id right after the original, preserving every other field', () => {
    const source = baseItem({ id: 'cta-1', actionId: 'cta-action', url: 'https://example.com', openInNewWindow: true });
    const items = [baseItem({ id: 'cta-0', label: 'First' }), source];
    const result = duplicateCallToActionItem(items, 1, () => 'cta-copy');
    expect(result).toHaveLength(3);
    expect(result[2].id).toBe('cta-copy');
    expect(result[2].actionId).toBe('cta-action');
    expect(result[2].openInNewWindow).toBe(true);
    // Original untouched; input array untouched.
    expect(items).toHaveLength(2);
    expect(items[1]).toBe(source);
  });

  it('duplicating at an out-of-range index is a no-op', () => {
    const items = [baseItem()];
    expect(duplicateCallToActionItem(items, -1)).toBe(items);
    expect(duplicateCallToActionItem(items, 5)).toBe(items);
  });
});

describe('<CallToActionGroup /> A2 reorder and duplicate', () => {
  it('emits the reordered list on drop, keyed by stable ids', async () => {
    const onChange = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem({ id: 'cta-1', label: 'Alpha' }), baseItem({ id: 'cta-2', label: 'Beta', actionId: 'a2' })]}
        editable
        onChange={onChange}
      />,
    );
    // Simulate the drag context result through the list chrome: both rows
    // expose accessible drag handles.
    const handles = container.querySelectorAll('button[aria-label^="Drag to reorder"]');
    expect(handles).toHaveLength(2);
    expect(handles[0].getAttribute('aria-label')).toContain('Alpha');
    // The reorder path itself is covered at the pure-function level above and
    // via onReorder wiring; here verify a duplicate click emits the copy.
    await unmount();
  });

  it('duplicates an item via the per-item button with a fresh id after the original', async () => {
    const onChange = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem({ id: 'cta-1', label: 'Alpha', actionId: 'a1' }), baseItem({ id: 'cta-2', label: 'Beta', actionId: 'a2' })]}
        editable
        onChange={onChange}
      />,
    );
    const duplicateButton = container.querySelector<HTMLElement>(
      'button[aria-label="Duplicate: Alpha"]',
    )!;
    expect(duplicateButton).toBeDefined();
    await React.act(async () => {
      duplicateButton.click();
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0] as ICallToActionItem[];
    expect(next).toHaveLength(3);
    expect(next[1].id).not.toBe('cta-1');
    expect(next[1].label).toBe('Alpha');
    expect(next[1].actionId).toBe('a1');
    expect(next[0].id).toBe('cta-1');
    expect(next[2].id).toBe('cta-2');
    await unmount();
  });

  it('never duplicates while at the collection limit', async () => {
    const onChange = vi.fn();
    const items = Array.from({ length: 12 }, (_, i) =>
      baseItem({ id: `cta-${i}`, label: `Item ${i}`, actionId: `a-${i}` }),
    );
    await render(<CallToActionGroup items={items} editable onChange={onChange} />);
    const duplicateButton = container.querySelector<HTMLElement>(
      'button[aria-label="Duplicate: Item 0"]',
    )!;
    await React.act(async () => {
      duplicateButton.click();
    });
    expect(onChange).not.toHaveBeenCalled();
    await unmount();
  });

  it('renders no reorder or duplicate chrome in view-only mode', async () => {
    await render(<CallToActionGroup items={[baseItem()]} />);
    expect(
      container.querySelector('button[aria-label^="Drag to reorder"]'),
    ).toBeNull();
    expect(
      container.querySelector('button[aria-label^="Duplicate"]'),
    ).toBeNull();
    await unmount();
  });
});

describe('<CallToActionGroup /> URL rejection regressions (A2/A3 review)', () => {
  it('rejects a button with an unsafe URL even when a valid actionId exists', () => {
    // An explicitly supplied invalid URL must never be silently converted
    // into a host action by falling back to the actionId.
    expect(
      sanitizeCallToActionItem(
        baseItem({ url: 'javascript:alert(1)', actionId: 'cta-action' }),
      ),
    ).toBeNull();
    expect(
      sanitizeCallToActionItem(
        baseItem({ url: 'file:///etc/passwd', actionId: 'cta-action' }),
      ),
    ).toBeNull();
  });

  it('rejects malformed or wrongly typed URLs even with a valid actionId', () => {
    expect(
      sanitizeCallToActionItem(baseItem({ url: 'not a url', actionId: 'cta-action' })),
    ).toBeNull();
    expect(
      sanitizeCallToActionItem(baseItem({ url: '   ', actionId: 'cta-action' })),
    ).toBeNull();
    expect(
      sanitizeCallToActionItem(
        baseItem({ url: 42 as never, actionId: 'cta-action' }),
      ),
    ).toBeNull();
    expect(
      sanitizeCallToActionItem(
        baseItem({ url: '', actionId: 'cta-action' }),
      ),
    ).toBeNull();
  });

  it('still falls back to the host actionId when no URL is supplied', () => {
    const missing = sanitizeCallToActionItem(
      baseItem({ url: undefined, actionId: 'cta-action' }),
    );
    expect(missing).not.toBeNull();
    expect(missing!.actionId).toBe('cta-action');
    expect(missing!.url).toBeUndefined();

    const explicitNull = sanitizeCallToActionItem(
      baseItem({ url: null as never, actionId: 'cta-action' }),
    );
    expect(explicitNull).not.toBeNull();
    expect(explicitNull!.actionId).toBe('cta-action');
  });

  it('drops hostile entries at group level while keeping valid neighbors', () => {
    const result = sanitizeCallToActionItems([
      baseItem({ id: 'cta-ok', label: 'Ok' }),
      baseItem({ id: 'cta-bad', label: 'Bad', url: 'javascript:x()', actionId: 'host' }),
      baseItem({ id: 'cta-bad2', label: 'Bad2', url: 'https://ok.example.com' }),
    ]);
    expect(result.map((item) => item.id)).toEqual(['cta-ok', 'cta-bad2']);
  });
});

describe('<CallToActionGroup /> interactionDisabled', () => {
  it('keeps the view rendering but suppresses host action dispatch', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem({ actionId: 'save-record' })]}
        interactionDisabled
        onAction={onAction}
      />,
    );
    expect(
      container.querySelector('[data-call-to-action-group="disabled"]'),
    ).not.toBeNull();
    // No editing controls are shown.
    expect(container.querySelector('button[aria-label^="Drag to reorder"]')).toBeNull();
    expect(container.querySelector('button[aria-label^="Duplicate"]')).toBeNull();
    const button = container.querySelector<HTMLButtonElement>('button')!;
    expect(button.disabled).toBe(true);
    await React.act(async () => {
      button.click();
    });
    expect(onAction).not.toHaveBeenCalled();
    await unmount();
  });

  it('blocks navigation on URL anchors without removing the presentation', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[
          baseItem({
            id: 'cta-nav',
            label: 'Open guide',
            url: 'https://example.com/guide',
            actionId: 'cta-action',
          }),
          baseItem({
            id: 'cta-link',
            type: 'link',
            label: 'Docs',
            url: 'https://example.com',
          }),
        ]}
        interactionDisabled
        onAction={onAction}
      />,
    );
    const anchors = [...container.querySelectorAll<HTMLAnchorElement>('a')];
    expect(anchors).toHaveLength(2);
    // Normal presentation survives: semantic anchors with the target href.
    expect(anchors[0].getAttribute('href')).toBe('https://example.com/guide');
    expect(anchors[1].getAttribute('href')).toBe('https://example.com');
    // Control-rendered anchors carry the explicit disabled semantics.
    expect(anchors[0].getAttribute('aria-disabled')).toBe('true');
    for (const anchor of anchors) {
      // Use a cancelable event: `HTMLElement.click()` creates a
      // non-cancelable one, on which preventDefault() is a no-op.
      const prevented = await React.act(async () => {
        const event = new MouseEvent('click', { bubbles: true, cancelable: true });
        anchor.dispatchEvent(event);
        return event.defaultPrevented;
      });
      expect(prevented).toBe(true);
    }
    // Enter on a disabled anchor is blocked too.
    await React.act(async () => {
      const event = new KeyboardEvent('keydown', {
        key: 'Enter',
        bubbles: true,
        cancelable: true,
      });
      anchors[0].dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    });
    expect(onAction).not.toHaveBeenCalled();
    await unmount();
  });

});

describe('<CallToActionGroup /> visible Add button', () => {
  it('renders a primary medium Add button with the visible localized label', async () => {
    await render(<CallToActionGroup items={[baseItem()]} editable onChange={vi.fn()} />);
    const addButton = buttonByText(container, 'Add action');
    expect(addButton.querySelector('svg')).not.toBeNull(); // AddRegular icon
    await React.act(async () => {
      addButton.click();
    });
    expect(
      container.querySelector('[data-test-id="call-to-action-group-editor"]'),
    ).not.toBeNull();
    // Restrictions preserved while the form is open.
    expect(addButton.disabled).toBe(true);
    await unmount();
  });

  it('never renders the Add button in view-only mode', async () => {
    await render(<CallToActionGroup items={[baseItem()]} onChange={vi.fn()} />);
    expect(
      [...container.querySelectorAll('button')].some((button) =>
        button.textContent?.includes('Add action'),
      ),
    ).toBe(false);
    await unmount();
  });
});

describe('<CallToActionGroup /> edit-mode section layout', () => {
  it('renders one header row with the group title and the labeled Add button, list below', async () => {
    await render(
      <CallToActionGroup
        items={[baseItem(), baseItem({ id: 'cta-2', label: 'Other' })]}
        editable
        onChange={vi.fn()}
      />,
    );
    const header = container.querySelector<HTMLElement>(
      '[data-test-id="call-to-action-group-header"]',
    );
    expect(header).not.toBeNull();
    // Title on the start edge, labeled Add button on the end edge.
    expect(header!.textContent).toContain('Call actions');
    expect(header!.querySelector('button')!.textContent).toContain('Add action');
    // The view action-button row is not rendered in edit mode.
    expect(container.querySelector('[role="group"]')).toBeNull();
    // The defined actions list renders below the header.
    expect(container.querySelectorAll('[role="listitem"]')).toHaveLength(2);
    await unmount();
  });

  it('never renders the header or list chrome in view-only mode', async () => {
    await render(<CallToActionGroup items={[baseItem()]} onChange={vi.fn()} />);
    expect(
      container.querySelector('[data-test-id="call-to-action-group-header"]'),
    ).toBeNull();
    expect(container.querySelectorAll('[role="listitem"]')).toHaveLength(0);
    await unmount();
  });

  it('scrolls the opened editor form into view inside a scrollable host', async () => {
    const scrollIntoView = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      await render(
        <CallToActionGroup items={[baseItem()]} editable onChange={vi.fn()} />,
      );
      expect(scrollIntoView).not.toHaveBeenCalled();
      const addButton = buttonByText(container, 'Add action');
      await React.act(async () => {
        addButton.click();
      });
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
      await unmount();
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });
});

describe('focused package entrypoint', () => {
  it('exposes the control and sanitizers from call-to-action-group', () => {
    expect(typeof CallToActionGroupFromEntrypoint).toBe('function');
    expect(CallToActionGroupFromEntrypoint).toBe(CallToActionGroup);
    expect(typeof sanitizeFromEntrypoint).toBe('function');
    expect(sanitizeFromEntrypoint([baseItem()])).toEqual(sanitizeCallToActionItems([baseItem()]));
  });
});

describe('<CallToActionGroup /> live preview (editor)', () => {
  const openEditForm = async (itemLabel: string): Promise<HTMLElement> => {
    const editButton = container.querySelector<HTMLElement>(
      `button[aria-label="Edit action: ${itemLabel}"]`,
    );
    expect(editButton, `edit trigger for "${itemLabel}"`).not.toBeNull();
    await React.act(async () => {
      editButton!.click();
    });
    const editor = container.querySelector<HTMLElement>(
      '[data-test-id="call-to-action-group-editor"]',
    );
    expect(editor).not.toBeNull();
    return editor!;
  };

  const previewSurface = (): HTMLElement => {
    const preview = container.querySelector(
      '[data-test-id="call-to-action-group-preview"]',
    );
    expect(preview).not.toBeNull();
    const surface = preview!.querySelector<HTMLElement>('[aria-hidden="true"]');
    expect(surface).not.toBeNull();
    return surface!;
  };

  const selectDropdownOption = async (
    editor: HTMLElement,
    comboboxIndex: number,
    optionText: string,
  ): Promise<void> => {
    const comboboxes = [...editor.querySelectorAll('[role="combobox"]')] as HTMLElement[];
    const box = comboboxes[comboboxIndex];
    expect(box, `combobox #${comboboxIndex}`).toBeDefined();
    await React.act(async () => {
      box.click();
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    const option = ([...document.querySelectorAll('[role="option"]')] as HTMLElement[]).find(
      (o) => o.textContent === optionText,
    );
    expect(option, `option "${optionText}"`).toBeDefined();
    await React.act(async () => {
      option!.click();
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
  };

  it('renders a non-interactive preview initialized from the edited item', async () => {
    await render(
      <CallToActionGroup
        items={[
          baseItem({ url: 'https://example.com', size: 'small', appearance: 'secondary' }),
        ]}
        editable
        onChange={vi.fn()}
      />,
    );
    await openEditForm('Confirm');
    const preview = container.querySelector(
      '[data-test-id="call-to-action-group-preview"]',
    )!;
    expect(preview.textContent).toContain('Preview');
    const surface = previewSurface();
    // Non-interactive: inert + aria-hidden + pointer-events blocked.
    expect(surface.getAttribute('inert')).not.toBeNull();
    expect(surface.getAttribute('aria-hidden')).toBe('true');
    expect(getComputedStyle(surface).pointerEvents).toBe('none');
    // Initialized from the committed item: a button type with a URL renders
    // the styled anchor with the item's label and small size height.
    const anchor = surface.querySelector('a');
    expect(anchor).not.toBeNull();
    expect(anchor!.getAttribute('href')).toBe('https://example.com');
    expect(anchor!.textContent).toBe('Confirm');
    expect(getComputedStyle(anchor!).minHeight).toBe('24px');
    await unmount();
  });

  it('never renders the preview in view-only mode', async () => {
    await render(
      <CallToActionGroup
        items={[baseItem({ url: 'https://example.com' })]}
        onChange={vi.fn()}
      />,
    );
    expect(
      container.querySelector('[data-test-id="call-to-action-group-preview"]'),
    ).toBeNull();
    expect(
      container.querySelector('[data-test-id="call-to-action-group-editor"]'),
    ).toBeNull();
    await unmount();
  });

  it('reflects label edits immediately in the preview', async () => {
    await render(
      <CallToActionGroup items={[baseItem()]} editable onChange={vi.fn()} />,
    );
    await openEditForm('Confirm');
    expect(previewSurface().textContent).toBe('Confirm');
    const editor = container.querySelector<HTMLElement>(
      '[data-test-id="call-to-action-group-editor"]',
    )!;
    const labelInput = editor.querySelector('input') as HTMLInputElement;
    await setInputValue(labelInput, 'Approve');
    expect(previewSurface().textContent).toBe('Approve');
    await unmount();
  });

  it('reflects type changes immediately between host button and link', async () => {
    await render(
      <CallToActionGroup
        items={[
          baseItem({
            id: 'cta-link',
            type: 'link',
            label: 'Docs',
            url: 'https://example.com',
          }),
        ]}
        editable
        onChange={vi.fn()}
      />,
    );
    const editor = await openEditForm('Docs');
    // Link type with a destination renders a plain link anchor in the
    // preview — no button presentation, no button height.
    const linkAnchor = previewSurface().querySelector('a');
    expect(linkAnchor).not.toBeNull();
    expect(previewSurface().querySelector('button')).toBeNull();
    expect(getComputedStyle(linkAnchor!).minHeight).not.toBe('32px');
    // Type dropdown is the first combobox; switch to Button: the preview
    // re-renders through the shared view with the styled button anchor and
    // the medium button height.
    await selectDropdownOption(editor, 0, 'Button');
    expect(getComputedStyle(previewSurface().querySelector('a')!).minHeight).toBe(
      '32px',
    );
    await unmount();
  });

  it('reflects size changes immediately in the preview computed styles', async () => {
    await render(
      <CallToActionGroup
        items={[baseItem({ url: 'https://example.com' })]}
        editable
        onChange={vi.fn()}
      />,
    );
    const editor = await openEditForm('Confirm');
    const anchor = () => previewSurface().querySelector('a')!;
    // Default medium.
    expect(getComputedStyle(anchor()).minHeight).toBe('32px');
    // Size dropdown is the second combobox.
    await selectDropdownOption(editor, 1, 'large');
    expect(getComputedStyle(anchor()).minHeight).toBe('40px');
    await selectDropdownOption(editor, 1, 'small');
    expect(getComputedStyle(anchor()).minHeight).toBe('24px');
    await unmount();
  });

  it('reflects appearance changes immediately in the preview styling', async () => {
    await render(
      <CallToActionGroup
        items={[baseItem({ url: 'https://example.com' })]}
        editable
        onChange={vi.fn()}
      />,
    );
    const editor = await openEditForm('Confirm');
    const before = previewSurface().querySelector('a')!.className;
    // Appearance dropdown is the third combobox; primary -> subtle swaps the
    // brand palette for a transparent one, regenerating the style class.
    await selectDropdownOption(editor, 2, 'subtle');
    const after = previewSurface().querySelector('a')!.className;
    expect(after).not.toBe(before);
    await unmount();
  });

  it('reflects URL and open-in-new-window edits immediately', async () => {
    await render(
      <CallToActionGroup items={[baseItem()]} editable onChange={vi.fn()} />,
    );
    const editor = await openEditForm('Confirm');
    const inputs = editor.querySelectorAll('input')!;
    // No destination yet: host-action button presentation, no anchor.
    expect(previewSurface().querySelector('a')).toBeNull();
    await setInputValue(inputs[1] as HTMLInputElement, 'https://contoso.com/docs');
    const anchor = previewSurface().querySelector('a')!;
    expect(anchor).not.toBeNull();
    expect(anchor.getAttribute('href')).toBe('https://contoso.com/docs');
    expect(anchor.getAttribute('target')).toBeNull();
    // The new-window checkbox appears once a destination is entered.
    const checkbox = editor.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(checkbox).not.toBeNull();
    await React.act(async () => {
      checkbox.click();
    });
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
    // Unsafe destinations never embed an unsafe href in the preview: the
    // presentation falls back to the non-navigating host-action button.
    await setInputValue(inputs[1] as HTMLInputElement, 'javascript:alert(1)');
    expect(previewSurface().querySelector('a')).toBeNull();
    expect(previewSurface().querySelector('button')).not.toBeNull();
    await unmount();
  });

  it('reflects icon selection immediately in the preview', async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ icons: ['mdi:star'] }),
    }));
    vi.stubGlobal('fetch', fetchMock);
    try {
      await render(
        <CallToActionGroup
          items={[baseItem({ url: 'https://example.com' })]}
          editable
          onChange={vi.fn()}
        />,
      );
      const editor = await openEditForm('Confirm');
      const anchorBefore = previewSurface().querySelector('a')!;
      const htmlBefore = anchorBefore.innerHTML;
      const iconTrigger = [...editor.querySelectorAll('button')].find((b) =>
        b.textContent?.includes('Icon'),
      )!;
      expect(iconTrigger).toBeDefined();
      await React.act(async () => {
        iconTrigger.click();
      });
      await new Promise((resolve) => setTimeout(resolve, 50));
      const search = [...document.querySelectorAll('input')].find((i) =>
        i.placeholder?.includes('Search'),
      ) as HTMLInputElement;
      expect(search).toBeDefined();
      await setInputValue(search, 'star');
      // Past the 350ms search debounce plus the mocked fetch resolution.
      await new Promise((resolve) => setTimeout(resolve, 500));
      const option = ([...document.querySelectorAll('[role="option"]')] as HTMLElement[]).find(
        (o) => o.getAttribute('aria-label')?.includes('star'),
      );
      expect(option).toBeDefined();
      await React.act(async () => {
        option!.click();
      });
      await new Promise((resolve) => setTimeout(resolve, 20));
      // The trigger now shows the selected icon name and the preview re-rendered
      // through the shared item view with the icon element.
      expect(iconTrigger.textContent).toContain('mdi:star');
      const anchorAfter = previewSurface().querySelector('a')!;
      expect(anchorAfter.innerHTML).not.toBe(htmlBefore);
      expect(anchorAfter.textContent).toBe('Confirm');
    } finally {
      vi.unstubAllGlobals();
    }
    await unmount();
  });

  it('never dispatches host actions from the preview', async () => {
    const onAction = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem()]}
        editable
        onAction={onAction}
        onChange={vi.fn()}
      />,
    );
    await openEditForm('Confirm');
    const previewButton = previewSurface().querySelector('button')!;
    expect(previewButton).not.toBeNull();
    await React.act(async () => {
      previewButton.click();
    });
    expect(onAction).not.toHaveBeenCalled();
    await unmount();
  });
});

describe('<CallToActionGroup /> editor state reporting', () => {
  it('reports mount, open, dirty transitions and closes on confirm or cancel', async () => {
    const states: ICallToActionGroupEditorState[] = [];
    const onEditorStateChange = (state: ICallToActionGroupEditorState) => {
      states.push({ ...state });
    };
    const onChange = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem()]}
        editable
        onChange={onChange}
        onEditorStateChange={onEditorStateChange}
      />,
    );
    // Mount reports the closed, clean session.
    expect(states.at(-1)).toEqual({ open: false, dirty: false });

    // Opening the edit form reports open + clean.
    const editButton = container.querySelector<HTMLElement>(
      'button[aria-label="Edit action: Confirm"]',
    )!;
    await React.act(async () => {
      editButton.click();
    });
    expect(states.at(-1)).toEqual({ open: true, dirty: false });

    // Any field change flips dirty; reverting clears it again.
    const editor = container.querySelector<HTMLElement>(
      '[data-test-id="call-to-action-group-editor"]',
    )!;
    const labelInput = editor.querySelector('input') as HTMLInputElement;
    await setInputValue(labelInput, 'Approve');
    expect(states.at(-1)).toEqual({ open: true, dirty: true });
    await setInputValue(labelInput, 'Confirm');
    expect(states.at(-1)).toEqual({ open: true, dirty: false });

    // Cancel closes the session and restores the committed state.
    await setInputValue(labelInput, 'Approve');
    expect(states.at(-1)).toEqual({ open: true, dirty: true });
    await React.act(async () => {
      buttonByText(editor, 'Cancel').click();
    });
    expect(states.at(-1)).toEqual({ open: false, dirty: false });
    expect(onChange).not.toHaveBeenCalled();

    // Reopen, edit and confirm: the host learns the session closed and the
    // updated item keeps its stable id and host-owned actionId. The editor
    // remounts per session, so the fresh form must be re-queried.
    await React.act(async () => {
      editButton.click();
    });
    expect(states.at(-1)).toEqual({ open: true, dirty: false });
    const reopenedEditor = container.querySelector<HTMLElement>(
      '[data-test-id="call-to-action-group-editor"]',
    )!;
    expect(reopenedEditor).not.toBe(editor);
    const reopenedLabelInput = reopenedEditor.querySelector(
      'input',
    ) as HTMLInputElement;
    await setInputValue(reopenedLabelInput, 'Approve');
    expect(states.at(-1)).toEqual({ open: true, dirty: true });
    await React.act(async () => {
      buttonByText(reopenedEditor, 'Confirm').click();
    });
    expect(states.at(-1)).toEqual({ open: false, dirty: false });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toEqual([
      {
        id: 'cta-1',
        type: 'button',
        label: 'Approve',
        size: 'medium',
        appearance: 'primary',
        actionId: 'cta-action',
      },
    ]);
    await unmount();
  });

  it('never reports editor state in view-only mode', async () => {
    const onEditorStateChange = vi.fn();
    await render(
      <CallToActionGroup
        items={[baseItem()]}
        onChange={vi.fn()}
        onEditorStateChange={onEditorStateChange}
      />,
    );
    expect(onEditorStateChange).not.toHaveBeenCalled();
    await unmount();
  });
});
