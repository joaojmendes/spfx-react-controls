import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SPHttpClient } from '@microsoft/sp-http';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { useSPFxContext } from '../../spfx/useSPFxContext';
import { useLogging } from '../../hooks/useLogging';
import type {
  IListItemComment,
  IListItemCommentMention,
} from './IListItemCommentsProps';

/** Options accepted by {@link useListItemComments}. */
export interface IUseListItemCommentsOptions {
  /** Explicit SPFx context. Falls back to `useSPFxContext()` when omitted. */
  context?: BaseComponentContext;
  /** GUID of the list that owns the item. */
  listId: string;
  /** Id of the item whose comments are managed. */
  itemId: number | string;
  /** Absolute URL of the web that owns the list. */
  webUrl?: string;
  /** Number of comments fetched per page. */
  numberCommentsPerPage?: number;
  /** Fired after a comment is posted. */
  onCommentAdded?: (comment: IListItemComment) => void;
  /** Fired after a comment is deleted. */
  onCommentDeleted?: (commentId: string) => void;
  /** Fired when a REST call fails. */
  onError?: (error: Error) => void;
}

/** Return value of {@link useListItemComments}. */
export interface IUseListItemCommentsReturn {
  /** Comments loaded so far, in the order returned by SharePoint. */
  comments: IListItemComment[];
  /** `true` while the first page is being loaded. */
  isLoading: boolean;
  /** `true` while an additional page is being loaded. */
  isLoadingMore: boolean;
  /** `true` while a write operation is in flight. */
  isBusy: boolean;
  /** `true` when SharePoint reported another page of comments. */
  hasMore: boolean;
  /** Last error raised by the hook. */
  error: Error | undefined;
  /** Reloads the first page of comments. */
  reload: () => Promise<void>;
  /** Loads the next page of comments. */
  loadMore: () => Promise<void>;
  /** Posts a new comment. */
  addComment: (text: string, mentions?: IListItemCommentMention[]) => Promise<void>;
  /** Deletes a comment. */
  deleteComment: (commentId: string) => Promise<void>;
  /** Likes or unlikes a comment. */
  toggleLike: (comment: IListItemComment) => Promise<void>;
  /** Clears the current error. */
  clearError: () => void;
}

const JSON_HEADERS = { Accept: 'application/json;odata=nometadata' };

