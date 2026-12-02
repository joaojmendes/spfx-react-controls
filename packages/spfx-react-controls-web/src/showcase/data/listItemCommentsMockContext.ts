/**
 * listItemCommentsMockContext.ts
 *
 * In-memory stand-in for the SPFx `BaseComponentContext` used by the
 * ListItemComments showcase.
 *
 * The web application runs outside SharePoint, so `context.spHttpClient` does
 * not exist. This module implements the small slice of the SharePoint REST
 * `Comments` surface the control consumes — paged reads, `POST` of new
 * comments, `DELETE` of existing ones and the `like` / `unlike` actions —
 * against an in-memory store, so the showcase exercises the real control code
 * paths instead of a mocked UI.
 */

import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IListItemComment } from '@spteck/spfx-react-controls';

const WEB_URL = 'https://contoso.sharepoint.com/sites/intranet';
const LIST_ID = 'b1f2c3d4-0000-0000-0000-000000000000';

const MOCK_LATENCY_MS = 300;

const delay = (ms = MOCK_LATENCY_MS): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const minutesAgo = (minutes: number): string =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString();

/** Comments pre-loaded into the demo item. */
const createSeedComments = (): IListItemComment[] => [
  {
    id: '1',
    text: 'Kick-off is confirmed for Monday. I added the agenda to the project brief.',
    author: { name: 'Ada Lovelace', email: 'ada@contoso.com', jobTitle: 'Program manager' },
    createdDate: minutesAgo(2880),
    likeCount: 3,
    isLikedByUser: false,
    mentions: [],
  },
  {
    id: '2',
    text: 'Thanks @mention{0}! Budget numbers are in the spreadsheet, please review before Friday.',
    author: { name: 'Alan Turing', email: 'alan@contoso.com', jobTitle: 'Finance lead' },
    createdDate: minutesAgo(1440),
    likeCount: 1,
    isLikedByUser: true,
    mentions: [{ name: 'Ada Lovelace', email: 'ada@contoso.com' }],
  },
  {
    id: '3',
    text: 'Reviewed the deck — the timeline slide needs the new milestones.',
    author: { name: 'Grace Hopper', email: 'grace@contoso.com', jobTitle: 'Engineering manager' },
    createdDate: minutesAgo(180),
    likeCount: 0,
    isLikedByUser: false,
    mentions: [],
  },
  {
    id: '4',
    text: 'Good catch. I will update it today and ping @mention{0} when it is ready.',
    author: { name: 'Ada Lovelace', email: 'ada@contoso.com', jobTitle: 'Program manager' },
    createdDate: minutesAgo(45),
    likeCount: 2,
    isLikedByUser: false,
    mentions: [{ name: 'Grace Hopper', email: 'grace@contoso.com' }],
  },
];

interface IMockResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<unknown>;
}

const ok = (payload: unknown): IMockResponse => ({
  ok: true,
  status: 200,
  statusText: 'OK',
  json: async () => payload,
});

const fail = (status: number, statusText: string): IMockResponse => ({
  ok: false,
  status,
  statusText,
  json: async () => ({}),
});

/** Extracts the comment id from a `Comments(@a3)` URL segment. */
const readCommentId = (url: string): string => {
  const match = /Comments\(@a3\)/.test(url) ? /@a3='([^']*)'/.exec(url) : null;
  return match ? match[1].replace(/''/g, "'") : '';
};

/** Extracts the `$top` page size from a comments URL. */
const readPageSize = (url: string): number => {
  const match = /\$top=(\d+)/.exec(url);
  return match ? Number(match[1]) : 10;
};

/**
 * Creates a mock SPFx context backed by an in-memory comment store.
 *
 * @param comments - Initial comments of the demo item.
 */
export const createListItemCommentsMockContext = (
  comments: IListItemComment[] = createSeedComments(),
): BaseComponentContext => {
  const store = [...comments];
  let nextId = store.length + 1;

  const spHttpClient = {
    get: async (url: string): Promise<IMockResponse> => {
      await delay();
      if (!url.includes('/Comments')) {
        return fail(400, 'Bad Request');
      }

      const top = readPageSize(url);
      const start = Number(/[?&]\$skiptoken=(\d+)/.exec(url)?.[1] ?? 0);
      const page = store.slice(start, start + top);
      const hasMore = start + top < store.length;

      return ok({
        value: page.map((comment) => ({ ...comment })),
        ...(hasMore
          ? { '@odata.nextLink': `${url.split('?')[0]}?$top=${top}&$skiptoken=${start + top}` }
          : {}),
      });
    },
    post: async (url: string, _configuration: unknown, options?: unknown): Promise<IMockResponse> => {
      await delay();
      const commentId = readCommentId(url);

      if (url.endsWith('/like') || url.endsWith('/unlike')) {
        const target = store.find((comment) => comment.id === commentId);
        if (!target) {
          return fail(404, 'Not Found');
        }
        const liked = url.endsWith('/like');
        target.isLikedByUser = liked;
        target.likeCount = Math.max(0, (target.likeCount ?? 0) + (liked ? 1 : -1));
        return ok({});
      }

      if (commentId) {
        const index = store.findIndex((comment) => comment.id === commentId);
        if (index < 0) {
          return fail(404, 'Not Found');
        }
        store.splice(index, 1);
        return ok({});
      }

      const body = (options as { body?: string } | undefined)?.body;
      const payload = body ? (JSON.parse(body) as { text?: string }) : {};
      const created: IListItemComment = {
        id: String(nextId++),
        text: payload.text ?? '',
        author: { name: 'You', email: 'you@contoso.com', jobTitle: 'Showcase visitor' },
        createdDate: new Date().toISOString(),
        likeCount: 0,
        isLikedByUser: false,
        mentions: [],
      };
      store.push(created);
      return ok(created);
    },
  };

  return {
    spHttpClient,
    pageContext: { web: { absoluteUrl: WEB_URL } },
  } as unknown as BaseComponentContext;
};

/** List GUID used by the showcase samples. */
export const MOCK_COMMENTS_LIST_ID = LIST_ID;

/** Web URL used by the showcase samples. */
export const MOCK_COMMENTS_WEB_URL = WEB_URL;
