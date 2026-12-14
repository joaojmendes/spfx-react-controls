import * as React from "react";
import { Checkbox, Text, useId } from "@fluentui/react-components";
import { ChevronRightRegular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import type { ITreeControlNode } from "./ITreeControlNode";
import type { ITreeControlProps } from "./ITreeControlProps";
import { useTreeControlData } from "./useTreeControlData";
import type { ITreeNodeState } from "./useTreeControlData";
import { useTreeControlStyles } from "./useTreeControlStyles";

const DEFAULT_INDENT_SIZE = 20;
const DEFAULT_MAX_HEIGHT = 320;
const DEFAULT_EXPAND_LABEL = "Expand";
const DEFAULT_COLLAPSE_LABEL = "Collapse";
const DEFAULT_LOADING = "Loading…";
const DEFAULT_LOADING_MORE = "Loading more…";
const DEFAULT_LOAD_MORE = "Load more";
const DEFAULT_ERROR = "Unable to load items. Please try again.";
const DEFAULT_RETRY = "Retry";
const DEFAULT_EMPTY = "No items to display.";

/** Shared context so deep nodes do not need every prop threaded through. */
interface ITreeContext {
  styles: ReturnType<typeof useTreeControlStyles>;
  selectionMode: "single" | "multiple";
  selectionIndicator: "checkbox" | "none";
  renderNodeActions: ITreeControlProps["renderNodeActions"];
  selected: ReadonlySet<string>;
  expanded: ReadonlySet<string>;
  indentSize: number;
  disabled: boolean;
  scrollRoot: HTMLElement | null;
  labels: {
    expand: string;
    collapse: string;
    loading: string;
    loadingMore: string;
    loadMore: string;
    error: string;
    retry: string;
  };
  getState: (value: string) => ITreeNodeState | undefined;
  getChildren: (value: string) => ITreeControlNode[] | undefined;
  subscribe: (value: string, listener: () => void) => () => void;
  ensureChildren: (node: ITreeControlNode) => void;
  loadMore: (node: ITreeControlNode) => void;
  retry: (node: ITreeControlNode) => void;
  onToggleExpanded: (node: ITreeControlNode) => void;
  onToggleSelected: (node: ITreeControlNode) => void;
}

const TreeContext = React.createContext<ITreeContext | null>(null);

function useTreeContext(): ITreeContext {
  const context = React.useContext(TreeContext);
  if (!context) {
    throw new Error("TreeControl nodes must be rendered inside TreeControl.");
  }
  return context;
}

/**
 * Re-renders the calling component whenever the state of `value` changes.
 *
 * Subscribing per node keeps a node's loading state from re-rendering its
 * siblings, which is what makes expanding a node cheap.
 */
function useNodeState(value: string): ITreeNodeState | undefined {
  const context = useTreeContext();
  const [, forceRender] = React.useReducer((count: number) => count + 1, 0);

  React.useEffect(
    () => context.subscribe(value, forceRender),
    [context, value],
  );

  return context.getState(value);
}

/**
 * Observes a sentinel element and calls `onIntersect` when it scrolls into
 * view. Returns the sentinel ref plus whether the observer is available, so
 * callers can fall back to an explicit action when it is not.
 */
function useSentinel(
  onIntersect: () => void,
  enabled: boolean,
  root: HTMLElement | null,
): { ref: React.RefObject<HTMLDivElement>; supported: boolean } {
  const ref = React.useRef<HTMLDivElement>(null);
  const callbackRef = React.useRef(onIntersect);
  callbackRef.current = onIntersect;

  const [supported, setSupported] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) return;

    const element = ref.current;
    if (!element) return;

    const view = element.ownerDocument?.defaultView;
    const Observer = view?.IntersectionObserver;
    if (!Observer) return;

    setSupported(true);
    const observer = new Observer(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          callbackRef.current();
        }
      },
      { root, rootMargin: "0px 0px 64px 0px", threshold: 0 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      setSupported(false);
    };
  }, [enabled, root]);

  return { ref, supported };
}

