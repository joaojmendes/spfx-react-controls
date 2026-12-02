// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { ListItemAttachments } from './ListItemAttachments';
import {
  AttachmentsDisplayMode,
  type IListItemAttachmentFile,
  type IListItemAttachmentsHandle,
} from './IListItemAttachmentsProps';
import {
  buildAddAttachmentUrl,
  buildAttachmentFilesUrl,
  buildDeleteAttachmentUrl,
  sanitizeAttachmentFileName,
} from './useListItemAttachments';
import {
  formatDate,
  formatFileSize,
  formatTemplate,
  getAttachmentKey,
  getAttachmentPreviewUrl,
  isImageAttachment,
  toPendingAttachment,
} from './listItemAttachmentsUtils';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WEB_URL = 'https://contoso.sharepoint.com/sites/intranet';
const LIST_ID = 'b1f2c3d4-0000-0000-0000-000000000000';
const ITEM_ID = 42;

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const attachment = (name: string, length = 2048): IListItemAttachmentFile => ({
  FileName: name,
  ServerRelativeUrl: `/sites/intranet/Lists/Docs/Attachments/${ITEM_ID}/${name}`,
  Length: length,
  TimeLastModified: '2024-05-01T10:00:00Z',
});

interface IFakeContextOptions {
  files?: IListItemAttachmentFile[];
  failGet?: boolean;
  failPost?: boolean;
}

function createContext(options: IFakeContextOptions = {}) {
  const { files = [], failGet = false, failPost = false } = options;
  const get = vi.fn(async (_url: string) => ({
    ok: !failGet,
    status: failGet ? 500 : 200,
    statusText: failGet ? 'Internal Server Error' : 'OK',
    json: async () => ({ value: files }),
  }));
  const post = vi.fn(async (_url: string, _configuration?: unknown, _options?: unknown) => ({
    ok: !failPost,
    status: failPost ? 500 : 200,
    statusText: failPost ? 'Internal Server Error' : 'OK',
    json: async () => ({}),
  }));

  const context = {
    spHttpClient: { get, post },
    pageContext: { web: { absoluteUrl: WEB_URL } },
  } as unknown as BaseComponentContext;

  return { context, get, post };
}

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return host;
}


/** happy-dom has no DragEvent, so a plain Event is given a `dataTransfer`. */
function fireDrag(
  target: Element,
  type: 'dragenter' | 'dragover' | 'dragleave' | 'drop',
  files: File[] = [],
): void {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    value: {
      files,
      types: files.length ? ['Files'] : [],
      dropEffect: 'none',
    },
  });
  target.dispatchEvent(event);
}


describe('listItemAttachmentsUtils', () => {
  it('formats byte counts across unit boundaries', () => {
    expect(formatFileSize(undefined)).toBe('');
    expect(formatFileSize(-1)).toBe('');
    expect(formatFileSize(Number.NaN)).toBe('');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(20 * 1024)).toBe('20 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB');
  });

  it('formats dates and tolerates invalid input', () => {
    expect(formatDate(undefined)).toBe('');
    expect(formatDate('not-a-date')).toBe('');
    expect(formatDate('2024-05-01T10:00:00Z')).toBe(
      new Date('2024-05-01T10:00:00Z').toLocaleDateString(),
    );
  });

  it('replaces every occurrence of each placeholder', () => {
    expect(formatTemplate('{0} of {1} — {0}', 'a', 2)).toBe('a of 2 — a');
  });

  it('projects a staged File onto the attachment shape', () => {
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    expect(toPendingAttachment(file)).toEqual({
      FileName: 'notes.txt',
      ServerRelativeUrl: '',
      Length: 5,
    });
  });

  it('builds distinct keys for saved and pending files', () => {
    const file = attachment('a.pdf');
    expect(getAttachmentKey(file, false)).toBe('a.pdf-saved');
    expect(getAttachmentKey(file, true)).toBe('a.pdf-pending');
  });

  it('detects image attachments case-insensitively', () => {
    expect(isImageAttachment('photo.png')).toBe(true);
    expect(isImageAttachment('photo.JPG')).toBe(true);
    expect(isImageAttachment('photo.webp')).toBe(true);
    expect(isImageAttachment('report.pdf')).toBe(false);
    expect(isImageAttachment('noextension')).toBe(false);
  });

  it('resolves preview URLs only for saved images', () => {
    expect(getAttachmentPreviewUrl(attachment('photo.png'), WEB_URL)).toBe(
      `${WEB_URL}/sites/intranet/Lists/Docs/Attachments/${ITEM_ID}/photo.png`,
    );
    expect(getAttachmentPreviewUrl(attachment('report.pdf'), WEB_URL)).toBeUndefined();
    expect(
      getAttachmentPreviewUrl(
        { FileName: 'staged.png', ServerRelativeUrl: '' },
        WEB_URL,
      ),
    ).toBeUndefined();
    expect(
      getAttachmentPreviewUrl(
        { FileName: 'remote.png', ServerRelativeUrl: 'https://cdn.example.com/a.png' },
        WEB_URL,
      ),
    ).toBe('https://cdn.example.com/a.png');
  });
});

