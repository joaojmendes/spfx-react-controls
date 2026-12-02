import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ITreeControlNode } from "./ITreeControlNode";
import type { ITreeControlChildrenPage, ITreeControlProps } from "./ITreeControlProps";

/** Per-node loading state, kept isolated so siblings never re-render. */
export interface ITreeNodeState {
  /** Children loaded so far, in display order. */
  children: ITreeControlNode[];
  /** `true` when the data source reported more children than were returned. */
  hasMore: boolean;
  /** `true` while the first page of children is in flight. */
  isLoading: boolean;
  /** `true` while an additional page of children is in flight. */
  isLoadingMore: boolean;
  /** `true` once at least one page resolved, even if it was empty. */
  loaded: boolean;
  /** Error message for the last failed page, if any. */
  error: string | undefined;
  /** Offset of the next page, advanced by the rows the source consumed. */
  skip: number;
}

const EMPTY_STATE: ITreeNodeState = {
  children: [],
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
  loaded: false,
  error: undefined,
  skip: 0,
};

const DEFAULT_PAGE_SIZE = 25;
const ERROR_MESSAGE = "Unable to load items. Please try again.";

/** Options accepted by {@link useTreeControlData}. */
export interface IUseTreeControlDataOptions {
  /** Root nodes supplied by the host. */
  nodes: ITreeControlNode[];
  /** Loader for a node's children. */
  loadChildren?: ITreeControlProps["loadChildren"];
  /** Children requested per page. */
  pageSize?: number;
  /** Error message rendered when a page fails. */
  errorMessage?: string;
}

/** Return value of {@link useTreeControlData}. */
export interface IUseTreeControlDataReturn {
  /** State of a node, or `undefined` when it was never expanded. */
  getState: (value: string) => ITreeNodeState | undefined;
  /** Children loaded so far for a node, or `undefined` when never loaded. */
  getChildren: (value: string) => ITreeControlNode[] | undefined;
  /** Subscribes to state changes of a single node. */
  subscribe: (value: string, listener: () => void) => () => void;
  /** Loads the first page of a node's children if it was never loaded. */
  ensureChildren: (node: ITreeControlNode) => void;
  /** Loads the next page of a node's children. */
  loadMore: (node: ITreeControlNode) => void;
  /** Retries the failed page of a node. */
  retry: (node: ITreeControlNode) => void;
  /** Discards every loaded page. */
  reset: () => void;
}

/**
 * Owns the lazily loaded children of every expanded node.
 *
 * Each node keeps its own state object, so loading a node's children only
 * replaces that node's entry: siblings keep their identity and their rendered
 * output is never recomputed.
 */
