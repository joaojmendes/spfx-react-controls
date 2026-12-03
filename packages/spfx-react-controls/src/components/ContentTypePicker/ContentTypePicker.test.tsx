import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPFxContext } from '../../spfx/SPFxContext';
import { ContentTypePicker, ContentTypesOrderBy, type IContentTypePickerContentType } from './index';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WEB_URL = 'https://contoso.sharepoint.com/sites/project';
const LIST_ID = 'eeb0a4ba-c725-4a43-92a8-2fe244976a84';

function contentType(id: string, name: string, group = 'Business Content Types'): IContentTypePickerContentType {
  return { Id: { StringValue: id }, StringId: id, Name: name, Group: group };
}

const DOCUMENT = contentType('0x0101', 'Document');
const CONTRACT = contentType('0x0101AA', 'Contract');
const EVENT = contentType('0x0102', 'Event', 'List Content Types');

let root: Root | undefined;

afterEach(async () => {
  await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
});

async function render(element: React.ReactElement): Promise<void> {
  if (!root) {
    const host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  }
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
}

function input(): HTMLInputElement {
  const field = document.querySelector<HTMLInputElement>('[role="combobox"]');
  if (!field) throw new Error('Picker input is missing.');
  return field;
}

async function open(): Promise<void> {
  if (input().getAttribute('aria-expanded') === 'true') return;
  await React.act(async () => input().click());
}

function option(name: string): HTMLElement | undefined {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))
    .find((element) => element.textContent?.includes(name));
}

async function choose(name: string): Promise<void> {
  await open();
  const element = option(name);
  if (!element) throw new Error(`Missing option: ${name}`);
  await React.act(async () => element.click());
}

async function search(value: string): Promise<void> {
  await React.act(async () => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    setter?.call(input(), value);
    input().dispatchEvent(new Event('input', { bubbles: true }));
  });
  await React.act(async () => new Promise((resolve) => setTimeout(resolve, 10)));
}

function response(body: unknown): { ok: boolean; json: () => Promise<unknown> } {
  return { ok: true, json: async () => body };
}

