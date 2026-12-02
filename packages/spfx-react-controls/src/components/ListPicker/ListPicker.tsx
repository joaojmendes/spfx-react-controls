/** @jsxImportSource @emotion/react */
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LibraryRegular, ListRegular } from "@fluentui/react-icons";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { useItemPickerStrings } from "../../hooks/useLocalizationStrings";
import type { IListPickerOption } from "./IListPickerOption";
import type { IListPickerProps } from "./IListPickerProps";
import { DOCUMENT_LIBRARY_BASE_TEMPLATE } from "./ListPicker.helpers";
import { useListPickerData } from "./useListPickerData";
import { useListPickerStyles } from "./useListPickerStyles";

/**
 * SharePoint list picker.
 *
 * Composes the existing {@link ItemPicker} and feeds it from the SharePoint
 * lists REST API (`GET /_api/web/lists`):
 *
 * - Opening the picker loads the first page of lists without requiring search
 *   text (default discovery).
 * - Typing performs a debounced, server-side search that resets pagination.
 * - Scrolling near the bottom appends the next server-side page.
 * - Clearing the search restores the default discovery view.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react` `ListPicker`.
 * Requires an SPFx context, either through the `context` prop or through
 * `SPFxControlsProvider`.
 */
export const ListPicker: React.FunctionComponent<IListPickerProps> = ({
  context,
  className,
  disabled = false,
  baseTemplate,
  filter,
  includeHidden,
  orderBy,
  selectedList,
  multiSelect = false,
  label,
  placeHolder,
  placeholder,
  onSelectionChanged,
  webAbsoluteUrl,
  contentTypeId,
  refreshToggle,
  pageSize,
  searchDebounceMs,
  width,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  retryMessage,
  loadLists,
  selectedOptions: selectedOptionsProp,
  onSelectionChange,
  maxSelectedOptions,
}) => {
  const strings = useItemPickerStrings();
  const styles = useListPickerStyles();

  const {
    lists,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    ensureLoaded,
    setSearchText,
    loadMore,
    retry,
  } = useListPickerData({
    context,
    webAbsoluteUrl,
    baseTemplate,
    filter,
    includeHidden,
    orderBy,
    contentTypeId,
    refreshToggle,
    pageSize,
    searchDebounceMs,
    loadLists,
  });

  const options = useMemo<IListPickerOption[]>(
    () =>
      lists.map((list) => {
        const isLibrary = list.baseTemplate === DOCUMENT_LIBRARY_BASE_TEMPLATE;
        return {
          value: list.id,
          id: list.id,
          text: list.title,
          title: list.title,
          baseTemplate: list.baseTemplate,
          isLibrary,
          itemCount: list.itemCount,
          lastItemModifiedDate: list.lastItemModifiedDate,
          secondaryText: buildSecondaryText(list.itemCount, list.lastItemModifiedDate),
          media: isLibrary ? (
            <LibraryRegular className={styles.listIcon} aria-hidden />
          ) : (
            <ListRegular className={styles.listIcon} aria-hidden />
          ),
        };
      }),
    [lists, styles.listIcon],
  );

  /**
   * Every list ever seen, keyed by id. Keeps selected tags resolvable after a
   * search hides the list that produced them.
   */
  const [knownLists, setKnownLists] = useState<ReadonlyMap<string, IListPickerOption>>(
    () => new Map<string, IListPickerOption>(),
  );

  useEffect(() => {
    setKnownLists((previous) => {
      let next: Map<string, IListPickerOption> | undefined;
      for (const option of options) {
        if (previous.has(option.value)) continue;
        next ??= new Map(previous);
        next.set(option.value, option);
      }
      return next ?? previous;
    });
  }, [options]);

  const selectedIds = useMemo(() => normaliseSelectedList(selectedList), [selectedList]);

  const selectedOptions = useMemo<IListPickerOption[]>(() => {
    if (selectedOptionsProp) return selectedOptionsProp;
    return selectedIds.map((id) => knownLists.get(id) ?? buildPlaceholderOption(id));
  }, [knownLists, selectedIds, selectedOptionsProp]);

  const handleSelectionChange = useCallback(
    (next: IItemPickerOption[]) => {
      // ItemPicker echoes back the option objects it was given, so resolve each
      // value against the known lists instead of casting.
      const byValue = new Map<string, IListPickerOption>();
      for (const option of selectedOptions) byValue.set(option.value, option);
      for (const option of options) byValue.set(option.value, option);

      const resolved = next
        .map((option) => byValue.get(option.value))
        .filter((option): option is IListPickerOption => option !== undefined);

      onSelectionChange?.(resolved);
      onSelectionChanged?.(
        multiSelect ? resolved.map((option) => option.id) : (resolved[0]?.id ?? ""),
      );
    },
    [multiSelect, onSelectionChange, onSelectionChanged, options, selectedOptions],
  );

  const resolvedMaxSelected = multiSelect ? maxSelectedOptions : 1;
  const resolvedPlaceholder = placeholder ?? placeHolder ?? strings.placeholder;

  return (
    <div className={`${styles.container} ${className ?? ""}`}>
      {label && <span className={styles.label}>{label}</span>}
      <ItemPicker
        options={options}
        selectedOptions={selectedOptions}
        onSelectionChange={handleSelectionChange}
        onSearchChange={setSearchText}
        onLoadMore={loadMore}
        onOpenChange={(open) => {
          if (open) ensureLoaded();
        }}
        pagingInfo={{ hasMore, isLoading, isLoadingMore }}
        placeholder={resolvedPlaceholder}
        noResultsMessage={noResultsMessage ?? strings.noResultsFound}
        loadingMessage={loadingMessage ?? strings.searching}
        loadingMoreMessage={loadingMoreMessage ?? strings.loadingMore}
        errorMessage={error ? (errorMessage ?? error) : undefined}
        onRetry={error ? retry : undefined}
        retryMessage={retryMessage ?? strings.retry}
        // The data hook owns debouncing, so ItemPicker must not debounce again.
        searchDebounceMs={0}
        maxSelectedOptions={resolvedMaxSelected}
        width={width}
        disabled={disabled}
      />
    </div>
  );
};

/** Normalises the `selectedList` prop into a de-duplicated id array. */
function normaliseSelectedList(selectedList: string | string[] | undefined): string[] {
  if (selectedList === undefined) return [];
  const values = Array.isArray(selectedList) ? selectedList : [selectedList];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const value of values) {
    if (typeof value !== "string" || value.length === 0 || seen.has(value)) continue;
    seen.add(value);
    ids.push(value);
  }
  return ids;
}

/**
 * Builds a stand-in option for a selected id that has not been loaded yet, so
 * the tag stays visible until the list appears in a page.
 */
function buildPlaceholderOption(id: string): IListPickerOption {
  return {
    value: id,
    id,
    text: id,
    title: id,
    baseTemplate: 0,
    isLibrary: false,
  };
}

/** Builds the secondary line shown under the list title. */
function buildSecondaryText(
  itemCount: number | undefined,
  lastItemModifiedDate: string | undefined,
): string | undefined {
  if (typeof itemCount === "number") {
    return itemCount === 1 ? "1 item" : `${itemCount} items`;
  }
  return lastItemModifiedDate;
}