describe('ListItemAttachments URL helpers', () => {
  it('builds the AttachmentFiles collection URL', () => {
    expect(buildAttachmentFilesUrl(WEB_URL, LIST_ID, ITEM_ID)).toBe(
      `${WEB_URL}/_api/web/lists(@listId)/items(@itemId)/AttachmentFiles?@listId=guid'${LIST_ID}'&@itemId=${ITEM_ID}`,
    );
  });

  it('appends the $select projection when provided', () => {
    expect(buildAttachmentFilesUrl(WEB_URL, LIST_ID, ITEM_ID, 'FileName')).toContain(
      '&$select=FileName',
    );
  });

  it('builds the add URL with the operation before the query string', () => {
    expect(buildAddAttachmentUrl(WEB_URL, LIST_ID, ITEM_ID, 'my#file?.pdf')).toBe(
      `${WEB_URL}/_api/web/lists(@listId)/items(@itemId)/AttachmentFiles/add(FileName='myfile.pdf')?@listId=guid'${LIST_ID}'&@itemId=${ITEM_ID}`,
    );
  });

  it('builds the recycle URL with the operation before the query string', () => {
    expect(buildDeleteAttachmentUrl(WEB_URL, LIST_ID, ITEM_ID, 'report.pdf')).toBe(
      `${WEB_URL}/_api/web/lists(@listId)/items(@itemId)/AttachmentFiles/getByFileName('report.pdf')/RecycleObject?@listId=guid'${LIST_ID}'&@itemId=${ITEM_ID}`,
    );
  });

  it('never appends an operation after the query string', () => {
    const add = buildAddAttachmentUrl(WEB_URL, LIST_ID, ITEM_ID, 'quarto6.png');
    const recycle = buildDeleteAttachmentUrl(WEB_URL, LIST_ID, ITEM_ID, 'quarto6.png');

    expect(add).not.toMatch(/@itemId=\d+\//);
    expect(recycle).not.toMatch(/@itemId=\d+\//);
    expect(add.indexOf('/add(')).toBeLessThan(add.indexOf('?'));
    expect(recycle.indexOf('/RecycleObject')).toBeLessThan(recycle.indexOf('?'));
  });

  it('escapes single quotes in OData literals', () => {
    expect(buildDeleteAttachmentUrl(WEB_URL, LIST_ID, ITEM_ID, "o'brien.pdf")).toContain(
      "/getByFileName('o''brien.pdf')",
    );
  });

  it('strips characters SharePoint rejects', () => {
    expect(sanitizeAttachmentFileName('a~b#c%d&e*f{g}h\\i:j<k>l?m/n+o|p"q.pdf')).toBe(
      'abcdefghijklmnopq.pdf',
    );
  });
});

describe('ListItemAttachments', () => {
  it('renders the empty placeholder when the item has no attachments', async () => {
    const { context } = createContext();
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    expect(host.textContent).toContain('No attachments yet');
    expect(host.querySelector('input[type="file"]')).not.toBeNull();
  });

  it('lists the attachments returned by SharePoint', async () => {
    const { context, get } = createContext({ files: [attachment('report.pdf')] });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    expect(get).toHaveBeenCalledTimes(1);
    expect(host.textContent).toContain('report.pdf');
    expect(host.textContent).not.toContain('No attachments yet');
  });

  it('renders the list display mode with column headers', async () => {
    const { context } = createContext({ files: [attachment('report.pdf')] });
    const host = await mount(
      <ListItemAttachments
        context={context}
        listId={LIST_ID}
        itemId={ITEM_ID}
        displayMode={AttachmentsDisplayMode.DetailsList}
      />,
    );

    expect(host.textContent).toContain('Name');
    expect(host.textContent).toContain('Size');
    expect(host.textContent).toContain('Modified');
  });

  it('asks for confirmation before deleting an attachment', async () => {
    const { context, post } = createContext({ files: [attachment('report.pdf')] });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    const deleteButton = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Delete attachment"]',
    );
    expect(deleteButton).not.toBeNull();

    await React.act(async () => deleteButton?.click());

    expect(document.body.textContent).toContain('Are you sure you want to delete "report.pdf"?');
    expect(post).not.toHaveBeenCalled();
  });

  it('recycles the attachment once the dialog is confirmed', async () => {
    const { context, post } = createContext({ files: [attachment('report.pdf')] });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    await React.act(async () =>
      host.querySelector<HTMLButtonElement>('button[aria-label="Delete attachment"]')?.click(),
    );

    const confirm = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'Delete',
    );
    expect(confirm).toBeDefined();

    await React.act(async () => confirm?.click());

    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][0]).toContain('/RecycleObject');
  });

  it('stages files locally when the item does not exist yet', async () => {
    const { context, post } = createContext();
    const host = await mount(<ListItemAttachments context={context} listId={LIST_ID} />);

    const input = host.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();

    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });

    await React.act(async () => {
      input?.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(post).not.toHaveBeenCalled();
    expect(host.textContent).toContain('notes.txt');
    expect(host.textContent).toContain('Pending');
  });

  it('uploads staged files through the imperative handle', async () => {
    const { context, post } = createContext();
    const ref = React.createRef<IListItemAttachmentsHandle>();
    const host = await mount(
      <ListItemAttachments ref={ref} context={context} listId={LIST_ID} />,
    );

    const input = host.querySelector<HTMLInputElement>('input[type="file"]');
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });

    await React.act(async () => {
      input?.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await React.act(async () => {
      await ref.current?.uploadAttachments(ITEM_ID);
    });

    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][0]).toContain("/add(FileName='notes.txt')");
  });

  it('surfaces load failures in a message bar', async () => {
    const { context } = createContext({ failGet: true });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    expect(host.textContent).toContain('Unable to load the attachments');
  });

  it('rejects files larger than maxFileSize', async () => {
    const { context, post } = createContext();
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} maxFileSize={4} />,
    );

    const input = host.querySelector<HTMLInputElement>('input[type="file"]');
    const file = new File(['hello world'], 'big.txt', { type: 'text/plain' });
    Object.defineProperty(input, 'files', { value: [file], configurable: true });

    await React.act(async () => {
      input?.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(post).not.toHaveBeenCalled();
    expect(host.textContent).toContain('exceeds the maximum allowed size');
  });
  it('uploads files dropped onto the body when attachments already exist', async () => {
    const { context, post } = createContext({ files: [attachment('existing.pdf')] });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    expect(host.textContent).toContain('existing.pdf');

    const body = host.querySelector('[role="group"]') as HTMLElement;
    const file = new File(['hello'], 'dropped.txt', { type: 'text/plain' });

    await React.act(async () => {
      fireDrag(body, 'dragenter', [file]);
      fireDrag(body, 'dragover', [file]);
    });
    expect(body.querySelector('.lia-drag-overlay')).not.toBeNull();

    await React.act(async () => {
      fireDrag(body, 'drop', [file]);
    });

    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][0]).toContain("/add(FileName='dropped.txt')");
  });

  it('shows the drop overlay while dragging over a populated body', async () => {
    const { context } = createContext({ files: [attachment('existing.pdf')] });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    const body = host.querySelector('[role="group"]') as HTMLElement;
    const file = new File(['hello'], 'dropped.txt', { type: 'text/plain' });

    await React.act(async () => {
      fireDrag(body, 'dragenter', [file]);
    });

    expect(body.querySelector('.lia-drag-overlay')).not.toBeNull();

    await React.act(async () => {
      fireDrag(body, 'dragleave');
    });

    expect(body.querySelector('.lia-drag-overlay')).toBeNull();
  });

  it('ignores drags that carry no files', async () => {
    const { context, post } = createContext({ files: [attachment('existing.pdf')] });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} />,
    );

    const body = host.querySelector('[role="group"]') as HTMLElement;

    await React.act(async () => {
      fireDrag(body, 'dragenter');
      fireDrag(body, 'drop');
    });

    expect(post).not.toHaveBeenCalled();
  });

  it('does not accept drops when disabled', async () => {
    const { context, post } = createContext({ files: [attachment('existing.pdf')] });
    const host = await mount(
      <ListItemAttachments context={context} listId={LIST_ID} itemId={ITEM_ID} disabled />,
    );

    const body = host.querySelector('[role="group"]') as HTMLElement;
    const file = new File(['hello'], 'dropped.txt', { type: 'text/plain' });

    await React.act(async () => {
      fireDrag(body, 'dragenter', [file]);
      fireDrag(body, 'drop', [file]);
    });

    expect(post).not.toHaveBeenCalled();
  });
});
