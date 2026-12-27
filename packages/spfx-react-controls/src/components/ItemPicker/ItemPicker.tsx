import * as React from "react";
import {
  Tag,
  TagPicker,
  TagPickerControl,
  TagPickerGroup,
  TagPickerInput,
  TagPickerList,
  TagPickerOption,
  TagPickerProps,
  Text,
  Tooltip,
} from "@fluentui/react-components";
import { ChevronRightRegular } from "@fluentui/react-icons";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useItemPickerStyles } from "./useItemPickerStyles";
import { IItemPickerProps } from "./IItemPickerProps";
import { IItemPickerOption } from "./IItemPickerOption";
import { useItemPickerStrings } from "../../localization";

/** Option values reserved for the picker's own status rows. */
const SENTINEL_VALUES = new Set(["no-options", "loading", "loading-more", "error"]);

const EMPTY_SET: ReadonlySet<string> = new Set<string>();

interface ITreeRow {
  option: IItemPickerOption;
  level: number;
  hasChildren: boolean;
  expanded: boolean;
  id: string;
  /** `true` when the node is expanded but its children are still loading. */
  isLoadingChildren: boolean;
}

const hasChildren = (option: IItemPickerOption): boolean =>
  (option.children?.length ?? 0) > 0 || option.hasChildren === true;

/** True when the option itself matches the search term. */
const matchesTerm = (option: IItemPickerOption, term: string): boolean =>
  option.text.toLowerCase().includes(term) ||
  (option.secondaryText?.toLowerCase().includes(term) ?? false);

/**
 * Keeps the nodes that match `term` plus the ancestors required to reach them.
 * Ancestors of a match are collected in `expand` so the tree reveals them.
 */
const filterTree = (
  nodes: IItemPickerOption[],
  term: string,
  expand: Set<string>,
): IItemPickerOption[] => {
  const result: IItemPickerOption[] = [];

  for (const node of nodes) {
    if (matchesTerm(node, term)) {
      result.push(node);
      continue;
    }

    const children = node.children?.length
      ? filterTree(node.children, term, expand)
      : [];

    if (children.length > 0) {
      expand.add(node.value);
      result.push({ ...node, children });
    }
  }

  return result;
};

