// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { ListItemComments } from './ListItemComments';
import {
  CommentsSortOrder,
  type IListItemComment,
  type IListItemCommentsHandle,
} from './IListItemCommentsProps';
import {
  buildCommentUrl,
  buildCommentsUrl,
  buildLikeCommentUrl,
  buildUnlikeCommentUrl,
  encodeCommentText,
} from './useListItemComments';
import {
  formatRelativeTime,
  getInitials,
  splitCommentText,
} from './ListItemComments';
import { useListItemCommentsStyles } from './useListItemCommentsStyles';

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

const comment = (id: string, text: string, overrides: Partial<IListItemComment> = {}): IListItemComment => ({
  id,
  text,
  author: { name: 'Ada Lovelace', email: 'ada@contoso.com' },
  createdDate: '2024-05-01T10:00:00Z',
  likeCount: 0,
  isLikedByUser: false,
  mentions: [],
  ...overrides,
});

interface IFakeContextOptions {
  comments?: IListItemComment[];
  nextLink?: string;
  failGet?: boolean;
  failPost?: boolean;
}

function createContext(options: IFakeContextOptions = {}) {
  const { comments = [], nextLink, failGet = false, failPost = false } = options;
  const get = vi.fn(async (_url: string) => ({
    ok: !failGet,
    status: failGet ? 500 : 200,
    statusText: failGet ? 'Internal Server Error' : 'OK',
    json: async () => ({ value: comments, '@odata.nextLink': nextLink }),
  }));
  const post = vi.fn(async (_url: string, _configuration?: unknown, _options?: unknown) => ({
    ok: !failPost,
    status: failPost ? 500 : 200,
    statusText: failPost ? 'Internal Server Error' : 'OK',
    json: async () => comment('99', 'posted'),
  }));

  const context = {
    spHttpClient: { get, post },
    pageContext: { web: { absoluteUrl: WEB_URL } },
  } as unknown as BaseComponentContext;

  return { context, get, post };
}

async function render(element: React.ReactElement): Promise<HTMLDivElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return container;
}

describe('ListItemComments URL helpers', () => {
  it('builds the comments collection URL with the page size', () => {
    expect(buildCommentsUrl(WEB_URL, LIST_ID, ITEM_ID, 10)).toBe(
      `${WEB_URL}/_api/web/lists(@a1)/GetItemById(@a2)/Comments()?@a1='${LIST_ID}'&@a2='42'&$top=10`,
    );
  });

  it('omits $top when no page size is given', () => {
    expect(buildCommentsUrl(WEB_URL, LIST_ID, ITEM_ID)).not.toContain('$top');
  });

  it('builds the single comment, like and unlike URLs', () => {
    const base = `${WEB_URL}/_api/web/lists(@a1)/GetItemById(@a2)/Comments(@a3)?@a1='${LIST_ID}'&@a2='42'&@a3='7'`;
    expect(buildCommentUrl(WEB_URL, LIST_ID, ITEM_ID, '7')).toBe(base);
    expect(buildLikeCommentUrl(WEB_URL, LIST_ID, ITEM_ID, '7')).toBe(`${base}/like`);
    expect(buildUnlikeCommentUrl(WEB_URL, LIST_ID, ITEM_ID, '7')).toBe(`${base}/unlike`);
  });

  it('escapes single quotes in the list id', () => {
    expect(buildCommentsUrl(WEB_URL, "a'b", ITEM_ID)).toContain("@a1='a''b'");
  });

  it('encodes the characters SharePoint rejects in comment bodies', () => {
    expect(encodeCommentText('<b>a & b</b>')).toBe(
      '&#60;b&#62;a &#38; b&#60;/b&#62;',
    );
    expect(encodeCommentText('')).toBe('');
  });
});

describe('ListItemComments text helpers', () => {
  it('splits mention placeholders into segments', () => {
    const segments = splitCommentText('Hi @mention{0}, ping @mention{1}!', [
      { name: 'Ada', email: 'ada@contoso.com' },
      { name: 'Alan', email: 'alan@contoso.com' },
    ]);

    expect(segments).toEqual([
      { type: 'text', value: 'Hi ' },
      { type: 'mention', value: 'Ada' },
      { type: 'text', value: ', ping ' },
      { type: 'mention', value: 'Alan' },
      { type: 'text', value: '!' },
    ]);
  });

  it('falls back to the raw placeholder when the mention is missing', () => {
    expect(splitCommentText('Hi @mention{3}', [])).toEqual([
      { type: 'text', value: 'Hi ' },
      { type: 'mention', value: '@mention{3}' },
    ]);
  });

  it('derives initials from the display name', () => {
    expect(getInitials('Ada Lovelace')).toBe('AL');
    expect(getInitials('Ada')).toBe('A');
    expect(getInitials('')).toBe('');
  });

  it('formats dates as relative time', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    expect(formatRelativeTime(twoHoursAgo, 'en')).toBe('2 hours ago');
    expect(formatRelativeTime('not-a-date', 'en')).toBe('');
  });
});

