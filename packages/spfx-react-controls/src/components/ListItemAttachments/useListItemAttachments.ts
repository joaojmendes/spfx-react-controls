import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SPHttpClient } from '@microsoft/sp-http';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { useSPFxContext } from '../../spfx/useSPFxContext';
import { useLogging } from '../../hooks/useLogging';
import type { IListItemAttachmentFile } from './IListItemAttachmentsProps';

/** Options accepted by {@link useListItemAttachments}. */
export interface IUseListItemAttachmentsOptions {
  /** Explicit SPFx context. Falls back to `useSPFxContext()` when omitted. */
  context?: BaseComponentContext;
  /** GUID of the list that owns the item. */
  listId: string;
  /** Id of the item. `0` / `undefined` means "new item" mode. */
  itemId?: number;
  /** Absolute URL of the web that owns the list. */
  webUrl?: string;
  /** Maximum size, in bytes, allowed for a single attachment. */
  maxFileSize?: number;
  /** Maximum number of attachments allowed on the item. */
  maxAttachments?: number;
  /** Fired after an attachment is added or removed. */
  onAttachmentChange?: (itemData: unknown) => void;
  /** Fired when a REST call fails. */
  onError?: (error: Error) => void;
}

/** Return value of {@link useListItemAttachments}. */
export interface IUseListItemAttachmentsReturn {
  /** Attachments currently stored on the item. */
  files: IListItemAttachmentFile[];
  /** Files picked while the item did not exist yet. */
  pendingFiles: File[];
  /** `true` while the attachments are being loaded. */
  isLoading: boolean;
  /** `true` while an upload or a delete is in flight. */
  isBusy: boolean;
  /** Last error raised by the hook. */
  error: Error | undefined;
  /** Reloads the attachments from SharePoint. */
  reload: () => Promise<void>;
  /** Adds files to the item (or stages them when `itemId` is falsy). */
  addFiles: (files: File[]) => Promise<void>;
  /** Recycles an attachment (or drops it from the staged list). */
  deleteFile: (file: IListItemAttachmentFile) => Promise<void>;
  /** Uploads every staged file to `itemId`. */
  uploadPending: (itemId: number) => Promise<void>;
  /** Clears the current error. */
  clearError: () => void;
}

const ATTACHMENT_SELECT =
  'FileName,ServerRelativeUrl,Length,TimeLastModified';

