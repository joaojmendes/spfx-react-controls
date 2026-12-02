import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SPHttpClient } from "@microsoft/sp-http";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import { useLogging } from "../../hooks/useLogging";
import type { IFieldPickerPage, IFieldPickerPageItem } from "./IFieldPickerPage";
import type { IFieldPickerQueryOptions } from "./FieldPicker.helpers";
import {
  FIELD_PICKER_PAGE_SIZE,
  buildFieldsRequestUrl,
  isThrottlingError,
  mergeFieldPages,
  parseFieldsResponse,
} from "./FieldPicker.helpers";

/** Options accepted by {@link useFieldPickerData}. */
export interface IUseFieldPickerDataOptions extends IFieldPickerQueryOptions {
  /** Explicit SPFx context. Falls back to `useSPFxContext()` when omitted. */
  context?: BaseComponentContext;
  /** Absolute URL of the web whose fields are listed. */
  webAbsoluteUrl?: string;
  /** Number of fields requested per page. Defaults to {@link FIELD_PICKER_PAGE_SIZE}. */
  pageSize?: number;
  /** Debounce delay (ms) applied to search input. Defaults to `300`. */
  searchDebounceMs?: number;
  /** Changing this value discards the loaded pages and reloads the first page. */
  refreshToggle?: boolean;
  /** Optional fields request override (tests / custom routing). */
  loadFields?: (searchText: string, skip: number, top: number) => Promise<IFieldPickerPage>;
}

/** Return value of {@link useFieldPickerData}. */
export interface IUseFieldPickerDataReturn {
  /** Fields loaded so far (all pages, de-duplicated). */
  fields: IFieldPickerPageItem[];
  /** `true` while the first page of a query is loading. */
  isLoading: boolean;
  /** `true` while an additional page is loading. */
  isLoadingMore: boolean;
  /** `true` when more pages are available for the current query. */
  hasMore: boolean;
  /** Error message for the current query, if the last request failed. */
  error: string | undefined;
  /** Current (debounced) search text. Empty string means discovery mode. */
  query: string;
  /** Loads the first page for the current query if nothing is loaded yet. */
  ensureLoaded: () => void;
  /** Updates the search text (debounced) and resets pagination. */
  setSearchText: (value: string) => void;
  /** Loads the next page for the current query. */
  loadMore: () => void;
  /** Retries the failed request for the current query. */
  retry: () => void;
}

const DEFAULT_DEBOUNCE_MS = 300;
const ERROR_MESSAGE = "Unable to load fields. Please try again.";
/**
 * Maximum number of consecutive pages fetched in a single request when every
 * row of a page is filtered out. Bounds the work so a tenant whose results are
 * entirely filtered can never trigger an unbounded request loop.
 */
const MAX_EMPTY_PAGE_HOPS = 5;

/**
 * Owns the SharePoint fields data source for the FieldPicker: default
 * discovery, debounced search, server-side pagination and stale-request
 * protection.
 */
