import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SPHttpClient } from "@microsoft/sp-http";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { useLogging } from "../../hooks/useLogging";
import type { ITreeControlChildrenPage, ITreeControlNode } from "../TreeControl";
import type { ITaxonomyPickerPage, ITaxonomyPickerPageItem } from "./ITaxonomyPickerPage";
import {
  TAXONOMY_PICKER_PAGE_SIZE,
  buildTermsRequestUrl,
  isThrottlingError,
  normaliseTermSetId,
  parseTermsResponse,
} from "./TaxonomyPicker.helpers";
import type { ITaxonomyPickerProps } from "./ITaxonomyPickerProps";

/**
 * A term node rendered by the taxonomy tree.
 *
 * Extends the REST projection with the tree metadata `TreeControl` needs.
 */
export interface ITaxonomyPickerTreeNode extends ITaxonomyPickerPageItem {
  /** `true` when the term has child terms to load on expand. */
  hasChildren?: boolean;
}

/** Options accepted by {@link useTaxonomyPickerTree}. */
export interface IUseTaxonomyPickerTreeOptions {
  /** Explicit SPFx context. */
  context?: BaseComponentContext;
  /** Absolute URL of the web that owns the term store. */
  webAbsoluteUrl?: string;
  /** Id of the term set whose terms are listed. */
  termSetId: string;
  /** Preferred label language. */
  languageTag?: string;
  /** Number of terms requested per page. Defaults to {@link TAXONOMY_PICKER_PAGE_SIZE}. */
  pageSize?: number;
  /** Optional terms request override (tests / custom routing). */
  loadTerms?: ITaxonomyPickerProps["loadTerms"];
  /** When `false` the hook stays idle and never requests the root page. */
  enabled?: boolean;
}

/** Return value of {@link useTaxonomyPickerTree}. */
export interface IUseTaxonomyPickerTreeReturn {
  /** Root terms of the term set. */
  nodes: ITreeControlNode[];
  /**
   * Loads one page of child terms of `node`.
   *
   * Only the expanded term is queried, so expanding a term never re-fetches or
   * re-renders the rest of the tree.
   */
  loadChildren: (
    node: ITreeControlNode,
    skip: number,
    top: number,
  ) => Promise<ITreeControlChildrenPage>;
  /** `true` while the root page is loading. */
  isLoading: boolean;
  /** Error message for the failed root page, if any. */
  error: string | undefined;
  /** Loads the root page if it was never loaded. */
  ensureLoaded: () => void;
  /** Retries the failed root page. */
  retry: () => void;
}

const ERROR_MESSAGE = "Unable to load terms. Please try again.";

/**
 * Owns the root level of the term hierarchy used by `TaxonomyPicker`.
 *
 * Only the root page lives here: every deeper level is paged on demand by
 * `TreeControl` through {@link IUseTaxonomyPickerTreeReturn.loadChildren}, which
 * keeps a single expansion from touching any other part of the tree.
 *
 * Pass `enabled: false` to defer the root request until the host is ready —
 * `TaxonomyPicker` uses it to wait for the popover to open.
 */
