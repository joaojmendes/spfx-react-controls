/** @jsxImportSource @emotion/react */
import * as React from "react";
import { useCallback, useMemo } from "react";
import { GlobeRegular } from "@fluentui/react-icons";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { useItemPickerStrings } from "../../hooks/useLocalizationStrings";
import type { ISitePickerOption } from "./ISitePickerOption";
import type { ISitePickerProps } from "./ISitePickerProps";
import { useSitePickerData } from "./useSitePickerData";
import { useSitePickerStyles } from "./useSitePickerStyles";

/**
 * SharePoint site picker.
 *
 * Composes the existing {@link ItemPicker} and feeds it from the Microsoft
 * Graph Search API (`POST /v1.0/search/query`, `entityTypes: ["site"]`):
 *
 * - Opening the picker loads the first page of sites without requiring search
 *   text (default discovery).
 * - Typing performs a debounced, server-side search that resets pagination.
 * - Scrolling near the bottom appends the next server-side page.
 * - Clearing the search restores the default discovery view.
 *
 * Requires the delegated `Sites.Read.All` permission and an SPFx context
 * provided by `SPFxControlsProvider`.
 */
export const SitePicker: React.FunctionComponent<ISitePickerProps> = ({
  selectedOptions = [],
  onSelectionChange,
  maxSelectedOptions,
  width,
  className,
  placeholder,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  retryMessage,
  searchDebounceMs,
  disabled = false,
  pageSize,
  searchSites,
}) => {
  const strings = useItemPickerStrings();
  const styles = useSitePickerStyles();

  const {
    sites,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    ensureLoaded,
    setSearchText,
    loadMore,
    retry,
  } = useSitePickerData({ pageSize, searchDebounceMs, searchSites });

  const options = useMemo<ISitePickerOption[]>(
    () =>
      sites.map((site) => ({
        value: site.id,
        id: site.id,
        text: site.displayName,
        displayName: site.displayName,
        webUrl: site.webUrl,
        description: site.description,
        secondaryText: site.description ?? site.webUrl,
        media: <GlobeRegular className={styles.siteIcon} aria-hidden />,
      })),
    [sites, styles.siteIcon],
  );

  const handleSelectionChange = useCallback(
    (next: IItemPickerOption[]) => {
      if (!onSelectionChange) return;
      // ItemPicker echoes back the option objects it was given, so resolve each
      // value against the known sites instead of casting. Previously selected
      // sites are included so a selection survives a search that hides them.
      const byValue = new Map<string, ISitePickerOption>();
      for (const option of selectedOptions) byValue.set(option.value, option);
      for (const option of options) byValue.set(option.value, option);

      const resolved = next
        .map((option) => byValue.get(option.value))
        .filter((option): option is ISitePickerOption => option !== undefined);
      onSelectionChange(resolved);
    },
    [onSelectionChange, options, selectedOptions],
  );

  return (
    <div className={`${styles.container} ${className ?? ""}`}>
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
        placeholder={placeholder ?? strings.placeholder}
        noResultsMessage={noResultsMessage ?? strings.noResultsFound}
        loadingMessage={loadingMessage ?? strings.searching}
        loadingMoreMessage={loadingMoreMessage ?? strings.loadingMore}
        errorMessage={error ? (errorMessage ?? error) : undefined}
        onRetry={error ? retry : undefined}
        retryMessage={retryMessage ?? strings.retry}
        // The data hook owns debouncing, so ItemPicker must not debounce again.
        searchDebounceMs={0}
        maxSelectedOptions={maxSelectedOptions}
        width={width}
        disabled={disabled}
      />
    </div>
  );
};