export function useFieldPickerData(
  options: IUseFieldPickerDataOptions = {},
): IUseFieldPickerDataReturn {
  const {
    pageSize = FIELD_PICKER_PAGE_SIZE,
    searchDebounceMs = DEFAULT_DEBOUNCE_MS,
    refreshToggle,
    loadFields,
    context: contextProp,
    webAbsoluteUrl,
    listId,
    filter,
    includeHidden,
    includeReadOnly,
    group,
    orderBy,
    excludeFields,
  } = options;

  const providedContext = useSPFxContext();
  const context = contextProp ?? providedContext;
  const { error: logError } = useLogging("FieldPicker");

  const [fields, setFields] = useState<IFieldPickerPageItem[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  /** Monotonic token used to discard stale responses. */
  const requestTokenRef = useRef(0);
  /** Offset of the next page for the current query. */
  const nextSkipRef = useRef(0);
  /** Guards against concurrent duplicate page requests. */
  const inFlightRef = useRef(false);
  /** Debounce timer for search input. */
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Tracks whether the component is still mounted. */
  const mountedRef = useRef(true);
  /** Latest query, readable from async callbacks without stale closures. */
  const queryRef = useRef("");

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const resolvedWebUrl = useMemo(
    () => webAbsoluteUrl ?? context?.pageContext.web.absoluteUrl,
    [context, webAbsoluteUrl],
  );

  const queryOptions = useMemo<IFieldPickerQueryOptions>(
    () => ({ listId, filter, includeHidden, includeReadOnly, group, orderBy, excludeFields }),
    [listId, filter, includeHidden, includeReadOnly, group, orderBy, excludeFields],
  );

  const runSearch = useCallback(
    async (searchText: string, skip: number, append: boolean): Promise<void> => {
      // A new query always supersedes whatever is running; only page appends
      // are serialised so the same offset is never requested twice.
      if (append && inFlightRef.current) return;

      const token = ++requestTokenRef.current;
      inFlightRef.current = true;
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
        setError(undefined);
      }

      try {
        let offset = skip;
        const collected: IFieldPickerPageItem[] = [];
        let hasMorePages = false;
        let hops = 0;

        for (;;) {
          const page = loadFields
            ? await loadFields(searchText, offset, pageSize)
            : await loadFieldsWithRest(
                context,
                resolvedWebUrl,
                queryOptions,
                searchText,
                offset,
                pageSize,
              );

          if (!mountedRef.current || token !== requestTokenRef.current) return;

          collected.push(...page.fields);

          // SharePoint paginates over the original row positions, so the offset
          // must advance by the raw rows consumed — never by the filtered count.
          const advanced = page.consumedHits > 0;
          offset += page.consumedHits;
          // A page that consumes no rows cannot advance, so stop paginating
          // instead of re-requesting the same offset forever.
          hasMorePages = page.hasMore && advanced;

          // Stop once something is displayable, once the service is exhausted,
          // or once the bounded number of consecutive empty pages is reached.
          if (!hasMorePages || collected.length > 0 || hops >= MAX_EMPTY_PAGE_HOPS) break;
          hops += 1;
        }

        setFields((previous) =>
          append ? mergeFieldPages(previous, collected) : mergeFieldPages([], collected),
        );
        setHasMore(hasMorePages);
        nextSkipRef.current = offset;
        setError(undefined);
      } catch (caught) {
        if (!mountedRef.current || token !== requestTokenRef.current) return;
        logError(
          isThrottlingError(caught)
            ? "Fields request was throttled by SharePoint"
            : "Fields request failed",
          caught instanceof Error ? caught : undefined,
        );
        setError(ERROR_MESSAGE);
        if (!append) setFields([]);
        setHasMore(false);
      } finally {
        // Only the request that still owns the token may release the guard,
        // otherwise a superseded request would unlock a newer one.
        if (token === requestTokenRef.current) {
          inFlightRef.current = false;
          if (mountedRef.current) {
            setIsLoading(false);
            setIsLoadingMore(false);
          }
        }
      }
    },
    [context, loadFields, logError, pageSize, queryOptions, resolvedWebUrl],
  );

  const ensureLoaded = useCallback(() => {
    if (inFlightRef.current || fields.length > 0 || isLoading) return;
    nextSkipRef.current = 0;
    void runSearch(queryRef.current, 0, false);
  }, [fields.length, isLoading, runSearch]);

  const setSearchText = useCallback(
    (value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        const nextQuery = value.trim();
        if (nextQuery === queryRef.current) return;

        queryRef.current = nextQuery;
        setQuery(nextQuery);
        nextSkipRef.current = 0;
        setFields([]);
        setHasMore(false);
        void runSearch(nextQuery, 0, false);
      }, searchDebounceMs);
    },
    [runSearch, searchDebounceMs],
  );

  const loadMore = useCallback(() => {
    if (inFlightRef.current || !hasMore || isLoading || isLoadingMore) return;
    void runSearch(queryRef.current, nextSkipRef.current, true);
  }, [hasMore, isLoading, isLoadingMore, runSearch]);

  const retry = useCallback(() => {
    nextSkipRef.current = 0;
    void runSearch(queryRef.current, 0, false);
  }, [runSearch]);

  // `refreshToggle` discards the cached pages and reloads the first page.
  // The first render is skipped so mounting never triggers a request.
  const refreshRef = useRef(refreshToggle);
  useEffect(() => {
    if (refreshRef.current === refreshToggle) return;
    refreshRef.current = refreshToggle;
    if (refreshToggle === undefined) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    nextSkipRef.current = 0;
    setFields([]);
    setHasMore(false);
    void runSearch(queryRef.current, 0, false);
  }, [refreshToggle, runSearch]);

  // Changing the data source (list id, filter, ordering, ...) invalidates the
  // loaded pages. The first render is skipped so mounting never triggers a
  // request; the picker still loads on focus through `ensureLoaded`.
  const queryOptionsRef = useRef(queryOptions);
  useEffect(() => {
    if (queryOptionsRef.current === queryOptions) return;
    queryOptionsRef.current = queryOptions;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    requestTokenRef.current += 1;
    inFlightRef.current = false;
    nextSkipRef.current = 0;
    setFields([]);
    setHasMore(false);
    setError(undefined);
    setIsLoading(false);
    setIsLoadingMore(false);
  }, [queryOptions]);

  return useMemo(
    () => ({
      fields,
      isLoading,
      isLoadingMore,
      hasMore,
      error,
      query,
      ensureLoaded,
      setSearchText,
      loadMore,
      retry,
    }),
    [
      fields,
      isLoading,
      isLoadingMore,
      hasMore,
      error,
      query,
      ensureLoaded,
      setSearchText,
      loadMore,
      retry,
    ],
  );
}

/**
 * Calls the SharePoint fields REST endpoint through the SPFx `SPHttpClient`.
 * Requests run as the signed-in user, so results are trimmed to what that user
 * can already access.
 */
async function loadFieldsWithRest(
  context: BaseComponentContext | undefined,
  webAbsoluteUrl: string | undefined,
  queryOptions: IFieldPickerQueryOptions,
  searchText: string,
  skip: number,
  top: number,
): Promise<IFieldPickerPage> {
  if (!context) {
    throw new Error("SPFx context is not available. Wrap the picker in SPFxControlsProvider.");
  }
  if (!webAbsoluteUrl) {
    throw new Error("The target web URL could not be resolved from the SPFx context.");
  }

  const url = buildFieldsRequestUrl(webAbsoluteUrl, queryOptions, skip, top, searchText);
  const response = await context.spHttpClient.get(url, SPHttpClient.configurations.v1, {
    headers: { Accept: "application/json;odata=nometadata" },
  });

  if (!response.ok) {
    const failure = new Error(
      `SharePoint REST returned ${response.status}: ${response.statusText}`,
    ) as Error & { statusCode: number };
    failure.statusCode = response.status;
    throw failure;
  }

  const body: unknown = await response.json();
  return parseFieldsResponse(body, queryOptions.excludeFields, top);
}