/** Removes the characters SharePoint rejects in attachment names. */
export const sanitizeAttachmentFileName = (fileName: string): string =>
  fileName.replace(/[~#%&*{}\\:<>?/+|"]/gi, '');

/** Escapes a value used inside an OData string literal. */
export const escapeODataString = (value: string): string => value.replace(/'/g, "''");

/**
 * Builds the `AttachmentFiles` collection path for a list item, without the
 * query string. Operations such as `/add(...)` must be appended to the path,
 * never after the query string.
 */
const attachmentFilesPath = (webUrl: string): string =>
  `${webUrl.replace(/\/$/, '')}/_api/web/lists(@listId)/items(@itemId)/AttachmentFiles`;

/** Builds the query string that binds `@listId` and `@itemId`. */
const attachmentFilesQuery = (listId: string, itemId: number): string =>
  `@listId=guid'${escapeODataString(listId)}'&@itemId=${itemId}`;

/** Builds the `AttachmentFiles` collection URL for a list item. */
export const buildAttachmentFilesUrl = (
  webUrl: string,
  listId: string,
  itemId: number,
  select?: string,
): string => {
  const params = [attachmentFilesQuery(listId, itemId)];
  if (select) {
    params.push(`$select=${select}`);
  }
  return `${attachmentFilesPath(webUrl)}?${params.join('&')}`;
};

/** Builds the URL used to add an attachment to a list item. */
export const buildAddAttachmentUrl = (
  webUrl: string,
  listId: string,
  itemId: number,
  fileName: string,
): string =>
  `${attachmentFilesPath(webUrl)}/add(FileName='${escapeODataString(
    sanitizeAttachmentFileName(fileName),
  )}')?${attachmentFilesQuery(listId, itemId)}`;

/** Builds the URL used to recycle an attachment of a list item. */
export const buildDeleteAttachmentUrl = (
  webUrl: string,
  listId: string,
  itemId: number,
  fileName: string,
): string =>
  `${attachmentFilesPath(webUrl)}/getByFileName('${escapeODataString(
    fileName,
  )}')/RecycleObject?${attachmentFilesQuery(listId, itemId)}`;

/** Builds the URL used to read the item (needed to refresh its `ETag`). */
export const buildItemUrl = (webUrl: string, listId: string, itemId: number): string =>
  `${webUrl.replace(/\/$/, '')}/_api/web/lists(@listId)/items(@itemId)?@listId=guid'${escapeODataString(
    listId,
  )}'&@itemId=${itemId}`;

const JSON_HEADERS = { Accept: 'application/json;odata=nometadata' };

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

/**
 * Loads, adds and removes the attachments of a SharePoint list item.
 *
 * Uses the SharePoint REST API through `context.spHttpClient`, so it works in
 * every SPFx host (SharePoint, Teams, Outlook) without extra permissions.
 */
export const useListItemAttachments = (
  options: IUseListItemAttachmentsOptions,
): IUseListItemAttachmentsReturn => {
  const {
    context: explicitContext,
    listId,
    itemId,
    webUrl,
    maxFileSize,
    maxAttachments,
    onAttachmentChange,
    onError,
  } = options;

  const providedContext = useSPFxContext();
  const context = explicitContext ?? providedContext;
  const { error: logError } = useLogging('ListItemAttachments');

  const [files, setFiles] = useState<IListItemAttachmentFile[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
      logError('ListItemAttachments request failed', err);
      if (mountedRef.current) {
        setError(err);
      }
      onError?.(err);
    },
    [logError, onError],
  );

  const clearError = useCallback(() => setError(undefined), []);

  const readItem = useCallback(async (): Promise<unknown> => {
    if (!context || !absoluteWebUrl || !itemId) {
      return undefined;
    }
    const response = await context.spHttpClient.get(
      buildItemUrl(absoluteWebUrl, listId, itemId),
      SPHttpClient.configurations.v1,
      { headers: JSON_HEADERS },
    );
    if (!response.ok) {
      return undefined;
    }
    return response.json();
  }, [context, absoluteWebUrl, listId, itemId]);

  const reload = useCallback(async (): Promise<void> => {
    if (!context || !absoluteWebUrl || !listId || !itemId) {
      setFiles([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await context.spHttpClient.get(
        buildAttachmentFilesUrl(absoluteWebUrl, listId, itemId, ATTACHMENT_SELECT),
        SPHttpClient.configurations.v1,
        { headers: JSON_HEADERS },
      );

      if (!response.ok) {
        throw toError(response, 'Unable to load the attachments');
      }

      const body = (await response.json()) as { value?: IListItemAttachmentFile[] };
      if (mountedRef.current) {
        setFiles(body.value ?? []);
        setError(undefined);
      }
    } catch (err) {
      reportError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [context, absoluteWebUrl, listId, itemId, reportError]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const uploadOne = useCallback(
    async (file: File, targetItemId: number): Promise<void> => {
      if (!context || !absoluteWebUrl) {
        throw new Error('A SharePoint context is required to upload attachments.');
      }

      const response = await context.spHttpClient.post(
        buildAddAttachmentUrl(absoluteWebUrl, listId, targetItemId, file.name),
        SPHttpClient.configurations.v1,
        {
          headers: JSON_HEADERS,
          body: file,
        },
      );

      if (!response.ok) {
        throw toError(response, `Unable to upload "${file.name}"`);
      }
    },
    [context, absoluteWebUrl, listId],
  );

  const addFiles = useCallback(
    async (incoming: File[]): Promise<void> => {
      if (!incoming.length) {
        return;
      }

      const accepted: File[] = [];
      for (const file of incoming) {
        if (maxFileSize && file.size > maxFileSize) {
          reportError(new Error(`"${file.name}" exceeds the maximum allowed size.`));
          continue;
        }
        accepted.push(file);
      }

      if (!accepted.length) {
        return;
      }

      if (maxAttachments && files.length + pendingFiles.length + accepted.length > maxAttachments) {
        reportError(new Error('The maximum number of attachments was reached.'));
        return;
      }

      if (!itemId) {
        setPendingFiles((current) => [...current, ...accepted]);
        return;
      }

      setIsBusy(true);
      try {
        for (const file of accepted) {
          await uploadOne(file, itemId);
        }
        await reload();
        const item = await readItem();
        if (item) {
          onAttachmentChange?.(item);
        }
      } catch (err) {
        reportError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (mountedRef.current) {
          setIsBusy(false);
        }
      }
    },
    [
      files.length,
      pendingFiles.length,
      itemId,
      maxAttachments,
      maxFileSize,
      uploadOne,
      reload,
      readItem,
      onAttachmentChange,
      reportError,
    ],
  );

  const deleteFile = useCallback(
    async (file: IListItemAttachmentFile): Promise<void> => {
      if (!itemId) {
        setPendingFiles((current) => current.filter((pending) => pending.name !== file.FileName));
        return;
      }

      if (!context || !absoluteWebUrl) {
        reportError(new Error('A SharePoint context is required to delete attachments.'));
        return;
      }

      setIsBusy(true);
      try {
        const response = await context.spHttpClient.post(
          buildDeleteAttachmentUrl(absoluteWebUrl, listId, itemId, file.FileName),
          SPHttpClient.configurations.v1,
          {
            headers: { ...JSON_HEADERS, 'X-HTTP-Method': 'DELETE' },
          },
        );

        if (!response.ok) {
          throw toError(response, `Unable to delete "${file.FileName}"`);
        }

        await reload();
        const item = await readItem();
        if (item) {
          onAttachmentChange?.(item);
        }
      } catch (err) {
        reportError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (mountedRef.current) {
          setIsBusy(false);
        }
      }
    },
    [context, absoluteWebUrl, listId, itemId, reload, readItem, onAttachmentChange, reportError],
  );

  const uploadPending = useCallback(
    async (targetItemId: number): Promise<void> => {
      if (!pendingFiles.length) {
        return;
      }

      setIsBusy(true);
      try {
        for (const file of pendingFiles) {
          await uploadOne(file, targetItemId);
        }
        if (mountedRef.current) {
          setPendingFiles([]);
        }
        const item = await readItem();
        if (item) {
          onAttachmentChange?.(item);
        }
      } catch (err) {
        reportError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        if (mountedRef.current) {
          setIsBusy(false);
        }
      }
    },
    [pendingFiles, uploadOne, readItem, onAttachmentChange, reportError],
  );

  return {
    files,
    pendingFiles,
    isLoading,
    isBusy,
    error,
    reload,
    addFiles,
    deleteFile,
    uploadPending,
    clearError,
  };
};
