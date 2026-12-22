// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { InputField } from './InputField';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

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

const render = async (element: React.ReactElement): Promise<HTMLElement> => {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);
  await React.act(async () => {
    root.render(element);
  });
  return container;
};

describe('<InputField /> maxLength', () => {
  it('forwards maxLength to the native input when provided', async () => {
    const container = await render(<InputField label="Name" value="" />);
    const input = container.querySelector('input')!;
    expect(input.maxLength).toBe(-1); // native default: unlimited
    await React.act(async () => {
      container.remove();
    });
  });

  it('applies the configured maxLength', async () => {
    const container = await render(
      <InputField label="Name" value="" maxLength={42} />,
    );
    const input = container.querySelector('input')!;
    expect(input.maxLength).toBe(42);
    await React.act(async () => {
      container.remove();
    });
  });
});

describe('<InputField /> onChangeRaw', () => {
  it('reports invalid raw input while onChange stays silent', async () => {
    const onChange = vi.fn();
    const onChangeRaw = vi.fn();
    const container = await render(
      <InputField
        label="Code"
        value=""
        onChange={onChange}
        onChangeRaw={onChangeRaw}
        validate={(value) =>
          String(value).length >= 3 ? '' : 'Too short'
        }
      />,
    );
    const input = container.querySelector('input')!;

    // Invalid intermediate value: raw reporting fires, onChange does not.
    await setInputValue(input, 'ab');
    expect(onChangeRaw).toHaveBeenCalledWith('ab');
    expect(onChange).not.toHaveBeenCalled();
    expect(container.textContent).toContain('Too short');

    // Becoming valid: both callbacks fire with the same value.
    await setInputValue(input, 'abc');
    expect(onChangeRaw).toHaveBeenCalledWith('abc');
    expect(onChange).toHaveBeenCalledWith('abc');
    expect(container.textContent).not.toContain('Too short');
    await React.act(async () => {
      container.remove();
    });
  });

  it('is backward compatible: behavior without onChangeRaw is unchanged', async () => {
    const onChange = vi.fn();
    const container = await render(
      <InputField
        label="Code"
        value=""
        onChange={onChange}
        validate={(value) =>
          String(value).length >= 3 ? '' : 'Too short'
        }
      />,
    );
    const input = container.querySelector('input')!;

    await setInputValue(input, 'ab');
    expect(onChange).not.toHaveBeenCalled();
    // The raw value is still displayed while invalid (existing behavior).
    expect((input as HTMLInputElement).value).toBe('ab');

    await setInputValue(input, 'abc');
    expect(onChange).toHaveBeenCalledWith('abc');
    await React.act(async () => {
      container.remove();
    });
  });
});