export function useTaxonomyPickerTree(
  options: IUseTaxonomyPickerTreeOptions,
): IUseTaxonomyPickerTreeReturn {
  const {
    context,
    webAbsoluteUrl,
    termSetId,
    languageTag,
    pageSize = TAXONOMY_PICKER_PAGE_SIZE,
    loadTerms,
    enabled = true,
  } = options;

  const set = normaliseTermSetId(termSetId);
  const { error: logError } = useLogging("TaxonomyPicker");

  const [nodes, setNodes] = useState<ITreeControlNode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const loadedRef = useRef(false);
  const inFlightRef = useRef(false);
  const tokenRef = useRef(0);
  const mountedRef = useRef(true);

  /**
   * Maps a numeric offset to the `$skiptoken` that resumes at that offset.
   *
   * `TreeControl` pages with numeric offsets, but the term store pages with an
   * opaque `$skiptoken`, so every loaded page records the token for the offset
   * that follows it. Keyed by parent term id (`""` for the root level).
   */
  const skiptokensRef = useRef(new Map<string, Map<number, string>>());

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const requestPage = useCallback(
    async (
      parentTermId: string | undefined,
      parentPath: readonly string[],
      skip: number,
      top: number,
    ): Promise<ITreeControlChildrenPage> => {
      const cacheKey = parentTermId ?? "";
      const skiptoken = skip > 0 ? skiptokensRef.current.get(cacheKey)?.get(skip) : undefined;

      const page = loadTerms
        ? await loadTerms(set, parentTermId, skip, top)
        : await loadTermsWithRest(
            context,
            webAbsoluteUrl,
            set,
            parentTermId,
            top,
            languageTag,
            skiptoken,
          );

      if (page.nextSkiptoken) {
        const offsets = skiptokensRef.current.get(cacheKey) ?? new Map<number, string>();
        offsets.set(skip + page.consumedHits, page.nextSkiptoken);
        skiptokensRef.current.set(cacheKey, offsets);
      }

      return {
        nodes: page.terms.map((term) => toTreeNode(term, parentPath)),
        hasMore: page.hasMore && page.consumedHits > 0,
        consumedHits: page.consumedHits,
      };
    },
    [context, languageTag, loadTerms, set, webAbsoluteUrl],
  );

  const loadRoot = useCallback(async (): Promise<void> => {
    if (!set) return;
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    const token = tokenRef.current;
    setIsLoading(true);
    setError(undefined);

    try {
      const page = await requestPage(undefined, [], 0, pageSize);
      if (!mountedRef.current || token !== tokenRef.current) return;
      setNodes(page.nodes);
      loadedRef.current = true;
    } catch (caught) {
      if (!mountedRef.current || token !== tokenRef.current) return;
      logError(
        isThrottlingError(caught)
          ? "Terms request was throttled by SharePoint"
          : "Terms request failed",
        caught instanceof Error ? caught : undefined,
      );
      setError(ERROR_MESSAGE);
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current && token === tokenRef.current) setIsLoading(false);
    }
  }, [logError, pageSize, requestPage, set]);

  const ensureLoaded = useCallback(() => {
    if (!enabled) return;
    if (loadedRef.current) return;
    void loadRoot();
  }, [enabled, loadRoot]);

  // Loads the root page as soon as the hook is enabled.
  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  const retry = useCallback(() => {
    setError(undefined);
    void loadRoot();
  }, [loadRoot]);

  const loadChildren = useCallback(
    (node: ITreeControlNode, skip: number, top: number) => {
      const term = node.data as ITaxonomyPickerPageItem | undefined;
      return requestPage(node.value, term?.pathSegments ?? [], skip, top);
    },
    [requestPage],
  );

  // A new term set invalidates the loaded page and every cached skiptoken.
  const setRef = useRef(set);
  useEffect(() => {
    if (setRef.current === set) return;
    setRef.current = set;
    tokenRef.current += 1;
    inFlightRef.current = false;
    loadedRef.current = false;
    skiptokensRef.current.clear();
    setNodes([]);
    setError(undefined);
    setIsLoading(false);
  }, [set]);

  return useMemo(
    () => ({ nodes, loadChildren, isLoading, error, ensureLoaded, retry }),
    [ensureLoaded, error, isLoading, loadChildren, nodes, retry],
  );
}

/** Maps a REST term row to a tree node. */
function toTreeNode(term: ITaxonomyPickerPageItem, parentPath: readonly string[]): ITreeControlNode {
  const pathSegments = term.pathSegments.length > 0 ? term.pathSegments : [...parentPath, term.name];

  return {
    value: term.id,
    text: term.name,
    secondaryText: term.isDeprecated ? "Deprecated" : undefined,
    // `childrenCount` is authoritative when the service reports it; otherwise
    // the term starts expandable and becomes a leaf once a page comes back empty.
    hasChildren: term.childrenCount === undefined ? true : term.childrenCount > 0,
    data: { ...term, pathSegments },
  };
}

/**
 * Loads one page of terms straight from the SharePoint term store REST API.
 *
 * Uses `getLegacyChildren`, the term store endpoint that supports `$skiptoken`
 * paging and returns the full term projection. The plain `/terms` collection
 * rejects `$skip` and the `isAvailableForTagging` projection with a
 * `400 Bad Request`.
 *
 * @param context - SPFx context providing the HTTP client.
 * @param webAbsoluteUrl - Absolute URL of the web that owns the term store.
 * @param termSetId - Id of the term set (braces optional).
 * @param parentTermId - Parent term id, or `undefined` for the root level.
 * @param top - Number of rows to request.
 * @param languageTag - Preferred label language.
 * @param skiptoken - Continuation token from the previous page, if any.
 */
export async function loadTermsWithRest(
  context: BaseComponentContext | undefined,
  webAbsoluteUrl: string | undefined,
  termSetId: string,
  parentTermId: string | undefined,
  top: number,
  languageTag?: string,
  skiptoken?: string,
): Promise<ITaxonomyPickerPage> {
  if (!context) {
    throw new Error("SPFx context is not available. Wrap the picker in SPFxControlsProvider.");
  }
  if (!webAbsoluteUrl) {
    throw new Error("The target web URL could not be resolved from the SPFx context.");
  }

  const url = buildTermsRequestUrl(webAbsoluteUrl, termSetId, parentTermId, top, skiptoken);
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
  return parseTermsResponse(body, top, languageTag);
}
