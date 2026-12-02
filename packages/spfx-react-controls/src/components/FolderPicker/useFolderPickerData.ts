import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SPHttpClient } from "@microsoft/sp-http";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import { useLogging } from "../../hooks/useLogging";
import type { IFolderPickerPage, IFolderPickerPageItem } from "./IFolderPickerPage";
import {
  FOLDER_PICKER_PAGE_SIZE,
  buildFoldersRequestUrl,
  getFoldersErrorMessage,
  getParentFolderUrl,
  isThrottlingError,
  mergeFolderPages,
  parseFoldersResponse,
  trimTrailingSlashes,
} from "./FolderPicker.helpers";

/** Options accepted by {@link useFolderPickerData}. */
export interface IUseFolderPickerDataOptions {
  /** Explicit SPFx context. Falls back to `useSPFxContext()` when omitted. */
  context?: BaseComponentContext;
  /** Absolute URL of the web whose folders are listed. */
  webAbsoluteUrl?: string;
  /** Server-relative URL of the lowest folder that can be explored. */
  rootFolderServerRelativeUrl?: string;
  /** Server-relative URL of the folder browsed on first load. */
  initialFolderServerRelativeUrl?: string;
  /** Number of folders requested per page. Defaults to {@link FOLDER_PICKER_PAGE_SIZE}. */
  pageSize?: number;
  /** Debounce delay (ms) applied to search input. Defaults to `300`. */
  searchDebounceMs?: number;
  /** Changing this value discards the loaded pages and reloads the first page. */
  refreshToggle?: boolean;
  /** Optional folders request override (tests / custom routing). */
  loadFolders?: (
    searchText: string,
    skip: number,
    top: number,
    folderServerRelativeUrl: string,
  ) => Promise<IFolderPickerPage>;
}

/** Return value of {@link useFolderPickerData}. */
export interface IUseFolderPickerDataReturn {
  /** Folders loaded so far for the current location and query. */
  folders: IFolderPickerPageItem[];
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
  /** Server-relative URL of the folder currently browsed. */
  currentFolderServerRelativeUrl: string;
  /** Loads the first page for the current query if nothing is loaded yet. */
  ensureLoaded: () => void;
  /** Updates the search text (debounced) and resets pagination. */
  setSearchText: (value: string) => void;
  /** Loads the next page for the current query. */
  loadMore: () => void;
  /** Retries the failed request for the current query. */
  retry: () => void;
  /** Navigates into a folder, resetting the search and pagination. */
  navigateTo: (folderServerRelativeUrl: string) => void;
  /** Navigates to the parent folder, clamped to the root. */
  goUp: () => void;
  /** Discards the loaded pages and reloads the current location. */
  refresh: () => void;
}

const DEFAULT_DEBOUNCE_MS = 300;
/**
 * Maximum number of consecutive pages fetched in a single request when every
 * row of a page is filtered out. Bounds the work so a tenant whose results are
 * entirely filtered can never trigger an unbounded request loop.
 */
const MAX_EMPTY_PAGE_HOPS = 5;

/**
 * Owns the SharePoint folders data source for the FolderPicker: default
 * discovery of the current folder, debounced recursive search, server-side
 * pagination, folder navigation and stale-request protection.
 */
