import * as React from "react";
import type {
  IIconCollection,
  IIconCollectionCategory,
} from "./iconCollections";

// ---------------------------------------------------------------------------
// Iconify API response shape
// ---------------------------------------------------------------------------

interface IconifyCollectionApiResponse {
  prefix: string;
  total: number;
  categories?: Record<string, string[]>;
  uncategorized?: string[];
}

// ---------------------------------------------------------------------------
// Build IIconCollectionCategory[] from an Iconify API response
// ---------------------------------------------------------------------------

function buildCategoriesFromApi(
  prefix: string,
  data: IconifyCollectionApiResponse,
  allIconsLabel: string,
): IIconCollectionCategory[] {
  const result: IIconCollectionCategory[] = [];

  if (data.categories) {
    for (const [name, icons] of Object.entries(data.categories)) {
      result.push({
        key: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        label: name.split(/[\s/]+/)[0].substring(0, 5),
        tooltip: name,
        icons: icons.map((n) => `${prefix}:${n}`),
      });
    }
  }

  if (data.uncategorized?.length) {
    result.push({
      key: "__all__",
      label: "All",
      tooltip: allIconsLabel,
      icons: data.uncategorized.map((n) => `${prefix}:${n}`),
    });
  }

  return result;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface UseIconifyIconsResult {
  effectiveCategories: IIconCollectionCategory[];
  loadingKey: string | null;
}

/**
 * Manages fetching and caching icon categories from the Iconify API.
 *
 * - Hardcoded collections (`categories.length > 0`) are returned immediately.
 * - Dynamic collections (`apiPrefix` set, empty `categories`) are fetched
 *   from the Iconify API on first use and cached for the component lifetime.
 */
export function useIconifyIcons(
  activeCollection: IIconCollection,
  allIconsLabel: string,
): UseIconifyIconsResult {
  const loadedCategoriesRef = React.useRef<
    Map<string, IIconCollectionCategory[]>
  >(new Map());
  const [loadedKeys, setLoadedKeys] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [loadingKey, setLoadingKey] = React.useState<string | null>(null);

  React.useEffect(() => {
    const { key, apiPrefix, categories } = activeCollection;
    if (
      !apiPrefix ||
      categories.length > 0 ||
      loadedCategoriesRef.current.has(key)
    )
      return;

    let cancelled = false;
    setLoadingKey(key);

    const load = async () => {
      try {
        const response = await fetch(
          `https://api.iconify.design/collection?prefix=${encodeURIComponent(apiPrefix)}`,
        );
        const data = (await response.json()) as IconifyCollectionApiResponse;
        if (cancelled) return;
        const cats = buildCategoriesFromApi(apiPrefix, data, allIconsLabel);
        loadedCategoriesRef.current.set(key, cats);
        setLoadedKeys((prev) => new Set([...prev, key]));
      } catch {
        if (cancelled) return;
        loadedCategoriesRef.current.set(key, []);
        setLoadedKeys((prev) => new Set([...prev, key]));
      } finally {
        if (!cancelled) setLoadingKey(null);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [activeCollection.key, allIconsLabel]);

  const effectiveCategories = React.useMemo<IIconCollectionCategory[]>(
    () =>
      activeCollection.categories.length > 0
        ? (activeCollection.categories as IIconCollectionCategory[])
        : (loadedCategoriesRef.current.get(activeCollection.key) ?? []),
    // loadedKeys triggers re-computation when dynamic data arrives

    [activeCollection, loadedKeys],
  );

  return { effectiveCategories, loadingKey };
}