export function useTreeControlData({
  nodes,
  loadChildren,
  pageSize = DEFAULT_PAGE_SIZE,
  errorMessage = ERROR_MESSAGE,
}: IUseTreeControlDataOptions): IUseTreeControlDataReturn {
  const [states, setStates] = useState<ReadonlyMap<string, ITreeNodeState>>(
    () => new Map<string, ITreeNodeState>(),
  );

  /** Latest states, readable from async callbacks without stale closures. */
  const statesRef = useRef(states);
  statesRef.current = states;

  /** Nodes with a page in flight, so a node is never requested twice. */
  const inFlightRef = useRef(new Set<string>());
  /** Per-node listeners, so a node update only re-renders that node. */
  const listenersRef = useRef(new Map<string, Set<() => void>>());
  /** Monotonic token used to discard responses from a discarded tree. */
  const tokenRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const patch = useCallback((value: string, next: Partial<ITreeNodeState>) => {
    setStates((previous) => {
      const current = previous.get(value) ?? EMPTY_STATE;
      const updated = new Map(previous);
      updated.set(value, { ...current, ...next });
      return updated;
    });
  }, []);

  const subscribe = useCallback((value: string, listener: () => void) => {
    const listeners = listenersRef.current;
    const bucket = listeners.get(value) ?? new Set<() => void>();
    bucket.add(listener);
    listeners.set(value, bucket);
    return () => {
      bucket.delete(listener);
      if (bucket.size === 0) listeners.delete(value);
    };
  }, []);

  // Notify only the listeners of the nodes whose state actually changed.
  const previousStatesRef = useRef(states);
  useEffect(() => {
    const previous = previousStatesRef.current;
    previousStatesRef.current = states;
    if (previous === states) return;

    for (const [value, state] of states) {
      if (previous.get(value) === state) continue;
      listenersRef.current.get(value)?.forEach((listener) => listener());
    }
  }, [states]);

  const fetchPage = useCallback(
    async (node: ITreeControlNode, append: boolean): Promise<void> => {
      if (!loadChildren) return;
      if (inFlightRef.current.has(node.value)) return;

      const current = statesRef.current.get(node.value) ?? EMPTY_STATE;
      if (append && !current.hasMore) return;

      inFlightRef.current.add(node.value);
      const token = tokenRef.current;
      const skip = append ? current.skip : 0;

      patch(node.value, append
        ? { isLoadingMore: true, error: undefined }
        : { isLoading: true, error: undefined });

      try {
        const page: ITreeControlChildrenPage = await loadChildren(node, skip, pageSize);
        if (!mountedRef.current || token !== tokenRef.current) return;

        const previous = statesRef.current.get(node.value) ?? EMPTY_STATE;
        const merged = append ? mergeNodes(previous.children, page.nodes) : page.nodes;
        // SharePoint paginates over raw row positions, so the offset must
        // advance by the rows consumed rather than by the nodes kept.
        const consumed = page.consumedHits ?? page.nodes.length;

        patch(node.value, {
          children: merged,
          hasMore: page.hasMore && consumed > 0,
          skip: skip + consumed,
          loaded: true,
          isLoading: false,
          isLoadingMore: false,
          error: undefined,
        });
      } catch {
        if (!mountedRef.current || token !== tokenRef.current) return;
        patch(node.value, {
          isLoading: false,
          isLoadingMore: false,
          error: errorMessage,
        });
      } finally {
        inFlightRef.current.delete(node.value);
      }
    },
    [errorMessage, loadChildren, pageSize, patch],
  );

  const ensureChildren = useCallback(
    (node: ITreeControlNode) => {
      const current = statesRef.current.get(node.value);
      if (current?.loaded || current?.isLoading) return;
      void fetchPage(node, false);
    },
    [fetchPage],
  );

  const loadMore = useCallback(
    (node: ITreeControlNode) => {
      const current = statesRef.current.get(node.value);
      if (!current?.loaded || !current.hasMore) return;
      if (current.isLoading || current.isLoadingMore) return;
      void fetchPage(node, true);
    },
    [fetchPage],
  );

  const retry = useCallback(
    (node: ITreeControlNode) => {
      const current = statesRef.current.get(node.value);
      void fetchPage(node, (current?.children.length ?? 0) > 0);
    },
    [fetchPage],
  );

  const reset = useCallback(() => {
    tokenRef.current += 1;
    inFlightRef.current.clear();
    setStates(new Map<string, ITreeNodeState>());
  }, []);

  // A new root set invalidates every loaded page.
  const rootSignature = useMemo(
    () => nodes.map((node) => node.value).join("\u0000"),
    [nodes],
  );
  const rootSignatureRef = useRef(rootSignature);
  useEffect(() => {
    if (rootSignatureRef.current === rootSignature) return;
    rootSignatureRef.current = rootSignature;
    reset();
  }, [reset, rootSignature]);

  const getState = useCallback(
    (value: string) => statesRef.current.get(value),
    [],
  );

  const getChildren = useCallback((value: string) => {
    const state = statesRef.current.get(value);
    return state?.loaded ? state.children : undefined;
  }, []);

  return useMemo(
    () => ({ getState, getChildren, subscribe, ensureChildren, loadMore, retry, reset }),
    [ensureChildren, getChildren, getState, loadMore, reset, retry, subscribe],
  );
}

/** Appends `incoming` to `existing`, dropping values already present. */
function mergeNodes(
  existing: ITreeControlNode[],
  incoming: ITreeControlNode[],
): ITreeControlNode[] {
  if (incoming.length === 0) return existing;

  const seen = new Set(existing.map((node) => node.value));
  const merged = [...existing];
  for (const node of incoming) {
    if (seen.has(node.value)) continue;
    seen.add(node.value);
    merged.push(node);
  }
  return merged;
}