/** Escapes a value used inside an OData string literal. */
export const escapeCommentODataString = (value: string): string => value.replace(/'/g, "''");

/**
 * Encodes the characters SharePoint rejects in comment bodies.
 *
 * Mirrors the PnP `GeneralHelper.encodeText` helper so the stored text is
 * identical to the one produced by the reference control.
 */
export const encodeCommentText = (text: string): string =>
  text ? text.replace(/[<>&'"\\]/g, (char) => `&#${char.charCodeAt(0)};`) : '';

/** Builds the `Comments` collection URL of a list item. */
export const buildCommentsUrl = (
  webUrl: string,
  listId: string,
  itemId: number | string,
  top?: number,
): string => {
  const base = `${webUrl.replace(/\/$/, '')}/_api/web/lists(@a1)/GetItemById(@a2)/Comments()`;
  const params = [`@a1='${escapeCommentODataString(listId)}'`, `@a2='${escapeCommentODataString(String(itemId))}'`];
  if (top) {
    params.push(`$top=${top}`);
  }
  return `${base}?${params.join('&')}`;
};

/** Builds the URL of a single comment. */
export const buildCommentUrl = (
  webUrl: string,
  listId: string,
  itemId: number | string,
  commentId: string,
): string =>
  `${webUrl.replace(/\/$/, '')}/_api/web/lists(@a1)/GetItemById(@a2)/Comments(@a3)?@a1='${escapeCommentODataString(
    listId,
  )}'&@a2='${escapeCommentODataString(String(itemId))}'&@a3='${escapeCommentODataString(commentId)}'`;

/** Builds the URL used to like a comment. */
export const buildLikeCommentUrl = (
  webUrl: string,
  listId: string,
  itemId: number | string,
  commentId: string,
): string => `${buildCommentUrl(webUrl, listId, itemId, commentId)}/like`;

/** Builds the URL used to unlike a comment. */
export const buildUnlikeCommentUrl = (
  webUrl: string,
  listId: string,
  itemId: number | string,
  commentId: string,
): string => `${buildCommentUrl(webUrl, listId, itemId, commentId)}/unlike`;

const toError = (
  response: { status: number; statusText: string },
  fallback: string,
): Error => {
  const failure = new Error(
    `${fallback} (${response.status} ${response.statusText})`,
  ) as Error & { statusCode: number };
  failure.statusCode = response.status;
  return failure;
};

interface ICommentsPage {
  value?: IListItemComment[];
  '@odata.nextLink'?: string;
}

/**
 * Loads, posts, deletes and likes the comments of a SharePoint list item.
 *
 * Uses the SharePoint REST `Comments` API through `context.spHttpClient`, so
 * it works in every SPFx host (SharePoint, Teams, Outlook) without extra
 * permissions.
 */
export const useListItemComments = (
  options: IUseListItemCommentsOptions,
): IUseListItemCommentsReturn => {
  const {
    context: explicitContext,
    listId,
    itemId,
    webUrl,
    numberCommentsPerPage = 10,
    onCommentAdded,
    onCommentDeleted,
    onError,
  } = options;

  const providedContext = useSPFxContext();
  const context = explicitContext ?? providedContext;
  const { error: logError } = useLogging('ListItemComments');

  const [comments, setComments] = useState<IListItemComment[]>([]);
  const [nextLink, setNextLink] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<Error | undefined>(undefined);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const absoluteWebUrl = useMemo(
    () => webUrl ?? context?.pageContext?.web?.absoluteUrl ?? '',
    [webUrl, context],
  );

  const reportError = useCallback(
    (err: Error) => {
      logError('ListItemComments request failed', err);
      if (mountedRef.current) {
        setError(err);
      }
      onError?.(err);
    },
    [logError, onError],
  );

  const clearError = useCallback(() => setError(undefined), []);

  const readPage = useCallback(
    async (url: string): Promise<ICommentsPage> => {
      if (!context) {
        throw new Error('A SharePoint context is required to load comments.');
      }
      const response = await context.spHttpClient.get(url, SPHttpClient.configurations.v1, {
        headers: JSON_HEADERS,
      });
      if (!response.ok) {
        throw toError(response, 'Unable to load the comments');
      }
      return (await response.json()) as ICommentsPage;
    },
    [context],
  );

  const reload = useCallback(async (): Promise<void> => {
    if (!context || !absoluteWebUrl || !listId || !itemId) {
      setComments([]);
      setNextLink(undefined);
      return;
    }

    setIsLoading(true);
    try {
      const page = await readPage(
        buildCommentsUrl(absoluteWebUrl, listId, itemId, numberCommentsPerPage),
      );
      if (mountedRef.current) {
        setComments(page.value ?? []);
        setNextLink(page['@odata.nextLink']);
        setError(undefined);
      }
    } catch (err) {
      reportError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [context, absoluteWebUrl, listId, itemId, numberCommentsPerPage, readPage, reportError]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const loadMore = useCallback(async (): Promise<void> => {
    if (!nextLink || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);
    try {
      const page = await readPage(nextLink);
      if (mountedRef.current) {
        setComments((current) => [...current, ...(page.value ?? [])]);
        setNextLink(page['@odata.nextLink']);
      }
    } catch (err) {
      reportError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      if (mountedRef.current) {
        setIsLoadingMore(false);
      }
    }
  }, [nextLink, isLoadingMore, readPage, reportError]);

  const addComment = useCallback(
    async (text: string, mentions: IListItemCommentMention[] = []): Promise<void> => {
      if (!context || !absoluteWebUrl) {
        reportError(new Error('A SharePoint context is required to post comments.'));
        return;
      }
      if (!text.trim()) {
        return;
      }

      setIsBusy(true);
      try {
        const response = await context.spHttpClient.post(
          buildCommentsUrl(absoluteWebUrl, listId, itemId),
          SPHttpClient.configurations.v1,
          {
            headers: { ...JSON_HEADERS, 'Content-Type': 'application/json;odata=nometadata' },
            body: JSON.stringify({
              text: encodeCommentText(text),
              mentions: mentions.map((mention) => ({ email: mention.email, name: mention.name })),
            }),
          },
        );

        if (!response.ok) {
          throw toError(response, 'Unable to post the comment');
        }

        const created = (await response.json()) as IListItemComment;
        await reload();
        onCommentAdded?.(created);
      } catch (err) {
        reportError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (mountedRef.current) {
          setIsBusy(false);
        }
      }
    },
    [context, absoluteWebUrl, listId, itemId, reload, onCommentAdded, reportError],
  );

  const deleteComment = useCallback(
    async (commentId: string): Promise<void> => {
      if (!context || !absoluteWebUrl) {
        reportError(new Error('A SharePoint context is required to delete comments.'));
        return;
      }

      setIsBusy(true);
      try {
        const response = await context.spHttpClient.post(
          buildCommentUrl(absoluteWebUrl, listId, itemId, commentId),
          SPHttpClient.configurations.v1,
          {
            headers: { ...JSON_HEADERS, 'X-HTTP-Method': 'DELETE' },
          },
        );

        if (!response.ok) {
          throw toError(response, 'Unable to delete the comment');
        }

        await reload();
        onCommentDeleted?.(commentId);
      } catch (err) {
        reportError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (mountedRef.current) {
          setIsBusy(false);
        }
      }
    },
    [context, absoluteWebUrl, listId, itemId, reload, onCommentDeleted, reportError],
  );

  const toggleLike = useCallback(
    async (comment: IListItemComment): Promise<void> => {
      if (!context || !absoluteWebUrl) {
        reportError(new Error('A SharePoint context is required to like comments.'));
        return;
      }

      const url = comment.isLikedByUser
        ? buildUnlikeCommentUrl(absoluteWebUrl, listId, itemId, comment.id)
        : buildLikeCommentUrl(absoluteWebUrl, listId, itemId, comment.id);

      setIsBusy(true);
      try {
        const response = await context.spHttpClient.post(url, SPHttpClient.configurations.v1, {
          headers: JSON_HEADERS,
        });

        if (!response.ok) {
          throw toError(response, 'Unable to update the comment like');
        }

        await reload();
      } catch (err) {
        reportError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (mountedRef.current) {
          setIsBusy(false);
        }
      }
    },
    [context, absoluteWebUrl, listId, itemId, reload, reportError],
  );

  return {
    comments,
    isLoading,
    isLoadingMore,
    isBusy,
    hasMore: Boolean(nextLink),
    error,
    reload,
    loadMore,
    addComment,
    deleteComment,
    toggleLike,
    clearError,
  };
};
