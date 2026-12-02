import * as React from "react";
import type {
  ILocationGeocoder,
  ILocationSuggestion,
} from "./ILocationPickerProps";

const DEFAULT_SEARCH_DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

export interface IUseLocationSearchOptions {
  geocoder?: ILocationGeocoder;
  debounceMs?: number;
  onSearchStart?: () => void;
  onError: (cause: unknown) => void;
}

export interface IUseLocationSearchReturn {
  query: string;
  suggestions: ILocationSuggestion[];
  isSearching: boolean;
  hasSearched: boolean;
  onQueryChange: (value: string) => void;
  search: (value?: string) => void;
  clear: () => void;
  reset: (value?: string) => void;
  complete: (value: string) => void;
}

/**
 * Owns debounced place search, cancellation and stale-request protection.
 */
export const useLocationSearch = ({
  geocoder,
  debounceMs = DEFAULT_SEARCH_DEBOUNCE_MS,
  onSearchStart,
  onError,
}: IUseLocationSearchOptions): IUseLocationSearchReturn => {
  const [query, setQuery] = React.useState("");
  const [suggestions, setSuggestions] = React.useState<ILocationSuggestion[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [hasSearched, setHasSearched] = React.useState(false);

  const timerRef = React.useRef<ReturnType<typeof setTimeout>>();
  const abortRef = React.useRef<AbortController>();

  const cancelPending = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
    abortRef.current?.abort();
    abortRef.current = undefined;
  }, []);

  React.useEffect(() => cancelPending, [cancelPending]);

  const runSearch = React.useCallback(
    async (value: string): Promise<void> => {
      const trimmed = value.trim();
      if (!geocoder || trimmed.length === 0) {
        setSuggestions([]);
        setIsSearching(false);
        setHasSearched(false);
        return;
      }

      cancelPending();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsSearching(true);
      setHasSearched(false);
      setSuggestions([]);
      onSearchStart?.();

      try {
        const results = await geocoder.search(trimmed, controller.signal);
        if (controller.signal.aborted) return;
        setSuggestions(results);
        setHasSearched(true);
      } catch (cause) {
        if (controller.signal.aborted) return;
        setSuggestions([]);
        setHasSearched(true);
        onError(cause);
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
          abortRef.current = undefined;
        }
      }
    },
    [cancelPending, geocoder, onError, onSearchStart],
  );

  const onQueryChange = React.useCallback(
    (value: string): void => {
      setQuery(value);
      cancelPending();
      setIsSearching(false);
      setHasSearched(false);

      const trimmed = value.trim();
      if (trimmed.length < MIN_QUERY_LENGTH) {
        setSuggestions([]);
        return;
      }

      timerRef.current = setTimeout(() => {
        timerRef.current = undefined;
        void runSearch(value);
      }, Math.max(0, debounceMs));
    },
    [cancelPending, debounceMs, runSearch],
  );

  const search = React.useCallback(
    (value: string = query): void => {
      setQuery(value);
      cancelPending();
      void runSearch(value);
    },
    [cancelPending, query, runSearch],
  );

  const reset = React.useCallback(
    (value = ""): void => {
      cancelPending();
      setQuery(value);
      setSuggestions([]);
      setIsSearching(false);
      setHasSearched(false);
    },
    [cancelPending],
  );

  const clear = React.useCallback(() => reset(""), [reset]);
  const complete = React.useCallback((value: string) => reset(value), [reset]);

  return React.useMemo(
    () => ({
      query,
      suggestions,
      isSearching,
      hasSearched,
      onQueryChange,
      search,
      clear,
      reset,
      complete,
    }),
    [
      clear,
      complete,
      hasSearched,
      isSearching,
      onQueryChange,
      query,
      reset,
      search,
      suggestions,
    ],
  );
};
