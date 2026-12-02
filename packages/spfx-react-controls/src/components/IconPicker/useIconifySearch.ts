import * as React from "react";

const SEARCH_API = "https://api.iconify.design/search";
const DEBOUNCE_MS = 350;
const SEARCH_LIMIT = 200;

export interface UseIconifySearchResult {
  icons: readonly string[];
  loading: boolean;
}

/**
 * Searches for icons across all Iconify collections.
 *
 * - When `enabled` is false the hook is a no-op.
 * - When the query is empty the result is immediately cleared.
 * - The API call is debounced by `DEBOUNCE_MS` milliseconds, but `loading`
 *   is set to `true` immediately on every non-empty query change so that
 *   skeleton tiles appear as soon as the user starts typing.
 */
export function useIconifySearch(
  query: string,
  enabled: boolean,
): UseIconifySearchResult {
  const [icons, setIcons] = React.useState<readonly string[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) {
      setIcons([]);
      setLoading(false);
      return;
    }

    const trimmed = query.trim();
    if (!trimmed) {
      setIcons([]);
      setLoading(false);
      return;
    }

    // Show skeleton immediately while debouncing / fetching.
    setLoading(true);
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${SEARCH_API}?query=${encodeURIComponent(trimmed)}&limit=${SEARCH_LIMIT}`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error(`Search failed: ${res.status}`);
        const data = (await res.json()) as { icons?: string[] };
        setIcons(data.icons ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setIcons([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enabled]);

  return { icons, loading };
}
