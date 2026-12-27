import * as React from "react";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { THEME_MANAGER_PRESETS } from "../ThemeFoundation/themeRamp";
import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";
import { useThemeManagerStrings } from "../../hooks/useLocalizationStrings";
import type { IThemePickerProps } from "./IThemePickerProps";
import { useThemePickerStyles } from "./useThemePickerStyles";
import {
  findTheme,
  selectionToPickerValue,
  THEME_PICKER_DEFAULT_VALUE,
  THEME_PICKER_HOST_VALUE,
  themeSelectionValue,
  themeSwatchColors,
} from "./themePickerOptions";

interface IGroupNode {
  kind: "group";
  value: string;
  text: string;
}

interface IThemeOption {
  kind: "theme";
  value: string;
  text: string;
  definition?: IThemeDefinition;
  /** Search corpus: display name plus the theme identifier. */
  searchKeys: string;
}

type IThemePickerNode = IGroupNode | IThemeOption;

const isGroup = (node: IThemePickerNode): node is IGroupNode => node.kind === "group";

const GROUP_VALUES = {
  host: "group:host",
  default: "group:default",
  predefined: "group:predefined",
  provided: "group:provided",
  custom: "group:custom",
} as const;

/**
 * ThemePicker: independent, single-select theme picker built on the
 * generic ItemPicker (tree mode). Groups the sources — Follow host, Fluent
 * default, predefined catalog, consumer-provided themes and custom themes
 * — each option pairing swatch chips (custom media) with the theme name,
 * searchable by name and identifier. Fully controlled through the typed
 * `IThemeSelection` contract: the picker never persists, never needs a
 * SharePoint context and never applies a theme as a side effect.
 */
