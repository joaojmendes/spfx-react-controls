import * as React from "react";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { useLogging } from "../../hooks/useLogging";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import type {
  ITeamChannelPickerPage,
  ITeamChannelPickerPageItem,
} from "./ITeamChannelPickerPage";
import {
  getLocalTeamChannelPickerPage,
  isGraphThrottlingError,
  loadTeamChannelsWithGraph,
  mergeTeamChannelPickerPages,
  TEAM_CHANNEL_PICKER_PAGE_SIZE,
} from "./TeamChannelPicker.helpers";

const DEFAULT_DEBOUNCE_MS = 300;
const MAX_EMPTY_PAGE_HOPS = 5;
const ERROR_MESSAGE = "Unable to load Teams channels. Please try again.";

export interface IUseTeamChannelPickerDataOptions {
  context?: BaseComponentContext;
  teamId: string;
  pageSize?: number;
  searchDebounceMs?: number;
  includeArchived?: boolean;
  loadChannels?: (
    teamId: string,
    searchText: string,
    skip: number,
    top: number,
  ) => Promise<ITeamChannelPickerPage>;
}

export interface IUseTeamChannelPickerDataReturn {
  channels: ITeamChannelPickerPageItem[];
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

export function useTeamChannelPickerData(
  options: IUseTeamChannelPickerDataOptions,
): IUseTeamChannelPickerDataReturn {
  const {
    context: providedContext,
    teamId,
    pageSize = TEAM_CHANNEL_PICKER_PAGE_SIZE,
    searchDebounceMs = DEFAULT_DEBOUNCE_MS,
    includeArchived = false,
    loadChannels,
  } = options;
  const providerContext = useSPFxContext();
  const context = providedContext ?? providerContext;
  const { error: logError } = useLogging("TeamChannelPicker");
  const normalisedTeamId = teamId.trim();
  const usesCustomLoader = Boolean(loadChannels);

  const [dataTeamId, setDataTeamId] = React.useState(normalisedTeamId);
  const [channels, setChannels] = React.useState<
    ITeamChannelPickerPageItem[]
  >([]);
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
  const openedRef = React.useRef(false);
  const catalogPromiseRef = React.useRef<
    Promise<ITeamChannelPickerPageItem[]> | undefined
  >(undefined);
  const loadedQueryRef = React.useRef<string | undefined>(undefined);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const getCatalog = React.useCallback(async (): Promise<
    ITeamChannelPickerPageItem[]
  > => {
    if (!normalisedTeamId) return [];
    if (!context) {
      throw new Error(
        "SPFx context is not available. Wrap the picker in SPFxControlsProvider.",
      );
    }

    if (!catalogPromiseRef.current) {
      catalogPromiseRef.current = loadTeamChannelsWithGraph(
        context,
        normalisedTeamId,
      ).catch((caught: unknown) => {
        catalogPromiseRef.current = undefined;
        throw caught;
      });
    }

    return catalogPromiseRef.current;
  }, [context, normalisedTeamId]);

  const requestPage = React.useCallback(
    async (
      searchText: string,
      skip: number,
    ): Promise<ITeamChannelPickerPage> => {
      if (loadChannels) {
        return loadChannels(normalisedTeamId, searchText, skip, pageSize);
      }

      const catalog = await getCatalog();
      return getLocalTeamChannelPickerPage(
        catalog,
        searchText,
        skip,
        pageSize,
        includeArchived,
      );
    },
    [getCatalog, includeArchived, loadChannels, normalisedTeamId, pageSize],
  );

  const runLoad = React.useCallback(
    async (searchText: string, skip: number, append: boolean): Promise<void> => {
      if (!normalisedTeamId || (append && inFlightRef.current)) return;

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
        const collected: ITeamChannelPickerPageItem[] = [];
        let pageHasMore = false;
        let hops = 0;

        for (;;) {
          const page = await requestPage(searchText, offset);
          if (!mountedRef.current || token !== requestTokenRef.current) return;

          const displayableChannels = page.channels.filter(
            (channel) =>
              channel.teamId === normalisedTeamId &&
              (includeArchived || !channel.isArchived),
          );
          collected.push(...displayableChannels);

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

        setDataTeamId(normalisedTeamId);
        setChannels((previous) =>
          append
            ? mergeTeamChannelPickerPages(previous, collected)
            : mergeTeamChannelPickerPages([], collected),
        );
        setHasMore(pageHasMore);
        nextSkipRef.current = offset;
        loadedQueryRef.current = searchText;
        setError(undefined);
      } catch (caught) {
        if (!mountedRef.current || token !== requestTokenRef.current) return;

        logError(
          isGraphThrottlingError(caught)
            ? "Channel loading was throttled by Microsoft Graph"
            : "Channel loading failed",
          caught instanceof Error ? caught : undefined,
        );
        setError(ERROR_MESSAGE);
        if (!append) setChannels([]);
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
    [includeArchived, logError, normalisedTeamId, requestPage],
  );

  const runLoadRef = React.useRef(runLoad);
  React.useEffect(() => {
    runLoadRef.current = runLoad;
  }, [runLoad]);

  React.useEffect(() => {
    requestTokenRef.current += 1;
    inFlightRef.current = false;
    catalogPromiseRef.current = undefined;
    queryRef.current = "";
    loadedQueryRef.current = undefined;
    nextSkipRef.current = 0;

    setDataTeamId(normalisedTeamId);
    setChannels([]);
    setQuery("");
    setIsLoading(false);
    setIsLoadingMore(false);
    setHasMore(false);
    setError(undefined);

    if (openedRef.current && normalisedTeamId) {
      void runLoadRef.current("", 0, false);
    }
  }, [
    context,
    includeArchived,
    normalisedTeamId,
    pageSize,
    usesCustomLoader,
  ]);

  const ensureLoaded = React.useCallback((): void => {
    openedRef.current = true;
    if (
      !normalisedTeamId ||
      inFlightRef.current ||
      isLoading ||
      loadedQueryRef.current === queryRef.current
    ) {
      return;
    }
    nextSkipRef.current = 0;
    void runLoad(queryRef.current, 0, false);
  }, [isLoading, normalisedTeamId, runLoad]);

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
        setChannels([]);
        setHasMore(false);
        void runLoad(nextQuery, 0, false);
      }, searchDebounceMs);
    },
    [runLoad, searchDebounceMs],
  );

  const loadMore = React.useCallback((): void => {
    if (
      !normalisedTeamId ||
      inFlightRef.current ||
      !hasMore ||
      isLoading ||
      isLoadingMore
    ) {
      return;
    }
    void runLoad(queryRef.current, nextSkipRef.current, true);
  }, [hasMore, isLoading, isLoadingMore, normalisedTeamId, runLoad]);

  const retry = React.useCallback((): void => {
    loadedQueryRef.current = undefined;
    nextSkipRef.current = 0;
    void runLoad(queryRef.current, 0, false);
  }, [runLoad]);

  const hasCurrentTeam = dataTeamId === normalisedTeamId;

  return React.useMemo(
    () => ({
      channels: hasCurrentTeam ? channels : [],
      isLoading: hasCurrentTeam && isLoading,
      isLoadingMore: hasCurrentTeam && isLoadingMore,
      hasMore: hasCurrentTeam && hasMore,
      error: hasCurrentTeam ? error : undefined,
      query: hasCurrentTeam ? query : "",
      ensureLoaded,
      setSearchText,
      loadMore,
      retry,
    }),
    [
      channels,
      ensureLoaded,
      error,
      hasCurrentTeam,
      hasMore,
      isLoading,
      isLoadingMore,
      loadMore,
      query,
      retry,
      setSearchText,
    ],
  );
}

