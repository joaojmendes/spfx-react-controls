import * as React from "react";
import { PeopleTeamRegular } from "@fluentui/react-icons";
import { useItemPickerStrings } from "../../hooks/useLocalizationStrings";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type { ITeamPickerOption } from "./ITeamPickerOption";
import type { ITeamPickerProps } from "./ITeamPickerProps";
import { useTeamPickerData } from "./useTeamPickerData";
import { useTeamPickerStyles } from "./useTeamPickerStyles";

export const TeamPicker: React.FC<ITeamPickerProps> = ({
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
  includeArchived = false,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  retryMessage,
  tagMaxWidth,
  loadTeams,
}) => {
  const strings = useItemPickerStrings();
  const styles = useTeamPickerStyles();
  const {
    teams,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    ensureLoaded,
    setSearchText,
    loadMore,
    retry,
  } = useTeamPickerData({
    context,
    pageSize,
    searchDebounceMs,
    includeArchived,
    loadTeams,
  });

  const options = React.useMemo<ITeamPickerOption[]>(
    () =>
      teams.map((team) => ({
        ...team,
        value: team.id,
        text: team.displayName,
        secondaryText: team.description ?? team.visibility,
        media: (
          <PeopleTeamRegular className={styles.teamIcon} aria-hidden />
        ),
      })),
    [styles.teamIcon, teams],
  );

  const handleSelectionChange = React.useCallback(
    (next: IItemPickerOption[]): void => {
      if (!onSelectionChange) return;

      const byValue = new Map<string, ITeamPickerOption>();
      for (const option of selectedOptions) byValue.set(option.value, option);
      for (const option of options) byValue.set(option.value, option);

      const resolved = next
        .map((option) => byValue.get(option.value))
        .filter((option): option is ITeamPickerOption => option !== undefined);
      onSelectionChange(resolved);
    },
    [onSelectionChange, options, selectedOptions],
  );

  const effectiveMaxSelected = multiSelect
    ? maxSelectedOptions
    : 1;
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

TeamPicker.displayName = "TeamPicker";