export const ThemePicker: React.FunctionComponent<IThemePickerProps> = ({
  value,
  onChange,
  providedThemes,
  customThemes,
  includeHostSource = true,
  includeDefaultSource = true,
  allowClear = false,
  disabled = false,
  width,
  className,
  ariaLabel,
  placeholder,
  noResultsMessage,
}) => {
  const styles = useThemePickerStyles();
  const strings = useThemeManagerStrings();
  const [searchTerm, setSearchTerm] = React.useState("");

  const presets = providedThemes ?? THEME_MANAGER_PRESETS;
  const customs = customThemes ?? [];

  /** Builds the theme option row/tag media for a definition. */
  const themeOption = React.useCallback(
    (
      source: "preset" | "provided" | "custom",
      definition: IThemeDefinition,
    ): IThemeOption => ({
      kind: "theme",
      value: themeSelectionValue(source, definition.id),
      text: definition.name,
      definition,
      searchKeys: `${definition.name.toLowerCase()} ${definition.id.toLowerCase()}`,
    }),
    [],
  );

  /** Full node list (groups + options), rebuilt when inputs change. */
  const nodes = React.useMemo<readonly IThemePickerNode[]>(() => {
    const list: IThemePickerNode[] = [];
    const themeNodes: IThemeOption[] = [];

    if (includeHostSource || includeDefaultSource) {
      if (includeHostSource) {
        themeNodes.push({
          kind: "theme",
          value: THEME_PICKER_HOST_VALUE,
          text: strings.followHost,
          searchKeys: `${strings.followHost.toLowerCase()} host`,
        });
      }
      if (includeDefaultSource) {
        themeNodes.push({
          kind: "theme",
          value: THEME_PICKER_DEFAULT_VALUE,
          text: strings.fluentDefault,
          searchKeys: `${strings.fluentDefault.toLowerCase()} default fluent`,
        });
      }
      list.push({ kind: "group", value: GROUP_VALUES.host, text: strings.themePickerGroupLabel });
      list.push(...themeNodes);
    }

    if (presets.length > 0) {
      list.push({
        kind: "group",
        value: providedThemes !== undefined ? GROUP_VALUES.provided : GROUP_VALUES.predefined,
        text:
          providedThemes !== undefined ? strings.groupProvided : strings.groupPredefined,
      });
      list.push(...presets.map((definition) => themeOption("preset", definition)));
    }

    if (customs.length > 0) {
      list.push({ kind: "group", value: GROUP_VALUES.custom, text: strings.groupCustom });
      list.push(...customs.map((definition) => themeOption("custom", definition)));
    }

    return list;
  }, [
    includeHostSource,
    includeDefaultSource,
    presets,
    providedThemes,
    customs,
    strings.followHost,
    strings.fluentDefault,
    strings.themePickerGroupLabel,
    strings.groupProvided,
    strings.groupPredefined,
    strings.groupCustom,
    themeOption,
  ]);

  /** Filters by name and identifier; drops groups without visible children. */
  const visibleNodes = React.useMemo<readonly IThemePickerNode[]>(() => {
    const term = searchTerm.trim().toLowerCase();
    if (term.length === 0) return nodes;

    const result: IThemePickerNode[] = [];
    let lastGroup: IGroupNode | undefined;
    let pushedGroup: IGroupNode | undefined;
    for (const node of nodes) {
      if (isGroup(node)) {
        lastGroup = node;
        continue;
      }
      if (!node.searchKeys.includes(term)) continue;
      if (lastGroup !== undefined && lastGroup !== pushedGroup) {
        result.push(lastGroup);
        pushedGroup = lastGroup;
      }
      result.push(node);
    }
    return result;
  }, [nodes, searchTerm]);

  /** Converts the visible nodes into ItemPicker tree options. */
  const options = React.useMemo<IItemPickerOption[]>(
    () =>
      visibleNodes.map((node) => {
        if (isGroup(node)) {
          // Groups are presentation-only branches; ItemPicker collapses
          // childless nodes, so the picker renders them as rows.
          return { value: node.value, text: node.text };
        }
        const swatchColors = node.definition
          ? themeSwatchColors(node.definition)
          : undefined;
        const swatches = swatchColors === undefined ? undefined : (
          <span className={styles.swatches} aria-hidden="true">
            {swatchColors.map((color, index) => (
              <span
                key={index}
                className={styles.swatch}
                style={{ background: color }}
              />
            ))}
          </span>
        );
        return {
          value: node.value,
          text: node.text,
          // Only the swatches are custom media: ItemPicker renders the
          // option text itself (with selection check and keyboard nav).
          ...(swatches !== undefined ? { media: swatches } : {}),
        };
      }),
    [visibleNodes, styles],
  );

  /** Selected tag for the controlled value (custom themes stay visible). */
  const selectedOptions = React.useMemo<IItemPickerOption[]>(() => {
    if (value === undefined) return [];
    const optionValue = selectionToPickerValue(value);
    const node = nodes.find(
      (candidate) => !isGroup(candidate) && candidate.value === optionValue,
    ) as IThemeOption | undefined;
    const definition =
      node?.definition ??
      (value.source === "preset"
        ? findTheme([presets], value.themeId)
        : value.source === "custom"
          ? findTheme([customs], value.themeId)
          : undefined);
    const text =
      node?.text ??
      definition?.name ??
      (value.source === "host"
        ? strings.followHost
        : value.source === "default"
          ? strings.fluentDefault
          : value.themeId);
    const tagChips =
      definition !== undefined ? (
        <span className={styles.tagChips} aria-hidden="true">
          {themeSwatchColors(definition)
            .slice(0, 2)
            .map((color, index) => (
              <span
                key={index}
                className={styles.tagChip}
                style={{ background: color }}
              />
            ))}
        </span>
      ) : undefined;
    return [
      {
        value: optionValue,
        text,
        ...(tagChips !== undefined ? { tagMedia: tagChips } : {}),
      },
    ];
  }, [value, nodes, presets, customs, styles, strings.followHost, strings.fluentDefault]);

  const handleSelectionChange = React.useCallback(
    (selected: IItemPickerOption[]): void => {
      // Single select: the latest change carries the new pick, or an empty
      // list when the tag remove button clears it. Group rows are never
      // selectable, so the last entry is always a theme option.
      const latest = selected[selected.length - 1];
      if (latest === undefined) {
        if (allowClear) onChange?.(undefined);
        return;
      }
      // Group sentinel: keep the current selection untouched.
      if (latest.value.startsWith("group:")) return;
      const host = latest.value === THEME_PICKER_HOST_VALUE;
      const isDefault = latest.value === THEME_PICKER_DEFAULT_VALUE;
      const appearance =
        value !== undefined && value.source !== "host" ? value.appearance : "light";
      if (host) {
        onChange?.({ source: "host" });
        return;
      }
      if (isDefault) {
        onChange?.({ source: "default", appearance });
        return;
      }
      const separator = latest.value.indexOf(":");
      const source = latest.value.slice(0, separator);
      const themeId = latest.value.slice(separator + 1);
      if (source === "custom") {
        onChange?.({ source: "custom", themeId, appearance });
        return;
      }
      onChange?.({ source: "preset", themeId, appearance });
    },
    [allowClear, onChange, value],
  );

  return (
    <ItemPicker
      options={options}
      selectedOptions={selectedOptions}
      onSelectionChange={handleSelectionChange}
      onSearchChange={setSearchTerm}
      placeholder={placeholder ?? strings.themePickerPlaceholder}
      ariaLabel={ariaLabel ?? strings.themePickerAriaLabel}
      disabled={disabled}
      maxSelectedOptions={1}
      tree
      selectBranchNodes={false}
      // Source groups start expanded: the catalog is browsable without
      // extra clicks and search results stay visible inside their group.
      defaultExpandedValues={Object.values(GROUP_VALUES)}
      width={width}
      className={className}
      noResultsMessage={noResultsMessage ?? strings.themePickerNoResults}
      tagMaxWidth={200}
    />
  );
};