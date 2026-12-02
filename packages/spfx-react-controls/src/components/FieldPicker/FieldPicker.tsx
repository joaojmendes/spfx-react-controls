/** @jsxImportSource @emotion/react */
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { useItemPickerStrings } from "../../hooks/useLocalizationStrings";
import type {
  IFieldPickerField,
  IFieldPickerPageItem,
} from "./IFieldPickerPage";
import type { IFieldPickerOption } from "./IFieldPickerOption";
import type { IFieldPickerProps } from "./IFieldPickerProps";
import { getFieldIcon } from "./FieldPicker.icons";
import { useFieldPickerData } from "./useFieldPickerData";
import { useFieldPickerStyles } from "./useFieldPickerStyles";

/**
 * SharePoint field picker.
 *
 * Composes the existing {@link ItemPicker} and feeds it from the SharePoint
 * fields REST API (`GET /_api/web/lists(guid'{listId}')/fields`, or
 * `GET /_api/web/fields` for site columns):
 *
 * - Opening the picker loads the first page of fields without requiring search
 *   text (default discovery).
 * - Typing performs a debounced, server-side search that resets pagination.
 * - Scrolling near the bottom appends the next server-side page.
 * - Clearing the search restores the default discovery view.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react` `FieldPicker`.
 * Requires an SPFx context, either through the `context` prop or through
 * `SPFxControlsProvider`.
 */
export const FieldPicker: React.FunctionComponent<IFieldPickerProps> = ({
  context,
  listId,
  className,
  disabled = false,
  includeHidden,
  includeReadOnly,
  group,
  filter,
  orderBy,
  selectedFields,
  multiSelect = false,
  label,
  placeholder,
  placeHolder,
  onSelectionChanged,
  filterItems,
  webAbsoluteUrl,
  showBlankOption = false,
  excludeFields,
  refreshToggle,
  pageSize,
  searchDebounceMs,
  width,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  retryMessage,
  loadFields,
  selectedOptions: selectedOptionsProp,
  onSelectionChange,
  maxSelectedOptions,
}) => {
  const strings = useItemPickerStrings();
  const styles = useFieldPickerStyles();

  const {
    fields,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    ensureLoaded,
    setSearchText,
    loadMore,
    retry,
  } = useFieldPickerData({
    context,
    webAbsoluteUrl,
    listId,
    filter,
    includeHidden,
    includeReadOnly,
    group,
    orderBy,
    excludeFields,
    refreshToggle,
    pageSize,
    searchDebounceMs,
    loadFields,
  });

  /** Applies the host's custom filtering on top of the built-in filtering. */
  const visibleFields = useMemo<IFieldPickerPageItem[]>(() => {
    if (!filterItems) return fields;
    const filtered = filterItems(fields.map(toPnPField));
    const allowed = new Set(filtered.map((field) => field.InternalName));
    return fields.filter((field) => allowed.has(field.internalName));
  }, [fields, filterItems]);

  const options = useMemo<IFieldPickerOption[]>(
    () =>
      visibleFields.map((field) => ({
        value: field.internalName,
        id: field.id,
        internalName: field.internalName,
        text: field.title,
        title: field.title,
        typeAsString: field.typeAsString,
        hidden: field.hidden,
        readOnly: field.readOnly,
        group: field.group,
        required: field.required,
        secondaryText: buildSecondaryText(field),
        media: getFieldIcon(field.typeAsString, styles.fieldIcon),
      })),
    [visibleFields, styles.fieldIcon],
  );

  /**
   * Every field ever seen, keyed by internal name. Keeps selected tags
   * resolvable after a search hides the field that produced them.
   */
  const [knownFields, setKnownFields] = useState<
    ReadonlyMap<string, IFieldPickerOption>
  >(() => new Map<string, IFieldPickerOption>());

  useEffect(() => {
    setKnownFields((previous) => {
      let next: Map<string, IFieldPickerOption> | undefined;
      for (const option of options) {
        if (previous.has(option.value)) continue;
        next ??= new Map(previous);
        next.set(option.value, option);
      }
      return next ?? previous;
    });
  }, [options]);

  const selectedNames = useMemo(
    () => normaliseSelectedFields(selectedFields),
    [selectedFields],
  );

  const selectedOptions = useMemo<IFieldPickerOption[]>(() => {
    if (selectedOptionsProp) return selectedOptionsProp;
    return selectedNames.map(
      (name) => knownFields.get(name) ?? buildPlaceholderOption(name),
    );
  }, [knownFields, selectedNames, selectedOptionsProp]);

  const handleSelectionChange = useCallback(
    (next: IItemPickerOption[]) => {
      // ItemPicker echoes back the option objects it was given, so resolve each
      // value against the known fields instead of casting.
      const byValue = new Map<string, IFieldPickerOption>();
      for (const option of selectedOptions) byValue.set(option.value, option);
      for (const option of options) byValue.set(option.value, option);

      const resolved = next
        .map((option) => byValue.get(option.value))
        .filter((option): option is IFieldPickerOption => option !== undefined);

      onSelectionChange?.(resolved);

      const payload = resolved.map(toPnPField);
      onSelectionChanged?.(
        multiSelect ? payload : (payload[0] ?? emptyField()),
      );
    },
    [
      multiSelect,
      onSelectionChange,
      onSelectionChanged,
      options,
      selectedOptions,
    ],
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
      {showBlankOption && !multiSelect && (
        <button
          type="button"
          className={styles.clearButton}
          disabled={disabled || selectedOptions.length === 0}
          onClick={() => handleSelectionChange([])}
        >
          {strings.clearSelection}
        </button>
      )}
    </div>
  );
};

/** Normalises the `selectedFields` prop into a de-duplicated internal-name array. */
function normaliseSelectedFields(
  selectedFields: string | string[] | undefined,
): string[] {
  if (selectedFields === undefined) return [];
  const values = Array.isArray(selectedFields)
    ? selectedFields
    : [selectedFields];
  const seen = new Set<string>();
  const names: string[] = [];
  for (const value of values) {
    if (typeof value !== "string" || value.length === 0 || seen.has(value))
      continue;
    seen.add(value);
    names.push(value);
  }
  return names;
}

/**
 * Builds a stand-in option for a selected internal name that has not been
 * loaded yet, so the tag stays visible until the field appears in a page.
 */
function buildPlaceholderOption(internalName: string): IFieldPickerOption {
  return {
    value: internalName,
    id: internalName,
    internalName,
    text: internalName,
    title: internalName,
    typeAsString: "Text",
    hidden: false,
    readOnly: false,
  };
}

/** Projects a picker option onto the PnP `ISPField` shape. */
function toPnPField(field: IFieldPickerPageItem): IFieldPickerField {
  return {
    Id: field.id,
    Title: field.title,
    InternalName: field.internalName,
    Hidden: field.hidden,
    ReadOnlyField: field.readOnly,
    Group: field.group,
    TypeAsString: field.typeAsString,
    Required: field.required,
  };
}

/** Payload used when a single-selection picker is cleared. */
function emptyField(): IFieldPickerField {
  return { Id: "", InternalName: "", Title: "" };
}

/** Builds the secondary line shown under the field title. */
function buildSecondaryText(field: IFieldPickerPageItem): string | undefined {
  const parts = [field.typeAsString];
  if (field.group) parts.push(field.group);
  return parts.join(" · ");
}
