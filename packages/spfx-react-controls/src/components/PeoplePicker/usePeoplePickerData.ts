import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import { useLogging } from "../../hooks/useLogging";
import type { IPeopleSearchPage, IPeopleSearchPageItem } from "./IPeopleSearchPage";
import {
  PEOPLE_PICKER_PAGE_SIZE,
  PEOPLE_PICKER_MAX_TOP,
  buildPeopleFilter,
  buildUserPhotoUrl,
  isThrottlingError,
  mapGraphUserToPerson,
  mergePeoplePages,
} from "./PeoplePicker.helpers";

/** Options accepted by {@link usePeoplePickerData}. */
export interface IUsePeoplePickerDataOptions {
  /**
   * SPFx component context. Falls back to `SPFxControlsProvider`.
   * Not required when `searchPeople` is supplied.
   */
  context?: BaseComponentContext;
  /** Number of people requested per page. Defaults to {@link PEOPLE_PICKER_PAGE_SIZE}. */
  pageSize?: number;
  /** Debounce delay (ms) applied to search input. Defaults to `300`. */
  searchDebounceMs?: number;
  /** Optional Graph Search override (tests / custom routing). */
  searchPeople?: (
    query: string,
    from: number,
    size: number,
  ) => Promise<IPeopleSearchPage>;
}

/** Return value of {@link usePeoplePickerData}. */
export interface IUsePeoplePickerDataReturn {
  /** People loaded so far (all pages, de-duplicated). */
  people: IPeopleSearchPageItem[];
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
const ERROR_MESSAGE = "Unable to load people. Please try again.";
/**
 * Maximum number of consecutive pages fetched in a single request when every
 * hit of a page is filtered out. Bounds the work so a tenant whose results are
 * entirely filtered can never trigger an unbounded request loop.
 */
const MAX_EMPTY_PAGE_HOPS = 5;

/**
 * Owns the Microsoft Graph Search data source for the PeoplePicker:
 * default discovery, debounced search, server-side pagination and
 * stale-request protection.
 */
export function usePeoplePickerData(
  options: IUsePeoplePickerDataOptions = {},
): IUsePeoplePickerDataReturn {
  const {
    context: providedContext,
    pageSize = PEOPLE_PICKER_PAGE_SIZE,
    searchDebounceMs = DEFAULT_DEBOUNCE_MS,
    searchPeople,
  } = options;
  const providerContext = useSPFxContext();
  const context = providedContext ?? providerContext;
  const { error: logError } = useLogging("PeoplePicker");

  const [people, setPeople] = useState<IPeopleSearchPageItem[]>([]);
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

  const requestPage = useCallback(
    async (searchText: string, skip: number): Promise<IPeopleSearchPage> => {
      if (searchPeople) {
        return searchPeople(searchText, skip, pageSize);
      }

      return searchPeopleWithGraph(context, searchText, skip, pageSize);
    },
    [context, pageSize, searchPeople],
  );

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
        const collected: IPeopleSearchPageItem[] = [];
        let hasMorePages = false;
        let hops = 0;

        for (;;) {
          const page = await requestPage(searchQuery, offset);
          if (!mountedRef.current || token !== requestTokenRef.current) return;

          collected.push(...page.people);

          // Graph paginates over the original hit positions, so the offset must
          // advance by the raw hits consumed — never by the filtered count.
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

        setPeople((previous) =>
          append ? mergePeoplePages(previous, collected) : mergePeoplePages([], collected),
        );
        setHasMore(hasMorePages);
        nextFromRef.current = offset;
        setError(undefined);
      } catch (caught) {
        if (!mountedRef.current || token !== requestTokenRef.current) return;

        logError(
          isThrottlingError(caught)
            ? "People search was throttled by Microsoft Graph"
            : "People search failed",
          caught instanceof Error ? caught : undefined,
        );
        setError(ERROR_MESSAGE);
        if (!append) setPeople([]);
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
    [logError, requestPage],
  );

  const ensureLoaded = useCallback(() => {
    if (inFlightRef.current || people.length > 0 || isLoading) return;
    nextFromRef.current = 0;
    void runSearch(queryRef.current, 0, false);
  }, [isLoading, runSearch, people.length]);

  const setSearchText = useCallback(
    (value: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        const nextQuery = value.trim();
        if (nextQuery === queryRef.current) return;

        queryRef.current = nextQuery;
        setQuery(nextQuery);
        nextFromRef.current = 0;
        setPeople([]);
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
      people,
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
      people,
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
 * Calls the Microsoft Graph `/users` directory endpoint through the SPFx Graph
 * client factory. Delegated `User.Read.All` (or `User.ReadBasic.All`) is used,
 * so results are security-trimmed to what the signed-in user can already see.
 *
 * `/users` does not support `$skip`; instead the requested window is fetched
 * with `$top = skip + size` and the already-seen prefix is sliced off. This
 * keeps the picker's `(query, from, size)` contract while still paging.
 */
async function searchPeopleWithGraph(
  context: ReturnType<typeof useSPFxContext>,
  query: string,
  from: number,
  size: number,
): Promise<IPeopleSearchPage> {
  if (!context) {
    throw new Error(
      "SPFx context is not available. Wrap the picker in SPFxControlsProvider.",
    );
  }

  const skip = Math.max(0, Math.floor(from));
  const top = Math.max(1, Math.floor(size));
  if (skip >= PEOPLE_PICKER_MAX_TOP) {
    return { people: [], hasMore: false, consumedHits: 0 };
  }

  const client = await context.msGraphClientFactory.getClient("3");
  const fetchTop = Math.min(PEOPLE_PICKER_MAX_TOP, skip + top);

  let request = client
    .api("/users")
    .version("v1.0")
    .select("id,displayName,mail,userPrincipalName,jobTitle,department")
    .top(fetchTop);

  const filter = buildPeopleFilter(query);
  if (filter) {
    request = request.filter(filter);
  }

  const response = (await request.get()) as unknown;
  const payload = isRecord(response) ? response : {};
  const all = Array.isArray(payload.value)
    ? (payload.value as unknown[])
    : [];

  const webAbsoluteUrl = context.pageContext?.web?.absoluteUrl;
  const rawSlice = all.slice(skip, skip + top);
  const people: IPeopleSearchPageItem[] = [];
  const seen = new Set<string>();
  for (const item of rawSlice) {
    const person = mapGraphUserToPerson(item);
    if (!person || seen.has(person.id)) continue;
    if (!person.imageUrl) {
      person.imageUrl = buildUserPhotoUrl(
        webAbsoluteUrl,
        person.userPrincipalName ?? person.mail,
      );
    }
    seen.add(person.id);
    people.push(person);
  }

  return {
    people,
    hasMore: Boolean(payload["@odata.nextLink"]),
    consumedHits: rawSlice.length,
    total: typeof payload["@odata.count"] === "number"
      ? (payload["@odata.count"] as number)
      : undefined,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
