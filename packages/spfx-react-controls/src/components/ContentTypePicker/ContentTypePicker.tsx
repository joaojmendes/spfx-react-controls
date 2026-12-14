import * as React from "react";
import { useMemo, useState } from "react";
import { Button } from "@fluentui/react-components";
import { DocumentRegular } from "@fluentui/react-icons";
import {
  useItemPickerStrings,
  useContentTypePickerStrings,
} from "../../hooks/useLocalizationStrings";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { StackV2 } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type {
  IContentTypePickerContentType,
  IContentTypePickerOption,
  IContentTypePickerProps,
} from "./IContentTypePickerProps";
import { useContentTypePickerData } from "./useContentTypePickerData";

const PAGE_SIZE = 25;

function toOption(
  contentType: IContentTypePickerContentType,
): IContentTypePickerOption {
  const id = contentType.StringId || contentType.Id.StringValue;
  return {
    value: id.toLowerCase(),
    text: contentType.Name || id,
    secondaryText: contentType.Group || contentType.Description,
    media: <DocumentRegular aria-hidden />,
    contentType,
  };
}

/** Search and select site or list content types with the shared Fluent UI ItemPicker. */
export function ContentTypePicker(
  props: IContentTypePickerProps,
): React.ReactElement {
  const {
    className,
    width,
    disabled,
    label,
    placeholder,
    multiSelect = false,
    maxSelectedOptions,
    showBlankOption,
    selectedContentTypes,
    selectedOptions,
    onSelectionChanged,
    onSelectionChange,
    filterItems,
    searchDebounceMs,
    noResultsMessage,
    loadingMessage,
    errorMessage,
    retryMessage,
  } = props;
  const strings = useItemPickerStrings();
  const ctpStrings = useContentTypePickerStrings();
  const [discovered, setDiscovered] = useState(false);
  const [internalSelection, setInternalSelection] = useState<string[]>([]);
  const [search, setSearch] = useState({ term: "", limit: PAGE_SIZE });

  const controlledIds =
    typeof selectedContentTypes === "string"
      ? [selectedContentTypes]
      : selectedContentTypes;
  const ids = (controlledIds ?? internalSelection).filter(Boolean);
  const shouldResolveIds = !selectedOptions && ids.length > 0;
  const { contentTypes, isLoading, hasError, retry } = useContentTypePickerData(
    props,
    discovered || shouldResolveIds,
  );
  const catalog = useMemo(() => {
    const options = contentTypes.map(toOption);
    return new Map(options.map((option) => [option.value, option]));
  }, [contentTypes]);

  const filteredOptions = useMemo(() => {
    const options = Array.from(catalog.values());
    if (!filterItems) return options;
    return filterItems(options.map((option) => option.contentType)).map(
      toOption,
    );
  }, [catalog, filterItems]);

  const selection =
    selectedOptions ??
    Array.from(
      new Map(
        ids.map((id) => [
          id.toLowerCase(),
          catalog.get(id.toLowerCase()) ??
            toOption({ Id: { StringValue: id }, StringId: id }),
        ]),
      ).values(),
    );
  const visibleSelection = multiSelect ? selection : selection.slice(0, 1);
  const selectedValues = new Set(
    visibleSelection.map((option) => option.value.toLowerCase()),
  );
  const matches = filteredOptions.filter(
    (option) =>
      !selectedValues.has(option.value) &&
      (!search.term ||
        [
          option.text,
          option.value,
          option.contentType.Group,
          option.contentType.Description,
        ].some((value) => value?.toLowerCase().includes(search.term))),
  );
  const options = matches.slice(0, search.limit);

  const handleSelectionChange = (next: IItemPickerOption[]): void => {
    const byValue = new Map(
      [...visibleSelection, ...options].map((option) => [option.value, option]),
    );
    const resolved = next
      .map((option) => byValue.get(option.value))
      .filter(
        (option): option is IContentTypePickerOption => option !== undefined,
      );
    if (selectedContentTypes === undefined && selectedOptions === undefined) {
      setInternalSelection(
        resolved.map(
          (option) =>
            option.contentType.StringId || option.contentType.Id.StringValue,
        ),
      );
    }
    onSelectionChange?.(resolved);
    const contentTypeSelection = resolved.map((option) => option.contentType);
    onSelectionChanged?.(
      multiSelect ? contentTypeSelection : contentTypeSelection[0],
    );
  };

  return (
    <StackV2 className={className} gap="xs" width={width}>
      {label && (
        <TypographyControl fontWeight="semibold">{label}</TypographyControl>
      )}
      <ItemPicker
        ariaLabel={label}
        options={options}
        selectedOptions={visibleSelection}
        onSelectionChange={handleSelectionChange}
        onSearchChange={(text) =>
          setSearch({ term: text.trim().toLowerCase(), limit: PAGE_SIZE })
        }
        onOpenChange={(open) => {
          if (open) setDiscovered(true);
        }}
        onLoadMore={() =>
          setSearch((previous) => ({
            ...previous,
            limit: previous.limit + PAGE_SIZE,
          }))
        }
        pagingInfo={{
          hasMore: matches.length > search.limit,
          isLoading,
          isLoadingMore: false,
        }}
        maxSelectedOptions={multiSelect ? maxSelectedOptions : 1}
        disabled={disabled}
        placeholder={placeholder ?? ctpStrings.placeholder}
        searchDebounceMs={searchDebounceMs}
        noResultsMessage={noResultsMessage ?? ctpStrings.noResultsFound}
        loadingMessage={loadingMessage ?? ctpStrings.searching}
        loadingMoreMessage={ctpStrings.loadingMore}
        errorMessage={hasError ? (errorMessage ?? ctpStrings.error) : undefined}
        onRetry={hasError ? retry : undefined}
        retryMessage={retryMessage ?? ctpStrings.retry}
      />
      {showBlankOption && !multiSelect && (
        <StackV2 direction="horizontal">
          <Button
            appearance="subtle"
            size="small"
            disabled={disabled || visibleSelection.length === 0}
            onClick={() => handleSelectionChange([])}
          >
            <TypographyControl>{strings.clearSelection}</TypographyControl>
          </Button>
        </StackV2>
      )}
    </StackV2>
  );
}
