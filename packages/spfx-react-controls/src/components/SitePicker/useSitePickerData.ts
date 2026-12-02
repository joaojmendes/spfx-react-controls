import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import { useLogging } from "../../hooks/useLogging";
import type { ISiteSearchPage, ISiteSearchPageItem } from "./ISiteSearchPage";
import {
  SITE_PICKER_PAGE_SIZE,
  buildSiteSearchRequestBody,
  isThrottlingError,
  mergeSitePages,
  parseSiteSearchResponse,
} from "./SitePicker.helpers";

/** Options accepted by {@link useSitePickerData}. */
export interface IUseSitePickerDataOptions {
  /** Number of sites requested per page. Defaults to {@link SITE_PICKER_PAGE_SIZE}. */
  pageSize?: number;
  /** Debounce delay (ms) applied to search input. Defaults to `300`. */
  searchDebounceMs?: number;
  /** Optional Graph Search override (tests / custom routing). */
  searchSites?: (query: string, from: number, size: number) => Promise<ISiteSearchPage>;
}

/** Return value of {@link useSitePickerData}. */
export interface IUseSitePickerDataReturn {
  /** Sites loaded so far (all pages, de-duplicated). */
  sites: ISiteSearchPageItem[];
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
const ERROR_MESSAGE = "Unable to load sites. Please try again.";
/**
 * Maximum number of consecutive pages fetched in a single request when every
 * hit of a page is filtered out. Bounds the work so a tenant whose results are
 * entirely filtered can never trigger an unbounded request loop.
 */
const MAX_EMPTY_PAGE_HOPS = 5;

/**
 * Owns the Microsoft Graph Search data source for the SitePicker:
 * default discovery, debounced search, server-side pagination and
 * stale-request protection.
 */
export function useSitePickerData(
  options: IUseSitePickerDataOptions = {},
): IUseSitePickerDataReturn {
  const { pageSize = SITE_PICKER_PAGE_SIZE, searchDebounceMs = DEFAULT_DEBOUNCE_MS } = options;
  const context = useSPFxContext();
  const { error: logError } = useLogging("SitePicker");

  const [sites, setSites] = useState<ISiteSearchPageItem[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  /** Monotonic token used to discard stale responses. */
  const requestTokenRef = useRef(0);
  /** Offset of the next page for the current query. */
  const nextFromRef = useRef(0);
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

  const runSearch = useCallback(
    async (searchQuery: string, from: number, append: boolean): Promise<void> => {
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
        let offset = from;
        const collected: ISiteSearchPageItem[] = [];
        let hasMorePages = false;
        let hops = 0;

        for (;;) {
          const page = options.searchSites
            ? await options.searchSites(searchQuery, offset, pageSize)
            : await searchSitesWithGraph(context, searchQuery, offset, pageSize);

          if (!mountedRef.current || token !== requestTokenRef.current) return;

          collected.push(...page.sites);

          // Graph paginates over the original hit positions, so the offset must
          // advance by the raw hits consumed — never by the filtered site count.
          const advanced = page.consumedHits > 0;
          offset += page.consumedHits;
          // A page that consumes no hits cannot advance, so stop paginating
          // instead of re-requesting the same offset forever.
          hasMorePages = page.hasMore && advanced;

          // Stop once something is displayable, once the API is exhausted, or
          // once the bounded number of consecutive empty pages is reached.
          if (!hasMorePages || collected.length > 0 || hops >= MAX_EMPTY_PAGE_HOPS) break;
          hops += 1;
        }

        setSites((previous) =>
          append ? mergeSitePages(previous, collected) : mergeSitePages([], collected),
        );
        setHasMore(hasMorePages);
        nextFromRef.current = offset;
        setError(undefined);
      } catch (caught) {
        if (!mountedRef.current || token !== requestTokenRef.current) return;
        logError(
          isThrottlingError(caught)
            ? "Site search was throttled by Microsoft Graph"
            : "Site search failed",
          caught instanceof Error ? caught : undefined,
        );
        setError(ERROR_MESSAGE);
        if (!append) setSites([]);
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
    [context, logError, options.searchSites, pageSize],
  );

  const ensureLoaded = useCallback(() => {
    if (inFlightRef.current || sites.length > 0 || isLoading) return;
    nextFromRef.current = 0;
    void runSearch(queryRef.current, 0, false);
  }, [isLoading, runSearch, sites.length]);

  const setSearchText = useCallback(
    (value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        const nextQuery = value.trim();
        if (nextQuery === queryRef.current) return;

        queryRef.current = nextQuery;
        setQuery(nextQuery);
        nextFromRef.current = 0;
        setSites([]);
        setHasMore(false);
        void runSearch(nextQuery, 0, false);
      }, searchDebounceMs);
    },
    [runSearch, searchDebounceMs],
  );

  const loadMore = useCallback(() => {
    if (inFlightRef.current || !hasMore || isLoading || isLoadingMore) return;
    void runSearch(queryRef.current, nextFromRef.current, true);
  }, [hasMore, isLoading, isLoadingMore, runSearch]);

  const retry = useCallback(() => {
    nextFromRef.current = 0;
    void runSearch(queryRef.current, 0, false);
  }, [runSearch]);

  return useMemo(
    () => ({
      sites,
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
      sites,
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
 * Calls `POST /v1.0/search/query` through the SPFx Graph client factory.
 * Delegated permissions are used, so results are trimmed to what the
 * signed-in user can already access.
 */
async function searchSitesWithGraph(
  context: ReturnType<typeof useSPFxContext>,
  query: string,
  from: number,
  size: number,
): Promise<ISiteSearchPage> {
  if (!context) {
    throw new Error("SPFx context is not available. Wrap the picker in SPFxControlsProvider.");
  }

  const client = await context.msGraphClientFactory.getClient("3");
  const response: unknown = await client
    .api("/search/query")
    .version("v1.0")
    .post(buildSiteSearchRequestBody(query, from, size));

  return parseSiteSearchResponse(response);
}
