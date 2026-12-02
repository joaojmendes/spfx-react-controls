import * as React from "react";
import { ChannelRegular } from "@fluentui/react-icons";
import { useItemPickerStrings } from "../../hooks/useLocalizationStrings";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type { ITeamChannelPickerOption } from "./ITeamChannelPickerOption";
import type { ITeamChannelPickerPageItem } from "./ITeamChannelPickerPage";
import type { ITeamChannelPickerProps } from "./ITeamChannelPickerProps";
import { useTeamChannelPickerData } from "./useTeamChannelPickerData";
import { useTeamChannelPickerStyles } from "./useTeamChannelPickerStyles";

function getSecondaryText(
  option: ITeamChannelPickerPageItem,
): string | undefined {
  const membershipLabel = option.membershipType
    ? `${option.membershipType.charAt(0).toUpperCase()}${option.membershipType.slice(1)} channel`
    : undefined;

  if (option.description && membershipLabel) {
    return `${option.description} | ${membershipLabel}`;
  }

  return option.description ?? membershipLabel;
}

export const TeamChannelPicker: React.FC<ITeamChannelPickerProps> = ({
  context,
  teamId,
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
  loadChannels,
}) => {
  const strings = useItemPickerStrings();
  const styles = useTeamChannelPickerStyles();
  const normalisedTeamId = teamId.trim();
  const {
    channels,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    ensureLoaded,
    setSearchText,
    loadMore,
    retry,
  } = useTeamChannelPickerData({
    context,
    teamId: normalisedTeamId,
    pageSize,
    searchDebounceMs,
    includeArchived,
    loadChannels,
  });

  const currentSelection = React.useMemo(
    () =>
      selectedOptions.filter(
        (option) => !option.teamId || option.teamId === normalisedTeamId,
      ),
    [normalisedTeamId, selectedOptions],
  );

  const options = React.useMemo<ITeamChannelPickerOption[]>(
    () =>
      channels.map((channel) => ({
        ...channel,
        value: channel.id,
        text: channel.displayName,
        secondaryText: getSecondaryText(channel),
        media: <ChannelRegular className={styles.channelIcon} aria-hidden />,
      })),
    [channels, styles.channelIcon],
  );

  const handleSelectionChange = React.useCallback(
    (next: IItemPickerOption[]): void => {
      if (!onSelectionChange) return;

      const byValue = new Map<string, ITeamChannelPickerOption>();
      for (const option of currentSelection) byValue.set(option.value, option);
      for (const option of options) byValue.set(option.value, option);

      const resolved = next
        .map((option) => byValue.get(option.value))
        .filter(
          (option): option is ITeamChannelPickerOption =>
            option !== undefined,
        );
      onSelectionChange(resolved);
    },
    [currentSelection, onSelectionChange, options],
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
        key={normalisedTeamId}
        options={options}
        selectedOptions={currentSelection}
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
        disabled={disabled || normalisedTeamId.length === 0}
        tagMaxWidth={tagMaxWidth}
      />
    </Stack>
  );
};

TeamChannelPicker.displayName = "TeamChannelPicker";

