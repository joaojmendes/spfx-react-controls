import * as React from "react";
import { Avatar } from "@fluentui/react-components";
import { usePeoplePickerStrings } from "../../hooks/useLocalizationStrings";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type { IPeoplePickerOption } from "./IPeoplePickerOption";
import type { IPeoplePickerProps } from "./IPeoplePickerProps";
import { usePeoplePickerData } from "./usePeoplePickerData";
import { usePeoplePickerStyles } from "./usePeoplePickerStyles";

/**
 * People picker.
 *
 * Composes the existing {@link ItemPicker} and feeds it from the Microsoft
 * Graph Search API (`POST /v1.0/search/query`, `entityTypes: ["person"]`):
 *
 * - Opening the picker loads the first page of people without requiring search
 *   text (default discovery).
 * - Typing performs a debounced, server-side search that resets pagination.
 * - Scrolling near the bottom appends the next server-side page.
 * - Clearing the search restores the default discovery view.
 *
 * Requires the delegated `People.Read.All` permission and an SPFx context
 * provided by `SPFxControlsProvider`.
 */
export const PeoplePicker: React.FunctionComponent<IPeoplePickerProps> = ({
  context,
  selectedOptions = [],
  onSelectionChange,
  multiSelect = false,
  maxSelectedOptions,
  width,
  className,
  label,
  placeholder,
  required = false,
  disabled = false,
  pageSize,
  searchDebounceMs,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  retryMessage,
  tagMaxWidth,
  searchPeople,
}) => {
  const strings = usePeoplePickerStrings();
  const styles = usePeoplePickerStyles();
  const {
    people,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    ensureLoaded,
    setSearchText,
    loadMore,
    retry,
  } = usePeoplePickerData({
    context,
    pageSize,
    searchDebounceMs,
    searchPeople,
  });

  const options = React.useMemo<IPeoplePickerOption[]>(
    () =>
      people.map((person) => ({
        ...person,
        value: person.id,
        text: person.displayName,
        secondaryText: person.jobTitle ?? person.mail,
        media: (
          <Avatar
            name={person.displayName}
            image={
              person.imageUrl
                ? { src: person.imageUrl, alt: person.displayName }
                : undefined
            }
            size={28}
            className={styles.personAvatar}
          />
        ),
        tagMedia: (
          <Avatar
            name={person.displayName}
            image={
              person.imageUrl
                ? { src: person.imageUrl, alt: person.displayName }
                : undefined
            }
            size={20}
            className={styles.personAvatar}
          />
        ),
      })),
    [people, styles.personAvatar],
  );

  const handleSelectionChange = React.useCallback(
    (next: IItemPickerOption[]): void => {
      if (!onSelectionChange) return;

      const byValue = new Map<string, IPeoplePickerOption>();
      for (const option of selectedOptions) byValue.set(option.value, option);
      for (const option of options) byValue.set(option.value, option);

      const resolved = next
        .map((option) => byValue.get(option.value))
        .filter(
          (option): option is IPeoplePickerOption => option !== undefined,
        );
      onSelectionChange(resolved);
    },
    [onSelectionChange, options, selectedOptions],
  );

  const effectiveMaxSelected = multiSelect ? maxSelectedOptions : 1;
  const rootClassName = [styles.root, className].filter(Boolean).join(" ");

  return (
    <Stack
      direction="vertical"
      gap="xs"
      width={width}
      className={rootClassName}
    >
      {label ? (
        <TypographyControl
          className={styles.label}
          fontSize="s"
          fontWeight="semibold"
        >
          {required ? `${label} *` : label}
        </TypographyControl>
      ) : null}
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
        searchDebounceMs={0}
        maxSelectedOptions={effectiveMaxSelected}
        width={width}
        disabled={disabled}
        tagMaxWidth={tagMaxWidth}
      />
    </Stack>
  );
};

PeoplePicker.displayName = "PeoplePicker";
