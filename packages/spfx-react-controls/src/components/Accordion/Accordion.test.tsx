// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Accordion } from './Accordion';
import { AccordionItem, resetNextUuid } from './AccordionItem';
import { AccordionItemHeading } from './AccordionItemHeading';
import { AccordionItemButton } from './AccordionItemButton';
import { AccordionItemPanel } from './AccordionItemPanel';
import { AccordionItemState } from './AccordionItemState';
import type { IAccordionProps } from './IAccordionProps';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  resetNextUuid();
});

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return host;
}

interface IItemSpec {
  uuid: string;
  title: string;
  body: string;
  disabled?: boolean;
}

const ITEMS: IItemSpec[] = [
  { uuid: 'a', title: 'First', body: 'First body' },
  { uuid: 'b', title: 'Second', body: 'Second body' },
  { uuid: 'c', title: 'Third', body: 'Third body' },
];

function renderAccordion(props: IAccordionProps = {}, items: IItemSpec[] = ITEMS): React.ReactElement {
  return (
    <Accordion {...props}>
      {items.map((item) => (
        <AccordionItem key={item.uuid} uuid={item.uuid} disabled={item.disabled}>
          <AccordionItemHeading>
            <AccordionItemButton>{item.title}</AccordionItemButton>
          </AccordionItemHeading>
          <AccordionItemPanel>{item.body}</AccordionItemPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

const buttons = (host: HTMLElement): HTMLButtonElement[] =>
  Array.from(host.querySelectorAll<HTMLButtonElement>('button'));

const panels = (host: HTMLElement): HTMLElement[] =>
  Array.from(host.querySelectorAll<HTMLElement>('[role="region"]'));

const click = async (element: HTMLElement): Promise<void> => {
  await React.act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
};

describe('Accordion', () => {
  it('renders one heading, button and panel per item', async () => {
    const host = await mount(renderAccordion());

    expect(host.querySelectorAll('[role="heading"]')).toHaveLength(3);
    expect(buttons(host)).toHaveLength(3);
    expect(panels(host)).toHaveLength(3);
  });

  it('starts collapsed when no preExpanded is provided', async () => {
    const host = await mount(renderAccordion());

    expect(buttons(host).every((button) => button.getAttribute('aria-expanded') === 'false')).toBe(true);
    expect(panels(host).every((panel) => panel.hidden)).toBe(true);
  });

  it('expands an item on click and collapses it again', async () => {
    const host = await mount(renderAccordion({ allowZeroExpanded: true }));
    const [first] = buttons(host);

    await click(first);
    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(panels(host)[0].hidden).toBe(false);

    await click(first);
    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(panels(host)[0].hidden).toBe(true);
  });

  it('collapses the previously expanded item when allowMultipleExpanded is false', async () => {
    const host = await mount(renderAccordion());
    const [first, second] = buttons(host);

    await click(first);
    await click(second);

    expect(first.getAttribute('aria-expanded')).toBe('false');
    expect(second.getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps items expanded when allowMultipleExpanded is true', async () => {
    const host = await mount(renderAccordion({ allowMultipleExpanded: true }));
    const [first, second] = buttons(host);

    await click(first);
    await click(second);

    expect(first.getAttribute('aria-expanded')).toBe('true');
    expect(second.getAttribute('aria-expanded')).toBe('true');
  });

  it('prevents collapsing the last expanded item when allowZeroExpanded is false', async () => {
    const host = await mount(renderAccordion({ preExpanded: ['a'] }));
    const [first] = buttons(host);

    expect(first.getAttribute('aria-expanded')).toBe('true');

    await click(first);
    expect(first.getAttribute('aria-expanded')).toBe('true');
  });

  it('allows collapsing the last expanded item when allowZeroExpanded is true', async () => {
    const host = await mount(renderAccordion({ allowZeroExpanded: true, preExpanded: ['a'] }));
    const [first] = buttons(host);

    await click(first);
    expect(first.getAttribute('aria-expanded')).toBe('false');
  });

  it('expands the items listed in preExpanded on mount', async () => {
    const host = await mount(renderAccordion({ preExpanded: ['a', 'c'], allowMultipleExpanded: true }));

    expect(buttons(host).map((button) => button.getAttribute('aria-expanded'))).toEqual([
      'true',
      'false',
      'true',
    ]);
  });

  it('reports the expanded uuids through onChange', async () => {
    const onChange = vi.fn();
    const host = await mount(renderAccordion({ onChange, allowMultipleExpanded: true }));
    const [first, second] = buttons(host);

    await click(first);
    expect(onChange).toHaveBeenLastCalledWith(['a']);

    await click(second);
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);

    await click(first);
    expect(onChange).toHaveBeenLastCalledWith(['b']);
  });

  it('does not fire onChange when a collapse is rejected', async () => {
    const onChange = vi.fn();
    const host = await mount(renderAccordion({ onChange, preExpanded: ['a'] }));

    await click(buttons(host)[0]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables every item when the accordion is disabled', async () => {
    const host = await mount(renderAccordion({ disabled: true }));

    expect(buttons(host).every((button) => button.disabled)).toBe(true);

    await click(buttons(host)[0]);
    expect(buttons(host)[0].getAttribute('aria-expanded')).toBe('false');
  });

  it('disables a single item without affecting the others', async () => {
    const host = await mount(
      renderAccordion({}, [
        { uuid: 'a', title: 'First', body: 'First body', disabled: true },
        { uuid: 'b', title: 'Second', body: 'Second body' },
      ]),
    );
    const [first, second] = buttons(host);

    expect(first.disabled).toBe(true);
    expect(second.disabled).toBe(false);

    await click(first);
    expect(first.getAttribute('aria-expanded')).toBe('false');

    await click(second);
    expect(second.getAttribute('aria-expanded')).toBe('true');
  });

  it('wires aria-controls and aria-labelledby between button and panel', async () => {
    const host = await mount(renderAccordion());
    const [firstButton] = buttons(host);
    const [firstPanel] = panels(host);

    expect(firstButton.getAttribute('aria-controls')).toBe(firstPanel.id);
    expect(firstPanel.getAttribute('aria-labelledby')).toBe(firstButton.id);
    expect(firstButton.id).not.toBe('');
    expect(firstPanel.id).not.toBe('');
  });

  it('applies the requested heading level', async () => {
    const host = await mount(
      <Accordion>
        <AccordionItem uuid="a">
          <AccordionItemHeading aria-level={2}>
            <AccordionItemButton>Title</AccordionItemButton>
          </AccordionItemHeading>
          <AccordionItemPanel>Body</AccordionItemPanel>
        </AccordionItem>
      </Accordion>,
    );

    expect(host.querySelector('[role="heading"]')?.getAttribute('aria-level')).toBe('2');
  });

  it('defaults the heading level to 3', async () => {
    const host = await mount(renderAccordion());
    expect(host.querySelector('[role="heading"]')?.getAttribute('aria-level')).toBe('3');
  });

  it('generates stable uuids when none are provided', async () => {
    const onChange = vi.fn();
    const host = await mount(
      <Accordion onChange={onChange}>
        <AccordionItem>
          <AccordionItemHeading>
            <AccordionItemButton>Auto</AccordionItemButton>
          </AccordionItemHeading>
          <AccordionItemPanel>Body</AccordionItemPanel>
        </AccordionItem>
      </Accordion>,
    );

    await click(buttons(host)[0]);
    expect(onChange).toHaveBeenCalledWith(['accordion-item-1']);
  });

  it('honours dangerouslySetExpanded over the accordion state', async () => {
    const host = await mount(
      <Accordion>
        <AccordionItem uuid="a" dangerouslySetExpanded>
          <AccordionItemHeading>
            <AccordionItemButton>Forced</AccordionItemButton>
          </AccordionItemHeading>
          <AccordionItemPanel>Body</AccordionItemPanel>
        </AccordionItem>
      </Accordion>,
    );

    expect(buttons(host)[0].getAttribute('aria-expanded')).toBe('true');
    expect(panels(host)[0].hidden).toBe(false);
  });

  it('exposes the item state through AccordionItemState', async () => {
    const host = await mount(
      <Accordion preExpanded={['a']} allowZeroExpanded>
        <AccordionItem uuid="a">
          <AccordionItemHeading>
            <AccordionItemButton>
              <AccordionItemState>
                {({ expanded }) => (expanded ? 'Open' : 'Closed')}
              </AccordionItemState>
            </AccordionItemButton>
          </AccordionItemHeading>
          <AccordionItemPanel>Body</AccordionItemPanel>
        </AccordionItem>
      </Accordion>,
    );

    expect(buttons(host)[0].textContent).toContain('Open');

    await click(buttons(host)[0]);
    expect(buttons(host)[0].textContent).toContain('Closed');
  });

  it('marks the expanded item with a data attribute', async () => {
    const host = await mount(renderAccordion({ preExpanded: ['b'] }));
    const items = Array.from(host.querySelectorAll<HTMLElement>('[data-expanded]'));

    expect(items).toHaveLength(1);
    expect(items[0].textContent).toContain('Second');
  });

  it('applies the className to the root element', async () => {
    const host = await mount(renderAccordion({ className: 'custom-accordion' }));
    expect(host.querySelector('.custom-accordion')).not.toBeNull();
  });

  it('throws when an item sub-component is rendered outside an AccordionItem', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    await expect(
      mount(
        <Accordion>
          <AccordionItemButton>Orphan</AccordionItemButton>
        </Accordion>,
      ),
    ).rejects.toThrow(/inside an <AccordionItem>/);

    consoleError.mockRestore();
  });
});