/** Renders the loading / error / load-more footer of an expanded node. */
const NodeFooter: React.FC<{ node: ITreeControlNode; level: number }> = ({
  node,
  level,
}) => {
  const context = useTreeContext();
  const { styles, labels, indentSize } = context;
  const state = useNodeState(node.value);

  const wantsMore = Boolean(state?.hasMore) && !state?.error;
  const sentinel = useSentinel(
    () => context.loadMore(node),
    wantsMore && !state?.isLoadingMore,
    context.scrollRoot,
  );

  const paddingLeft = (level + 1) * indentSize;

  if (state?.error) {
    return (
      <div className={styles.status} style={{ paddingLeft }}>
        <span>{labels.error}</span>
        <button
          type="button"
          className={styles.retryButton}
          onClick={() => context.retry(node)}
        >
          {labels.retry}
        </button>
      </div>
    );
  }

  if (state?.isLoading) {
    return (
      <div className={styles.status} style={{ paddingLeft }}>
        {labels.loading}
      </div>
    );
  }

  if (state?.isLoadingMore) {
    return (
      <div className={styles.status} style={{ paddingLeft }}>
        {labels.loadingMore}
      </div>
    );
  }

  if (!wantsMore) return null;

  return (
    <div className={styles.status} style={{ paddingLeft }}>
      <div ref={sentinel.ref} aria-hidden="true" style={{ height: 1 }} />
      <button
        type="button"
        className={styles.retryButton}
        onClick={() => context.loadMore(node)}
      >
        {labels.loadMore}
      </button>
    </div>
  );
};

/** Renders one node and, when expanded, its children. */
const TreeNode: React.FC<{ node: ITreeControlNode; level: number }> =
  React.memo(({ node, level }) => {
    const context = useTreeContext();
    const { styles, indentSize } = context;

    const state = useNodeState(node.value);
    const isExpanded = context.expanded.has(node.value);
    const isSelected = context.selected.has(node.value);
    const isDisabled = context.disabled || Boolean(node.disabled);

    const children = state?.loaded ? state.children : (node.children ?? []);
    // A lazy node must declare `hasChildren`; otherwise only nodes that
    // already carry children are expandable, so leaves never show a toggle.
    const canExpand = node.hasChildren ?? children.length > 0;

    const handleToggleExpanded = React.useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();
        context.onToggleExpanded(node);
      },
      [context, node],
    );

    const handleSelect = React.useCallback(() => {
      if (isDisabled) return;
      context.onToggleSelected(node);
    }, [context, isDisabled, node]);

    const handleKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;

        if (event.key === "ArrowRight" && canExpand && !isExpanded) {
          event.preventDefault();
          context.onToggleExpanded(node);
        } else if (event.key === "ArrowLeft" && canExpand && isExpanded) {
          event.preventDefault();
          context.onToggleExpanded(node);
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleSelect();
        }
      },
      [canExpand, context, handleSelect, isExpanded, node],
    );

    const rowClassName = [
      styles.nodeRow,
      isSelected ? styles.nodeSelected : "",
      isDisabled ? styles.nodeDisabled : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div
        className={styles.node}
        role="treeitem"
        data-tree-value={node.value}
        aria-expanded={canExpand ? isExpanded : undefined}
        aria-selected={isSelected}
        tabIndex={
          context.selectionIndicator === "none" && !isDisabled ? 0 : undefined
        }
        onKeyDown={
          context.selectionIndicator === "none" ? handleKeyDown : undefined
        }
      >
        <div
          className={rowClassName}
          data-tree-row={node.value}
          style={{ paddingLeft: level * indentSize }}
          onClick={handleSelect}
          onKeyDown={
            context.selectionIndicator === "checkbox"
              ? handleKeyDown
              : undefined
          }
          role="presentation"
        >
          {canExpand ? (
            <button
              type="button"
              className={styles.toggle}
              aria-label={
                isExpanded ? context.labels.collapse : context.labels.expand
              }
              aria-expanded={isExpanded}
              disabled={isDisabled}
              onClick={handleToggleExpanded}
            >
              <ChevronRightRegular
                className={[
                  styles.toggleIcon,
                  isExpanded ? styles.toggleIconExpanded : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              />
            </button>
          ) : (
            <span className={styles.togglePlaceholder} aria-hidden="true" />
          )}

          {context.selectionIndicator === "checkbox" && (
            <Checkbox
              className={styles.checkbox}
              checked={isSelected}
              disabled={isDisabled}
              shape={context.selectionMode === "single" ? "circular" : "square"}
              aria-label={node.text}
              onClick={(event) => event.stopPropagation()}
              onChange={handleSelect}
            />
          )}

          <span className={styles.media} aria-hidden="true">
            {node.media}
          </span>

          <span className={styles.content}>
            <span className={styles.primary} title={node.text}>
              {node.text}
            </span>
            {node.secondaryText && (
              <span className={styles.secondary} title={node.secondaryText}>
                {node.secondaryText}
              </span>
            )}
          </span>
          {context.renderNodeActions && (
            <Stack
              direction="horizontal"
              alignItems="center"
              className={styles.actions}
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              {context.renderNodeActions(node, {
                selected: isSelected,
                expanded: isExpanded,
                disabled: isDisabled,
              })}
            </Stack>
          )}
        </div>

        {isExpanded && (
          <>
            {children.map((child) => (
              <TreeNode key={child.value} node={child} level={level + 1} />
            ))}
            <NodeFooter node={node} level={level} />
          </>
        )}
      </div>
    );
  });
