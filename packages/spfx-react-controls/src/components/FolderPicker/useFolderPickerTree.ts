import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { useLogging } from "../../hooks/useLogging";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import type { ITreeControlChildrenPage, ITreeControlNode } from "../TreeControl";
import type { IFolderPickerPageItem } from "./IFolderPickerPage";
import {
  FOLDER_PICKER_PAGE_SIZE,
  getFoldersErrorMessage,
  isThrottlingError,
  trimTrailingSlashes,
} from "./FolderPicker.helpers";
import { loadFoldersWithRest } from "./useFolderPickerData";
import type { IFolderPickerProps } from "./IFolderPickerProps";

/**
 * A folder node rendered by the folder tree.
 *
 * Extends the REST projection with the tree metadata `TreeControl` needs.
 */
export interface IFolderPickerTreeNode extends IFolderPickerPageItem {
  /** `true` when the folder may have sub-folders to load on expand. */
  hasChildren?: boolean;
}

/** Options accepted by {@link useFolderPickerTree}. */
export interface IUseFolderPickerTreeOptions {
  /** Explicit SPFx context. */
  context?: BaseComponentContext;
  /** Absolute URL of the web whose folders are listed. */
  webAbsoluteUrl?: string;
  /** Server-relative URL of the folder rendered as the tree root. */
  rootFolderServerRelativeUrl: string;
  /** Number of folders requested per page. Defaults to {@link FOLDER_PICKER_PAGE_SIZE}. */
  pageSize?: number;
  /** Optional folders request override (tests / custom routing). */
  loadFolders?: IFolderPickerProps["loadFolders"];
  /** When `false` the hook stays idle and never requests the root page. */
  enabled?: boolean;
}

/** Return value of {@link useFolderPickerTree}. */
export interface IUseFolderPickerTreeReturn {
  /** Root folders of the tree. */
  nodes: ITreeControlNode[];
  /**
   * Loads one page of sub-folders of `node`.
   *
   * Only the expanded node is queried, so expanding a folder never re-fetches
   * or re-renders the rest of the tree.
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


/**
 * Owns the root level of the folder hierarchy used by `FolderPicker`.
 *
 * Only the root page lives here: every deeper level is paged on demand by
 * `TreeControl` through {@link IUseFolderPickerTreeReturn.loadChildren}, which
 * keeps a single expansion from touching any other part of the tree.
 *
 * Pass `enabled: false` to defer the root request until the host is ready —
 * `FolderPicker` uses it to wait for the popover to open.
 */
export function useFolderPickerTree(
  options: IUseFolderPickerTreeOptions,
): IUseFolderPickerTreeReturn {
  const {
    context,
    webAbsoluteUrl,
    rootFolderServerRelativeUrl,
    pageSize = FOLDER_PICKER_PAGE_SIZE,
    loadFolders,
    enabled = true,
  } = options;

  const providedContext = useSPFxContext();
  const resolvedContext = context ?? providedContext;
  const resolvedWebAbsoluteUrl =
    webAbsoluteUrl ?? resolvedContext?.pageContext.web.absoluteUrl;
  const root = trimTrailingSlashes(rootFolderServerRelativeUrl);
  const { error: logError } = useLogging("FolderPicker");

  const [nodes, setNodes] = useState<ITreeControlNode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const loadedRef = useRef(false);
  const inFlightRef = useRef(false);
  const tokenRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const requestPage = useCallback(
    async (
      parentUrl: string,
      skip: number,
      top: number,
    ): Promise<ITreeControlChildrenPage> => {
      const page = loadFolders
        ? await loadFolders("", skip, top, parentUrl)
        : await loadFoldersWithRest(
            resolvedContext,
            resolvedWebAbsoluteUrl,
            parentUrl,
            "",
            skip,
            top,
          );

      return {
        nodes: page.folders.map(toTreeNode),
        hasMore: page.hasMore && page.consumedHits > 0,
        consumedHits: page.consumedHits,
      };
    },
    [loadFolders, resolvedContext, resolvedWebAbsoluteUrl],
  );

  const loadRoot = useCallback(async (): Promise<void> => {
    if (!root) return;
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    const token = tokenRef.current;
    setIsLoading(true);
    setError(undefined);

    try {
      const page = await requestPage(root, 0, pageSize);
      if (!mountedRef.current || token !== tokenRef.current) return;
      setNodes(page.nodes);
      loadedRef.current = true;
    } catch (caught) {
      if (!mountedRef.current || token !== tokenRef.current) return;
      logError(
        isThrottlingError(caught)
          ? "Folders request was throttled by SharePoint"
          : "Folders request failed",
        caught instanceof Error ? caught : undefined,
      );
      setError(getFoldersErrorMessage(caught));
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current && token === tokenRef.current) setIsLoading(false);
    }
  }, [logError, pageSize, requestPage, root]);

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
    (node: ITreeControlNode, skip: number, top: number) =>
      requestPage(node.value, skip, top),
    [requestPage],
  );

  // A new root invalidates the loaded page.
  const rootRef = useRef(root);
  useEffect(() => {
    if (rootRef.current === root) return;
    rootRef.current = root;
    tokenRef.current += 1;
    inFlightRef.current = false;
    loadedRef.current = false;
    setNodes([]);
    setError(undefined);
    setIsLoading(false);
  }, [root]);

  return useMemo(
    () => ({ nodes, loadChildren, isLoading, error, ensureLoaded, retry }),
    [ensureLoaded, error, isLoading, loadChildren, nodes, retry],
  );
}

/** Maps a REST folder row to a tree node. */
function toTreeNode(folder: IFolderPickerPageItem): ITreeControlNode {
  return {
    value: folder.serverRelativeUrl,
    text: folder.name,
    secondaryText: folder.timeLastModified,
    // SharePoint does not report whether a folder has sub-folders, so every
    // folder starts expandable and becomes a leaf once a page comes back empty.
    hasChildren: true,
    data: folder,
  };
}
