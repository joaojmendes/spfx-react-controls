import { useEffect, useMemo, useState } from 'react';
import { useLogging } from '../../hooks/useLogging';
import { useSPFxContext } from '../../spfx/useSPFxContext';
import { loadContentTypesWithRest } from './ContentTypePicker.helpers';
import type {
  IContentTypePickerContentType,
  IContentTypePickerProps,
  IContentTypePickerQueryOptions,
} from './IContentTypePickerProps';

interface IContentTypePickerData {
  contentTypes: IContentTypePickerContentType[];
  isLoading: boolean;
  hasError: boolean;
  retry: () => void;
}

const EMPTY_CATALOG: IContentTypePickerContentType[] = [];

export function useContentTypePickerData(
  props: IContentTypePickerProps,
  enabled: boolean,
): IContentTypePickerData {
  const { context: explicitContext, loadContentTypes, listId, group, includeHidden, includeReadOnly, filter, orderBy } = props;
  const providerContext = useSPFxContext();
  const context = explicitContext ?? providerContext;
  const client = loadContentTypes ? undefined : context?.spHttpClient;
  const webAbsoluteUrl = props.webAbsoluteUrl ?? context?.pageContext.web.absoluteUrl;
  const { error: logError } = useLogging('ContentTypePicker');
  const [attempt, setAttempt] = useState(0);

  const request = useMemo(() => {
    if (!enabled) return undefined;
    const query: IContentTypePickerQueryOptions = {
      listId, webAbsoluteUrl, group, includeHidden, includeReadOnly, filter, orderBy,
    };
    const load = (signal: AbortSignal): Promise<IContentTypePickerContentType[]> =>
      loadContentTypes
        ? loadContentTypes(query, signal)
        : loadContentTypesWithRest(client, query, signal);
    return { load, attempt };
  }, [enabled, listId, webAbsoluteUrl, group, includeHidden, includeReadOnly, filter, orderBy, loadContentTypes, client, attempt]);

  const [result, setResult] = useState<{
    request: NonNullable<typeof request>;
    contentTypes?: IContentTypePickerContentType[];
  }>();

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const run = async (): Promise<void> => {
      try {
        const contentTypes = await request.load(controller.signal);
        if (!controller.signal.aborted) setResult({ request, contentTypes });
      } catch (error) {
        if (controller.signal.aborted) return;
        logError('Content type request failed', error instanceof Error ? error : undefined);
        setResult({ request });
      }
    };
    void run();
    return () => controller.abort();
  }, [request, logError]);

  const current = result?.request === request ? result : undefined;
  return {
    contentTypes: current?.contentTypes ?? EMPTY_CATALOG,
    isLoading: request !== undefined && current === undefined,
    hasError: current !== undefined && current.contentTypes === undefined,
    retry: () => setAttempt((previous) => previous + 1),
  };
}