describe('ListItemComments component', () => {
  it('renders the empty state when the item has no comments', async () => {
    const { context } = createContext();
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    expect(container.textContent).toContain('No comments yet');
  });

  it('lists the comments returned by SharePoint', async () => {
    const { context } = createContext({
      comments: [comment('1', 'First comment'), comment('2', 'Second comment')],
    });
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    expect(container.textContent).toContain('First comment');
    expect(container.textContent).toContain('Second comment');
    expect(container.textContent).toContain('Ada Lovelace');
  });

  it('renders mentions as highlighted segments', async () => {
    const { context } = createContext({
      comments: [
        comment('1', 'Hi @mention{0}', {
          mentions: [{ name: 'Alan Turing', email: 'alan@contoso.com' }],
        }),
      ],
    });
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    expect(container.textContent).toContain('@Alan Turing');
  });

  it('highlights the comment referenced by highlightedCommentId', async () => {
    const { context } = createContext({
      comments: [comment('1', 'First'), comment('2', 'Second')],
    });
    const container = await render(
      <ListItemComments
        context={context}
        listId={LIST_ID}
        itemId={ITEM_ID}
        highlightedCommentId="2"
      />,
    );

    const highlighted = container.querySelector('[data-comment-id="2"]');
    expect(highlighted?.className).toContain(useListItemCommentsStyles().commentHighlighted);
  });

  it('reverses the order when sorting oldest first', async () => {
    const { context } = createContext({
      comments: [comment('1', 'Newest'), comment('2', 'Oldest')],
    });
    const container = await render(
      <ListItemComments
        context={context}
        listId={LIST_ID}
        itemId={ITEM_ID}
        sortOrder={CommentsSortOrder.Oldest}
      />,
    );

    const ids = Array.from(container.querySelectorAll('[data-comment-id]')).map((node) =>
      node.getAttribute('data-comment-id'),
    );
    expect(ids).toEqual(['2', '1']);
  });

  it('posts a comment through the composer', async () => {
    const { context, post } = createContext();
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
    await React.act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        'value',
      )?.set;
      setter?.call(textarea, 'Hello team');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const postButton = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Post'),
    );
    expect(textarea.value).toBe('Hello team');
    expect(postButton).not.toBeUndefined();
    expect(postButton?.disabled).toBe(false);
    await React.act(async () => {
      postButton?.click();
    });

    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][0]).toContain('/Comments()');
  });

  it('deletes a comment after confirmation', async () => {
    const { context, post } = createContext({ comments: [comment('5', 'Delete me')] });
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    const deleteButton = container.querySelector(
      'button[aria-label="Delete comment"]',
    ) as HTMLButtonElement;
    await React.act(async () => {
      deleteButton.click();
    });

    const confirm = Array.from(document.querySelectorAll('button')).find(
      (button) => button.textContent === 'Delete',
    );
    await React.act(async () => {
      confirm?.click();
    });

    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][0]).toContain("Comments(@a3)?@a1=");
  });

  it('likes a comment that the current user has not liked', async () => {
    const { context, post } = createContext({ comments: [comment('5', 'Like me')] });
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    const likeButton = container.querySelector(
      'button[aria-label="Like comment"]',
    ) as HTMLButtonElement;
    await React.act(async () => {
      likeButton.click();
    });

    expect(post.mock.calls[0][0]).toContain('/like');
  });

  it('unlikes a comment that the current user already liked', async () => {
    const { context, post } = createContext({
      comments: [comment('5', 'Liked', { isLikedByUser: true, likeCount: 1 })],
    });
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    const unlikeButton = container.querySelector(
      'button[aria-label="Remove like"]',
    ) as HTMLButtonElement;
    await React.act(async () => {
      unlikeButton.click();
    });

    expect(post.mock.calls[0][0]).toContain('/unlike');
  });

  it('hides the composer when allowComments is false', async () => {
    const { context } = createContext();
    const container = await render(
      <ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} allowComments={false} />,
    );

    expect(container.querySelector('textarea')).toBeNull();
  });

  it('shows an error message when loading fails', async () => {
    const { context } = createContext({ failGet: true });
    const container = await render(<ListItemComments context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    expect(container.textContent).toContain('Unable to load the comments');
  });

  it('exposes an imperative handle', async () => {
    const { context, get } = createContext();
    const ref = React.createRef<IListItemCommentsHandle>();
    await render(<ListItemComments ref={ref} context={context} listId={LIST_ID} itemId={ITEM_ID} />);

    expect(get).toHaveBeenCalledTimes(1);
    await React.act(async () => {
      await ref.current?.refresh();
    });
    expect(get).toHaveBeenCalledTimes(2);
  });
});