export const ItemPicker: React.FunctionComponent<IItemPickerProps> = ({
  options,
  selectedOptions = [],
  onSelectionChange,
  onSearchChange,
  onLoadMore,
  onOpenChange,
  pagingInfo,
  placeholder,
  ariaLabel,
  disabled = false,
  maxSelectedOptions,
  width,
  className,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  onRetry,
  retryMessage,
  searchDebounceMs = 300,
  tagMaxWidth,
  tree,
  defaultExpandedValues,
  expandedValues,
  onExpandedChange,
  treeIndentSize = 20,
  selectBranchNodes = true,
  expandNodeLabel,
  collapseNodeLabel,
  onLoadChildren,
  loadingChildrenValues,
}) => {
  const styles = useItemPickerStyles();
  const pickerStrings = useItemPickerStrings();

  const resolvedPlaceholder = placeholder || pickerStrings.placeholder;
  const resolvedNoResults = noResultsMessage || pickerStrings.noResultsFound;
  const resolvedLoadingMessage = loadingMessage || pickerStrings.searching;
  const resolvedLoadingMore = loadingMoreMessage || pickerStrings.loadingMore;
  const resolvedRetry = retryMessage || pickerStrings.retry;
  const resolvedExpand = expandNodeLabel || pickerStrings.expandNode || "Expand";
  const resolvedCollapse = collapseNodeLabel || pickerStrings.collapseNode || "Collapse";

  /* ---- local state ---- */
  const [searchValue, setSearchValue] = useState("");
  const [internalExpanded, setInternalExpanded] = useState<string[]>(
    () => defaultExpandedValues ?? [],
  );
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const autoExpandedForRef = useRef<string | null>(null);
  /** Nodes already asked for children, so a re-expand does not re-request. */
  const requestedChildrenRef = useRef(new Set<string>());

  /* ---- derived ---- */
  const selectedValues = selectedOptions.map((o) => o.value);
  const selectedValue = selectedOptions[0]?.value;

  const isLoading = pagingInfo?.isLoading ?? false;
  const isLoadingMore = pagingInfo?.isLoadingMore ?? false;
  const hasMore = pagingInfo?.hasMore ?? false;

  const hasTreeData = useMemo(() => options.some(hasChildren), [options]);
  const isTree = tree ?? hasTreeData;

  // Tree mode is single-select: picking a node replaces the current selection.
  const effectiveMaxSelected = isTree ? 1 : maxSelectedOptions;

  // In tree mode the selected node stays visible so it keeps its check mark.
  const availableOptions = isTree
    ? options
    : options.filter((o) => !selectedValues.includes(o.value));

  /* ---- tree index: stable ids, value lookup, ancestor chains ---- */
  const generatedId = useId();
  const idPrefix = `itemPicker${generatedId.replace(/:/g, "")}`;

  const treeIndex = useMemo(() => {
    const ids = new Map<string, string>();
    const byValue = new Map<string, IItemPickerOption>();
    const ancestors = new Map<string, string[]>();
    let counter = 0;

    const walk = (nodes: IItemPickerOption[], trail: string[]): void => {
      for (const node of nodes) {
        ids.set(node.value, `${idPrefix}node${counter++}`);
        byValue.set(node.value, node);
        ancestors.set(node.value, trail);
        if (node.children?.length) {
          walk(node.children, [...trail, node.value]);
        }
      }
    };

    walk(options, []);
    return { ids, byValue, ancestors };
  }, [options, idPrefix]);

  /* ---- expansion ---- */
  const expanded = expandedValues ?? internalExpanded;
  const expandedSet = useMemo(() => new Set(expanded), [expanded]);
  const loadingChildrenSet = useMemo(
    () => new Set(loadingChildrenValues ?? []),
    [loadingChildrenValues],
  );

  const toggleExpanded = useCallback(
    (value: string) => {
      const next = expandedSet.has(value)
        ? expanded.filter((v) => v !== value)
        : [...expanded, value];

      if (expandedValues === undefined) {
        setInternalExpanded(next);
      }
      onExpandedChange?.(next);

      // Lazy trees: ask the host for the children the first time a node opens.
      if (!expandedSet.has(value) && onLoadChildren) {
        const node = treeIndex.byValue.get(value);
        if (node && !node.children?.length && !requestedChildrenRef.current.has(value)) {
          requestedChildrenRef.current.add(value);
          onLoadChildren(node);
        }
      }
    },
    [expanded, expandedSet, expandedValues, onExpandedChange, onLoadChildren, treeIndex],
  );

  // Reveal the selected node by expanding its ancestors (uncontrolled only).
  useEffect(() => {
    if (!isTree || expandedValues !== undefined || !selectedValue) return;
    if (autoExpandedForRef.current === selectedValue) return;

    autoExpandedForRef.current = selectedValue;
    const ancestors = treeIndex.ancestors.get(selectedValue);
    if (!ancestors?.length) return;

    setInternalExpanded((previous) => {
      const missing = ancestors.filter((v) => !previous.includes(v));
      return missing.length > 0 ? [...previous, ...missing] : previous;
    });
  }, [isTree, expandedValues, selectedValue, treeIndex]);

  /* ---- search filtering (tree mode without a host-owned search) ---- */
  const term = searchValue.trim().toLowerCase();
  const shouldFilterLocally = isTree && !onSearchChange && term.length > 0;

  const { visibleOptions, autoExpanded } = useMemo(() => {
    if (!shouldFilterLocally) {
      return { visibleOptions: options, autoExpanded: EMPTY_SET };
    }

    const expand = new Set<string>();
    return { visibleOptions: filterTree(options, term, expand), autoExpanded: expand };
  }, [options, shouldFilterLocally, term]);

  const effectiveExpanded = useMemo(() => {
    if (autoExpanded.size === 0) return expandedSet;
    return new Set([...expandedSet, ...autoExpanded]);
  }, [expandedSet, autoExpanded]);

  /* ---- flatten the visible tree into rows ---- */
  const treeRows = useMemo<ITreeRow[]>(() => {
    if (!isTree) return [];

    const rows: ITreeRow[] = [];

    const walk = (nodes: IItemPickerOption[], level: number): void => {
      for (const node of nodes) {
        const nodeHasChildren = hasChildren(node);
        const isExpanded = nodeHasChildren && effectiveExpanded.has(node.value);

        rows.push({
          option: node,
          level,
          hasChildren: nodeHasChildren,
          expanded: isExpanded,
          id: treeIndex.ids.get(node.value) ?? `${idPrefix}node-${node.value}`,
          isLoadingChildren: isExpanded && loadingChildrenSet.has(node.value),
        });

        if (isExpanded && node.children) {
          walk(node.children, level + 1);
        }
      }
    };

    walk(visibleOptions, 0);
    return rows;
  }, [isTree, visibleOptions, effectiveExpanded, treeIndex, idPrefix, loadingChildrenSet]);

  /* ---- search handling (debounced) ---- */
  const handleInputChange = useCallback(
    (value: string) => {
      setSearchValue(value);

      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }

      searchTimerRef.current = setTimeout(() => {
        onSearchChange?.(value);
      }, searchDebounceMs);
    },
    [onSearchChange, searchDebounceMs]
  );

  const clearSearch = useCallback((): void => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchValue("");
    onSearchChange?.("");
  }, [onSearchChange]);

  /* ---- infinite-scroll ---- */
  const handleScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      if (!hasMore || isLoadingMore) return;

      const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
      const threshold = 100;

      if (scrollTop + clientHeight >= scrollHeight - threshold) {
        onLoadMore?.();
      }
    },
    [hasMore, isLoadingMore, onLoadMore]
  );

  /* ---- selection ---- */
  const onOptionSelect: TagPickerProps["onOptionSelect"] = useCallback(
    (_e: unknown, data: { value: string; selectedOptions: string[] }) => {
      // Ignore non-selectable sentinel options
      if (SENTINEL_VALUES.has(data.value)) {
        return;
      }

      if (isTree) {
        const node = treeIndex.byValue.get(data.value);
        if (!node) return;

        // Tag dismiss: Fluent unselected the option before firing, so the
        // incoming list no longer contains the dismissed value. Tree mode
        // is single-select, so the dismissal is an empty selection.
        if (!data.selectedOptions.includes(data.value)) {
          clearSearch();
          onSelectionChange?.([]);
          return;
        }

        // Expand-only branches toggle instead of selecting.
        if (hasChildren(node) && !selectBranchNodes) {
          toggleExpanded(node.value);
          return;
        }

        // Single selection: clicking the current node keeps it selected.
        if (selectedValues.includes(node.value)) {
          return;
        }

        clearSearch();
        onSelectionChange?.([node]);
        return;
      }

      const newSelectedValues = data.selectedOptions;

      // Build the new selection from the previous set + any newly added item
      const newSelection = selectedOptions.filter((o) =>
        newSelectedValues.includes(o.value)
      );

      const addedValue = newSelectedValues.find(
        (v: string) => !selectedValues.includes(v)
      );

      if (addedValue) {
        const addedOption = options.find((o) => o.value === addedValue);
        if (addedOption) {
          if (effectiveMaxSelected && newSelection.length >= effectiveMaxSelected) {
            if (effectiveMaxSelected === 1) {
              newSelection.splice(0, newSelection.length, addedOption);
            } else {
              return;
            }
          } else {
            newSelection.push(addedOption);
          }
        }
        clearSearch();
      }

      onSelectionChange?.(newSelection);
    },
    [
      options,
      selectedOptions,
      selectedValues,
      onSelectionChange,
      clearSearch,
      effectiveMaxSelected,
      isTree,
      treeIndex,
      selectBranchNodes,
      toggleExpanded,
    ]
  );

  /* ---- keyboard expand / collapse (tree mode) ---- */
  const handleKeyDownCapture = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (!isTree) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

      const activeElement = listRef.current?.querySelector<HTMLElement>(
        "[data-activedescendant]",
      );
      if (!activeElement?.id) return;

      const value = Array.from(treeIndex.ids.entries()).find(
        ([, id]) => id === activeElement.id,
      )?.[0];
      if (!value) return;

      const node = treeIndex.byValue.get(value);
      if (!node || !hasChildren(node)) return;

      const isExpanded = effectiveExpanded.has(value);
      const shouldToggle =
        (event.key === "ArrowRight" && !isExpanded) ||
        (event.key === "ArrowLeft" && isExpanded);

      if (!shouldToggle) return;

      event.preventDefault();
      event.stopPropagation();
      toggleExpanded(value);
    },
    [isTree, treeIndex, effectiveExpanded, toggleExpanded],
  );

  /* ---- cleanup ---- */
  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  /* ---- render helpers ---- */
  const renderTreeRow = (row: ITreeRow) => {
    const expandOnly = row.hasChildren && !selectBranchNodes;

    const content = (
      <div className={styles.treeRow}>
        {row.hasChildren ? (
          <button
            type="button"
            tabIndex={-1}
            className={styles.treeToggle}
            aria-label={row.expanded ? resolvedCollapse : resolvedExpand}
            aria-expanded={row.expanded}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              toggleExpanded(row.option.value);
            }}
          >
            <ChevronRightRegular
              aria-hidden
              className={`${styles.treeToggleIcon} ${
                row.expanded ? styles.treeToggleIconExpanded : ""
              }`}
            />
          </button>
        ) : (
          <span className={styles.treeTogglePlaceholder} aria-hidden />
        )}
        <div className={styles.treeLabel}>
          <span className={styles.optionPrimary}>{row.option.text}</span>
          {row.option.secondaryText && (
            <Tooltip
              content={row.option.secondaryText}
              relationship="description"
              withArrow
            >
              <span className={styles.optionSecondary}>
                {row.option.secondaryText}
              </span>
            </Tooltip>
          )}
        </div>
      </div>
    );

    return (
      <React.Fragment key={row.option.value}>
        <TagPickerOption
          id={row.id}
          value={row.option.value}
          text={row.option.text}
          media={row.option.media as never}
          className={styles.option}
          style={{ paddingLeft: row.level * treeIndentSize }}
        >
          {expandOnly ? (
            <div
              style={{ display: "flex", flex: "1 1 auto", minWidth: 0 }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                toggleExpanded(row.option.value);
              }}
            >
              {content}
            </div>
          ) : (
            content
          )}
        </TagPickerOption>
        {row.isLoadingChildren && (
          <div
            className={styles.treeLoadingRow}
            style={{ paddingLeft: (row.level + 1) * treeIndentSize + 20 }}
            role="presentation"
          >
            {resolvedLoadingMore}
          </div>
        )}
      </React.Fragment>
    );
  };

  const renderFlatOption = (option: IItemPickerOption) => (
    <TagPickerOption
      key={option.value}
      value={option.value}
      text={option.text}
      media={option.media as never}
      className={styles.option}
    >
      <div className={styles.optionContent}>
        <span className={styles.optionPrimary}>{option.text}</span>
        {option.secondaryText && (
          <Tooltip
            content={option.secondaryText}
            relationship="description"
            withArrow
          >
            <span className={styles.optionSecondary}>
              {option.secondaryText}
            </span>
          </Tooltip>
        )}
      </div>
    </TagPickerOption>
  );

  const hasVisibleOptions = isTree
    ? treeRows.length > 0
    : availableOptions.length > 0;

  /* ---- render ---- */
  return (
    <div
      className={`${styles.container} ${className || ""}`}
      onKeyDownCapture={handleKeyDownCapture}
      {...(width && { style: { width } })}
    >
      <TagPicker
        onOptionSelect={onOptionSelect}
        onOpenChange={(_e, data) => onOpenChange?.(data.open)}
        selectedOptions={selectedValues}
        disabled={disabled}
      >
        <TagPickerControl className={styles.tagPickerControl}>
          <TagPickerGroup aria-label={pickerStrings.selectedItems}>
            {selectedOptions.map((option) => {
              const tagText = option.tagText ?? option.text;
              return (
                <Tag
                  key={option.value}
                  shape="circular"
                  media={
                    (option.tagMedia ?? option.media) ? (
                      <span className={styles.tagMedia}>
                        {(option.tagMedia ?? option.media) as never}
                      </span>
                    ) : undefined
                  }
                  value={option.value}
                  dismissible
                  disabled={disabled}
                >
                  {tagMaxWidth ? (
                    <Tooltip content={tagText} relationship="description" withArrow>
                      <span
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          display: "block",
                          maxWidth: typeof tagMaxWidth === "number" ? `${tagMaxWidth}px` : tagMaxWidth,
                        }}
                      >
                        {tagText}
                      </span>
                    </Tooltip>
                  ) : tagText}
                </Tag>
              );
            })}
          </TagPickerGroup>
          <TagPickerInput
            className={styles.tagPickerInput}
            aria-label={ariaLabel || pickerStrings.searchItems}
            placeholder={resolvedPlaceholder}
            value={searchValue}
            onChange={(e) => handleInputChange(e.target.value)}
            disabled={disabled}
          />
        </TagPickerControl>

        <TagPickerList
          ref={listRef}
          onScroll={handleScroll}
          className={styles.pickerList}
        >
          {isLoading ? (
            <TagPickerOption value="loading">{resolvedLoadingMessage}</TagPickerOption>
          ) : errorMessage ? (
            <TagPickerOption value="error" text={errorMessage}>
              <div className={styles.optionContent}>
                <Text size={200}>{errorMessage}</Text>
                {onRetry && (
                  <button
                    type="button"
                    className={styles.retryButton}
                    onClick={(event) => {
                      event.stopPropagation();
                      onRetry();
                    }}
                  >
                    {resolvedRetry}
                  </button>
                )}
              </div>
            </TagPickerOption>
          ) : hasVisibleOptions ? (
            <>
              {isTree
                ? treeRows.map(renderTreeRow)
                : availableOptions.map(renderFlatOption)}
              {isLoadingMore && (
                <TagPickerOption value="loading-more">
                  {resolvedLoadingMore}
                </TagPickerOption>
              )}
            </>
          ) : (
            <TagPickerOption value="no-options">
              {resolvedNoResults}
            </TagPickerOption>
          )}
        </TagPickerList>
      </TagPicker>
    </div>
  );
};