describe('ContentTypePicker', () => {
  it('loads on first open, replaces a single selection and emits undefined on clear', async () => {
    const loadContentTypes = vi.fn(async () => [DOCUMENT, CONTRACT]);
    const onSelectionChanged = vi.fn();
    await render(
      <ContentTypePicker
        label="Content type"
        loadContentTypes={loadContentTypes}
        onSelectionChanged={onSelectionChanged}
        showBlankOption
      />,
    );
    expect(loadContentTypes).not.toHaveBeenCalled();
    expect(input().getAttribute('aria-label')).toBe('Content type');

    await choose('Document');
    await choose('Contract');
    expect(onSelectionChanged.mock.calls).toEqual([[DOCUMENT], [CONTRACT]]);
    expect(loadContentTypes).toHaveBeenCalledTimes(1);

    const clear = Array.from(document.querySelectorAll('button'))
      .find((button) => button.textContent === 'Clear selection');
    expect(clear?.disabled).toBe(false);
    await React.act(async () => clear?.click());
    expect(onSelectionChanged).toHaveBeenLastCalledWith(undefined);
  });

  it('hydrates controlled IDs and retains a selection across debounced catalog search', async () => {
    const onSelectionChanged = vi.fn();
    const loadContentTypes = vi.fn(async () => [DOCUMENT, CONTRACT, EVENT]);
    await render(
      <ContentTypePicker
        selectedContentTypes={['0X0101']}
        multiSelect
        searchDebounceMs={0}
        filterItems={(items) => items.filter((item) => item !== EVENT)}
        onSelectionChanged={onSelectionChanged}
        loadContentTypes={loadContentTypes}
      />,
    );
    expect(document.querySelector('[aria-label="Selected items"]')?.textContent).toBe('Document');
    await open();
    expect(option('Event')).toBeUndefined();
    await search('  Contr  ');
    expect(option('Contract')).toBeDefined();
    await choose('Contract');
    expect(onSelectionChanged).toHaveBeenLastCalledWith([DOCUMENT, CONTRACT]);
    expect(loadContentTypes).toHaveBeenCalledTimes(1);
  });

  it('reveals more matches on scroll and restores the first page when search is cleared', async () => {
    const catalog = Array.from({ length: 30 }, (_, index) =>
      contentType(`0x01${index.toString(16).padStart(2, '0')}`, `Type ${index}`),
    );
    await render(<ContentTypePicker searchDebounceMs={0} loadContentTypes={async () => catalog} />);
    await open();
    expect(option('Type 29')).toBeUndefined();
    const listbox = document.querySelector<HTMLElement>('[role="listbox"]');
    if (!listbox) throw new Error('Picker listbox is missing.');
    listbox.scrollTop = 500;
    Object.defineProperties(listbox, {
      scrollHeight: { value: 600 },
      clientHeight: { value: 200 },
    });
    await React.act(async () => listbox.dispatchEvent(new Event('scroll', { bubbles: true })));
    expect(option('Type 29')).toBeDefined();
    await search('Type 29');
    expect(option('Type 29')).toBeDefined();
    expect(option('Type 10')).toBeUndefined();
    await search('');
    expect(option('Type 10')).toBeDefined();
    expect(option('Type 29')).toBeUndefined();
  });

  it('aborts stale catalogs when the scope changes and retries a failed request', async () => {
    let finishSite: ((rows: IContentTypePickerContentType[]) => void) | undefined;
    let siteSignal: AbortSignal | undefined;
    const loadContentTypes = vi.fn(async (query: { listId?: string }, signal: AbortSignal) => {
      if (!query.listId) {
        siteSignal = signal;
        return new Promise<IContentTypePickerContentType[]>((resolve) => { finishSite = resolve; });
      }
      if (loadContentTypes.mock.calls.length === 2) throw new Error('Temporary error');
      return [CONTRACT];
    });

    await render(<ContentTypePicker loadContentTypes={loadContentTypes} />);
    await open();
    await render(<ContentTypePicker listId={LIST_ID} loadContentTypes={loadContentTypes} errorMessage="Catalog unavailable" />);
    expect(siteSignal?.aborted).toBe(true);
    expect(option('Catalog unavailable')).toBeDefined();
    const retry = option('Catalog unavailable')?.querySelector('button');
    expect(retry).toBeDefined();
    await React.act(async () => retry?.click());
    await React.act(async () => finishSite?.([DOCUMENT]));
    expect(option('Contract')).toBeDefined();
    expect(option('Document')).toBeUndefined();
  });

  it('uses the SPFx context for both REST scopes and follows continuation links', async () => {
    const get = vi.fn<(url: string, config: unknown, options: unknown) => Promise<ReturnType<typeof response>>>()
      .mockResolvedValueOnce(response({ value: [DOCUMENT], '@odata.nextLink': '?%24skiptoken=first' }))
      .mockResolvedValueOnce(response({ value: [{ Id: CONTRACT.Id, Name: CONTRACT.Name }] }))
      .mockResolvedValueOnce(response({ value: [EVENT] }));
    // The test supplies only the SPFx context members used by the picker.
    const context = {
      pageContext: { web: { absoluteUrl: WEB_URL } },
      spHttpClient: { get },
    } as unknown as BaseComponentContext;

    await render(
      <SPFxContext.Provider value={context}>
        <ContentTypePicker group="Editor's picks" includeHidden={false} includeReadOnly={false} orderBy={ContentTypesOrderBy.Id} />
      </SPFxContext.Provider>,
    );
    await open();
    expect(option('Document')).toBeDefined();
    expect(option('Contract')).toBeDefined();
    expect(get).toHaveBeenCalledTimes(2);
    const [url, , options] = get.mock.calls[0];
    const initialRequest = new URL(url);
    expect(initialRequest.pathname).toBe('/sites/project/_api/web/ContentTypes');
    expect(initialRequest.searchParams.get('$filter')).toBe("Group eq 'Editor''s picks' and Hidden eq false and ReadOnly eq false");
    expect(initialRequest.searchParams.get('$orderby')).toBe('StringId');
    expect(options).toMatchObject({ headers: { Accept: 'application/json;odata.metadata=none' } });
    expect(new URL(get.mock.calls[1][0]).searchParams.get('$skiptoken')).toBe('first');

    await render(
      <SPFxContext.Provider value={context}>
        <ContentTypePicker
          listId={`{${LIST_ID}}`}
          webAbsoluteUrl="https://contoso.sharepoint.com/sites/events/"
          filter="Name eq 'Event'"
          group="Ignored"
          includeHidden={false}
        />
      </SPFxContext.Provider>,
    );
    const listRequest = new URL(get.mock.calls[2][0]);
    expect(listRequest.pathname).toBe(`/sites/events/_api/web/lists(guid'${LIST_ID}')/ContentTypes`);
    expect(listRequest.searchParams.get('$filter')).toBe("Name eq 'Event'");
    expect(option('Event')).toBeDefined();
    expect(option('Document')).toBeUndefined();
  });
});