TreeNode.displayName = "TreeNode";

/**
 * A data-source agnostic tree with lazy, per-node infinite scrolling and
 * single or multiple selection.
 *
 * Expanding a node loads only that node's children, so the rest of the tree is
 * never re-fetched and never re-rendered. Children are indented so their label
 * starts exactly where their parent's label starts.
 */
export const TreeControl: React.FC<ITreeControlProps> = ({
  nodes,
  loadChildren,
  pageSize,
  selectionMode = "single",
  selectionIndicator = "checkbox",
  renderNodeActions,
  selectedValues,
  onSelectionChange,
  defaultSelectedValues,
  expandedValues,
  onExpandedChange,
  defaultExpandedValues,
  indentSize = DEFAULT_INDENT_SIZE,
  disabled = false,
  width,
  className,
  maxHeight = DEFAULT_MAX_HEIGHT,
  loadingMessage = DEFAULT_LOADING,
  loadingMoreMessage = DEFAULT_LOADING_MORE,
  loadMoreMessage = DEFAULT_LOAD_MORE,
  errorMessage = DEFAULT_ERROR,
  retryMessage = DEFAULT_RETRY,
  emptyMessage = DEFAULT_EMPTY,
  expandNodeLabel = DEFAULT_EXPAND_LABEL,
  collapseNodeLabel = DEFAULT_COLLAPSE_LABEL,
  ariaLabel,
  label,
  required,
}) => {
  const styles = useTreeControlStyles();
  const labelId = useId("tree-control-label");

  const [scrollRoot, setScrollRoot] = React.useState<HTMLElement | null>(null);

  const [internalSelected, setInternalSelected] = React.useState<string[]>(
    () => defaultSelectedValues ?? [],
  );
  const [internalExpanded, setInternalExpanded] = React.useState<string[]>(
    () => defaultExpandedValues ?? [],
  );

  const selectedList = selectedValues ?? internalSelected;
  const expandedList = expandedValues ?? internalExpanded;

  const selected = React.useMemo(() => new Set(selectedList), [selectedList]);
  const expanded = React.useMemo(() => new Set(expandedList), [expandedList]);

  const data = useTreeControlData({
    nodes,
    loadChildren,
    pageSize,
    errorMessage,
  });

  /**
   * Resolves node values to their node objects.
   *
   * Walks the tree at call time rather than caching an index, because children
   * are loaded lazily and a memoized index would miss them.
   */
  const resolveNodes = React.useCallback(
    (values: string[]): ITreeControlNode[] => {
      if (values.length === 0) return [];

      const wanted = new Set(values);
      const found = new Map<string, ITreeControlNode>();

      const walk = (list: ITreeControlNode[]): void => {
        for (const node of list) {
          if (found.has(node.value)) continue;
          if (wanted.has(node.value)) found.set(node.value, node);
          walk(data.getChildren(node.value) ?? node.children ?? []);
        }
      };
      walk(nodes);

      return values
        .map((value) => found.get(value))
        .filter((node): node is ITreeControlNode => Boolean(node));
    },
    [data, nodes],
  );

  const emitSelection = React.useCallback(
    (values: string[]) => {
      if (selectedValues === undefined) setInternalSelected(values);
      onSelectionChange?.(values, resolveNodes(values));
    },
    [onSelectionChange, resolveNodes, selectedValues],
  );

  const emitExpanded = React.useCallback(
    (values: string[]) => {
      if (expandedValues === undefined) setInternalExpanded(values);
      onExpandedChange?.(values);
    },
    [expandedValues, onExpandedChange],
  );

  const onToggleSelected = React.useCallback(
    (node: ITreeControlNode) => {
      if (selectionMode === "single") {
        emitSelection(selected.has(node.value) ? [] : [node.value]);
        return;
      }
      const next = new Set(selected);
      if (next.has(node.value)) next.delete(node.value);
      else next.add(node.value);
      emitSelection([...next]);
    },
    [emitSelection, selected, selectionMode],
  );

  /**
   * Loads the children of every expanded node that has not been fetched yet.
   *
   * Expansion can be driven from outside (controlled `expandedValues` or
   * `defaultExpandedValues`), in which case no toggle ever fires and the
   * children would otherwise never be requested.
   */
  React.useEffect(() => {
    if (expandedList.length === 0) return;
    for (const node of resolveNodes(expandedList)) {
      if (node.hasChildren === false) continue;
      data.ensureChildren(node);
    }
  }, [data, expandedList, resolveNodes]);

  const onToggleExpanded = React.useCallback(
    (node: ITreeControlNode) => {
      const next = new Set(expanded);
      if (next.has(node.value)) {
        next.delete(node.value);
      } else {
        next.add(node.value);
        data.ensureChildren(node);
      }
      emitExpanded([...next]);
    },
    [data, emitExpanded, expanded],
  );

  const context = React.useMemo<ITreeContext>(
    () => ({
      styles,
      selectionMode,
      selectionIndicator,
      renderNodeActions,
      selected,
      expanded,
      indentSize,
      disabled,
      scrollRoot,
      labels: {
        expand: expandNodeLabel,
        collapse: collapseNodeLabel,
        loading: loadingMessage,
        loadingMore: loadingMoreMessage,
        loadMore: loadMoreMessage,
        error: errorMessage,
        retry: retryMessage,
      },
      getState: data.getState,
      getChildren: data.getChildren,
      subscribe: data.subscribe,
      ensureChildren: data.ensureChildren,
      loadMore: data.loadMore,
      retry: data.retry,
      onToggleExpanded,
      onToggleSelected,
    }),
    [
      collapseNodeLabel,
      data.ensureChildren,
      data.getChildren,
      data.getState,
      data.loadMore,
      data.retry,
      data.subscribe,
      disabled,
      errorMessage,
      expandNodeLabel,
      expanded,
      indentSize,
      loadingMessage,
      loadingMoreMessage,
      loadMoreMessage,
      onToggleExpanded,
      onToggleSelected,
      retryMessage,
      renderNodeActions,
      scrollRoot,
      selected,
      selectionMode,
      selectionIndicator,
      styles,
    ],
  );

  const rootClassName = [styles.container, className].filter(Boolean).join(" ");

  return (
    <div className={rootClassName} style={{ width }}>
      {label && (
        <Text className={styles.label} id={labelId}>
          {label}
          {required ? " *" : ""}
        </Text>
      )}
      <div
        ref={setScrollRoot}
        className={styles.tree}
        style={{ maxHeight }}
        role="tree"
        aria-label={ariaLabel ?? (label ? undefined : "Tree")}
        aria-labelledby={label ? labelId : undefined}
        aria-multiselectable={selectionMode === "multiple" ? true : undefined}
      >
        {nodes.length === 0 ? (
          <div className={styles.empty}>{emptyMessage}</div>
        ) : (
          <TreeContext.Provider value={context}>
            {nodes.map((node) => (
              <TreeNode key={node.value} node={node} level={0} />
            ))}
          </TreeContext.Provider>
        )}
      </div>
    </div>
  );
};

TreeControl.displayName = "TreeControl";
