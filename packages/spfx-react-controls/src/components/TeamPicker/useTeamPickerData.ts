import * as React from "react";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { useLogging } from "../../hooks/useLogging";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import type {
  ITeamPickerPage,
  ITeamPickerPageItem,
} from "./ITeamPickerPage";
import {
  getLocalTeamPickerPage,
  isGraphThrottlingError,
  loadJoinedTeamsWithGraph,
  mergeTeamPickerPages,
  TEAM_PICKER_PAGE_SIZE,
} from "./TeamPicker.helpers";

const DEFAULT_DEBOUNCE_MS = 300;
const MAX_EMPTY_PAGE_HOPS = 5;
const ERROR_MESSAGE = "Unable to load Teams. Please try again.";

export interface IUseTeamPickerDataOptions {
  context?: BaseComponentContext;
  pageSize?: number;
  searchDebounceMs?: number;
  includeArchived?: boolean;
  loadTeams?: (
    searchText: string,
    skip: number,
    top: number,
  ) => Promise<ITeamPickerPage>;
}

export interface IUseTeamPickerDataReturn {
  teams: ITeamPickerPageItem[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | undefined;
  query: string;
  ensureLoaded: () => void;
  setSearchText: (value: string) => void;
  loadMore: () => void;
  retry: () => void;
}

export function useTeamPickerData(
  options: IUseTeamPickerDataOptions = {},
): IUseTeamPickerDataReturn {
  const {
    context: providedContext,
    pageSize = TEAM_PICKER_PAGE_SIZE,
    searchDebounceMs = DEFAULT_DEBOUNCE_MS,
    includeArchived = false,
    loadTeams,
  } = options;
  const providedProviderContext = useSPFxContext();
  const context = providedContext ?? providedProviderContext;
  const { error: logError } = useLogging("TeamPicker");

  const [teams, setTeams] = React.useState<ITeamPickerPageItem[]>([]);
  const [query, setQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(false);
  const [error, setError] = React.useState<string | undefined>(undefined);

  const requestTokenRef = React.useRef(0);
  const nextSkipRef = React.useRef(0);
  const inFlightRef = React.useRef(false);
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = React.useRef(true);
  const queryRef = React.useRef("");
  const catalogPromiseRef = React.useRef<
    Promise<ITeamPickerPageItem[]> | undefined
  >(undefined);
  const loadedQueryRef = React.useRef<string | undefined>(undefined);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  React.useEffect(() => {
    catalogPromiseRef.current = undefined;
    loadedQueryRef.current = undefined;
    nextSkipRef.current = 0;
  }, [context, includeArchived, loadTeams, pageSize]);

  const getCatalog = React.useCallback(async (): Promise<
    ITeamPickerPageItem[]
  > => {
    if (!context) {
      throw new Error(
        "SPFx context is not available. Wrap the picker in SPFxControlsProvider.",
      );
    }

    if (!catalogPromiseRef.current) {
      catalogPromiseRef.current = loadJoinedTeamsWithGraph(context).catch(
        (caught: unknown) => {
          catalogPromiseRef.current = undefined;
          throw caught;
        },
      );
    }

    return catalogPromiseRef.current;
  }, [context]);

  const requestPage = React.useCallback(
    async (
      searchText: string,
      skip: number,
    ): Promise<ITeamPickerPage> => {
      if (loadTeams) {
        return loadTeams(searchText, skip, pageSize);
      }

      const catalog = await getCatalog();
      return getLocalTeamPickerPage(
        catalog,
        searchText,
        skip,
        pageSize,
        includeArchived,
      );
    },
    [getCatalog, includeArchived, loadTeams, pageSize],
  );

  const runLoad = React.useCallback(
    async (searchText: string, skip: number, append: boolean): Promise<void> => {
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
        const collected: ITeamPickerPageItem[] = [];
        let pageHasMore = false;
        let hops = 0;

        for (;;) {
          const page = await requestPage(searchText, offset);
          if (!mountedRef.current || token !== requestTokenRef.current) return;

          const displayableTeams = page.teams.filter(
            (team) => includeArchived || !team.isArchived,
          );
          collected.push(...displayableTeams);

          const advanced = page.consumedHits > 0;
          offset += page.consumedHits;
          pageHasMore = page.hasMore && advanced;

          if (
            !pageHasMore ||
            collected.length > 0 ||
            hops >= MAX_EMPTY_PAGE_HOPS
          ) {
            break;
          }
          hops += 1;
        }

        setTeams((previous) =>
          append
            ? mergeTeamPickerPages(previous, collected)
            : mergeTeamPickerPages([], collected),
        );
        setHasMore(pageHasMore);
        nextSkipRef.current = offset;
        loadedQueryRef.current = searchText;
        setError(undefined);
      } catch (caught) {
        if (!mountedRef.current || token !== requestTokenRef.current) return;

        logError(
          isGraphThrottlingError(caught)
            ? "Team loading was throttled by Microsoft Graph"
            : "Team loading failed",
          caught instanceof Error ? caught : undefined,
        );
        setError(ERROR_MESSAGE);
        if (!append) setTeams([]);
        setHasMore(false);
      } finally {
        if (token === requestTokenRef.current) {
          inFlightRef.current = false;
          if (mountedRef.current) {
            setIsLoading(false);
            setIsLoadingMore(false);
          }
        }
      }
    },
    [includeArchived, logError, requestPage],
  );

  const ensureLoaded = React.useCallback((): void => {
    if (
      inFlightRef.current ||
      isLoading ||
      loadedQueryRef.current === queryRef.current
    ) {
      return;
    }
    nextSkipRef.current = 0;
    void runLoad(queryRef.current, 0, false);
  }, [isLoading, runLoad]);

  const setSearchText = React.useCallback(
    (value: string): void => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        const nextQuery = value.trim();
        if (nextQuery === queryRef.current) return;

        queryRef.current = nextQuery;
        setQuery(nextQuery);
        loadedQueryRef.current = undefined;
        nextSkipRef.current = 0;
        setTeams([]);
        setHasMore(false);
        void runLoad(nextQuery, 0, false);
      }, searchDebounceMs);
    },
    [runLoad, searchDebounceMs],
  );

  const loadMore = React.useCallback((): void => {
    if (inFlightRef.current || !hasMore || isLoading || isLoadingMore) return;
    void runLoad(queryRef.current, nextSkipRef.current, true);
  }, [hasMore, isLoading, isLoadingMore, runLoad]);

  const retry = React.useCallback((): void => {
    loadedQueryRef.current = undefined;
    nextSkipRef.current = 0;
    void runLoad(queryRef.current, 0, false);
  }, [runLoad]);

  return React.useMemo(
    () => ({
      teams,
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
      teams,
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