export function useFolderPickerData(
  options: IUseFolderPickerDataOptions = {},
): IUseFolderPickerDataReturn {
  const {
    pageSize = FOLDER_PICKER_PAGE_SIZE,
    searchDebounceMs = DEFAULT_DEBOUNCE_MS,
    refreshToggle,
    loadFolders,
    context: contextProp,
    webAbsoluteUrl,
    rootFolderServerRelativeUrl,
    initialFolderServerRelativeUrl,
  } = options;

  const providedContext = useSPFxContext();
  const context = contextProp ?? providedContext;
  const { error: logError } = useLogging("FolderPicker");

  const resolvedWebUrl = useMemo(
    () => webAbsoluteUrl ?? context?.pageContext.web.absoluteUrl,
    [context, webAbsoluteUrl],
  );

  const resolvedRoot = useMemo(
    () => trimTrailingSlashes(rootFolderServerRelativeUrl || "/"),
    [rootFolderServerRelativeUrl],
  );

  const resolvedInitialFolder = useMemo(
    () => trimTrailingSlashes(initialFolderServerRelativeUrl ?? resolvedRoot),
    [initialFolderServerRelativeUrl, resolvedRoot],
  );

  const [folders, setFolders] = useState<IFolderPickerPageItem[]>([]);
  const [query, setQuery] = useState("");
  const [currentFolder, setCurrentFolder] = useState(resolvedInitialFolder);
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
  /** Latest folder, readable from async callbacks without stale closures. */
  const folderRef = useRef(resolvedInitialFolder);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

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
        const collected: IFolderPickerPageItem[] = [];
        let hasMorePages = false;
        let hops = 0;

        for (;;) {
          const page = loadFolders
            ? await loadFolders(searchText, offset, pageSize, folderRef.current)
            : await loadFoldersWithRest(
                context,
                resolvedWebUrl,
                folderRef.current,
                searchText,
                offset,
                pageSize,
              );

          if (!mountedRef.current || token !== requestTokenRef.current) return;

          collected.push(...page.folders);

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

        setFolders((previous) =>
          append ? mergeFolderPages(previous, collected) : mergeFolderPages([], collected),
        );
        setHasMore(hasMorePages);
        nextSkipRef.current = offset;
        setError(undefined);
      } catch (caught) {
        if (!mountedRef.current || token !== requestTokenRef.current) return;
        logError(
          isThrottlingError(caught)
            ? "Folders request was throttled by SharePoint"
            : "Folders request failed",
          caught instanceof Error ? caught : undefined,
        );
        setError(getFoldersErrorMessage(caught));
        if (!append) setFolders([]);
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
    [context, loadFolders, logError, pageSize, resolvedWebUrl],
  );

  const ensureLoaded = useCallback(() => {
    if (inFlightRef.current || folders.length > 0 || isLoading) return;
    nextSkipRef.current = 0;
    void runSearch(queryRef.current, 0, false);
  }, [folders.length, isLoading, runSearch]);

  const setSearchText = useCallback(
    (value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        const nextQuery = value.trim();
        if (nextQuery === queryRef.current) return;

        queryRef.current = nextQuery;
        setQuery(nextQuery);
        nextSkipRef.current = 0;
        setFolders([]);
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

  const navigateTo = useCallback(
    (folderServerRelativeUrl: string) => {
      const target = trimTrailingSlashes(folderServerRelativeUrl);
      if (!target || target === folderRef.current) return;

      if (debounceRef.current) clearTimeout(debounceRef.current);
      folderRef.current = target;
      queryRef.current = "";
      nextSkipRef.current = 0;
      setCurrentFolder(target);
      setQuery("");
      setFolders([]);
      setHasMore(false);
      setError(undefined);
      void runSearch("", 0, false);
    },
    [runSearch],
  );

  const goUp = useCallback(() => {
    const parent = getParentFolderUrl(resolvedRoot, folderRef.current);
    if (parent) navigateTo(parent);
  }, [navigateTo, resolvedRoot]);

  const refresh = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    nextSkipRef.current = 0;
    setFolders([]);
    setHasMore(false);
    void runSearch(queryRef.current, 0, false);
  }, [runSearch]);

  // `refreshToggle` discards the cached pages and reloads the first page.
  // The first render is skipped so mounting never triggers a request.
  const refreshRef = useRef(refreshToggle);
  useEffect(() => {
    if (refreshRef.current === refreshToggle) return;
    refreshRef.current = refreshToggle;
    if (refreshToggle === undefined) return;
    refresh();
  }, [refresh, refreshToggle]);

  // A new root or initial folder invalidates the loaded pages. The first render
  // is skipped so mounting never triggers a request.
  const locationRef = useRef(resolvedInitialFolder);
  useEffect(() => {
    if (locationRef.current === resolvedInitialFolder) return;
    locationRef.current = resolvedInitialFolder;
    folderRef.current = resolvedInitialFolder;
    queryRef.current = "";
    nextSkipRef.current = 0;
    setCurrentFolder(resolvedInitialFolder);
    setQuery("");
    setFolders([]);
    setHasMore(false);
    setError(undefined);
  }, [resolvedInitialFolder]);

  return useMemo(
    () => ({
      folders,
      isLoading,
      isLoadingMore,
      hasMore,
      error,
      query,
      currentFolderServerRelativeUrl: currentFolder,
      ensureLoaded,
      setSearchText,
      loadMore,
      retry,
      navigateTo,
      goUp,
      refresh,
    }),
    [
      folders,
      isLoading,
      isLoadingMore,
      hasMore,
      error,
      query,
      currentFolder,
      ensureLoaded,
      setSearchText,
      loadMore,
      retry,
      navigateTo,
      goUp,
      refresh,
    ],
  );
}

/**
 * Calls the SharePoint folders REST endpoint through the SPFx `SPHttpClient`.
 * Requests run as the signed-in user, so results are trimmed to what that user
 * can already access.
 */
export async function loadFoldersWithRest(
  context: BaseComponentContext | undefined,
  webAbsoluteUrl: string | undefined,
  folderServerRelativeUrl: string,
  searchText: string,
  skip: number,
  top: number,
): Promise<IFolderPickerPage> {
  if (!context) {
    throw new Error("SPFx context is not available. Wrap the picker in SPFxControlsProvider.");
  }
  if (!webAbsoluteUrl) {
    throw new Error("The target web URL could not be resolved from the SPFx context.");
  }

  const url = buildFoldersRequestUrl(
    webAbsoluteUrl,
    { folderServerRelativeUrl },
    skip,
    top,
    searchText,
  );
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
  return parseFoldersResponse(body, top);
}
