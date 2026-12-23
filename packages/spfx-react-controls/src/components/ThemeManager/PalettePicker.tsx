import * as React from "react";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import { THEME_MANAGER_PRESETS } from "./themeRamp";
import type { IThemeDefinition } from "./IThemeDefinition";
import type { IPalettePickerProps } from "./IPalettePickerProps";
import { usePalettePickerStyles } from "./usePalettePickerStyles";

/**
 * PalettePicker (doc §14.5): single-select picker over theme presets, built
 * on the generic ItemPicker. Dropdown rows pair swatch chips (custom media)
 * with the preset name and primary hex rendered by ItemPicker itself, and
 * the selected palette is displayed as a tag with color chips via `tagMedia`.
 */
export const PalettePicker: React.FunctionComponent<IPalettePickerProps> = ({
  value,
  onChange,
  presets = THEME_MANAGER_PRESETS,
  placeholder = "Search palettes…",
  ariaLabel = "Theme palette",
  disabled = false,
  width,
  className,
  noResultsMessage = "No palettes found",
}) => {
  const styles = usePalettePickerStyles();
  const [searchTerm, setSearchTerm] = React.useState("");

  const selectedPreset = React.useMemo(
    () => presets.find((preset) => preset.id === value),
    [presets, value],
  );

  /** Swatch colors for a preset card: brand anchor + canvas seeds. */
  const swatchColors = React.useCallback((preset: IThemeDefinition): string[] => {
    const colors = [preset.brandRamp[80]];
    if (preset.surfaces) {
      colors.push(preset.surfaces.lightCanvas, preset.surfaces.darkCanvas);
    }
    return colors;
  }, []);

  const options = React.useMemo<IItemPickerOption[]>(() => {
    const term = searchTerm.trim().toLowerCase();
    return presets
      .filter(
        (preset) =>
          term.length === 0 ||
          preset.name.toLowerCase().includes(term) ||
          preset.id.toLowerCase().includes(term),
      )
      .map((preset) => ({
        value: preset.id,
        text: preset.name,
        secondaryText: preset.brandRamp[80],
        // Only the swatches are custom: ItemPicker already renders the
        // option text (name) and secondaryText (primary hex, with tooltip).
        media: (
          <span className={styles.swatches} aria-hidden="true">
            {swatchColors(preset).map((color, index) => (
              <span
                key={index}
                className={styles.swatch}
                style={{ background: color }}
              />
            ))}
          </span>
        ),
        tagMedia: (
          <span className={styles.tagChips} aria-hidden="true">
            {swatchColors(preset).slice(0, 2).map((color, index) => (
              <span
                key={index}
                className={styles.tagChip}
                style={{ background: color }}
              />
            ))}
          </span>
        ),
      }));
  }, [presets, searchTerm, styles, swatchColors]);

  const selectedOptions = React.useMemo<IItemPickerOption[]>(() => {
    if (!selectedPreset) return [];
    return [
      {
        value: selectedPreset.id,
        text: selectedPreset.name,
        tagMedia: (
          <span className={styles.tagChips} aria-hidden="true">
            {swatchColors(selectedPreset)
              .slice(0, 2)
              .map((color, index) => (
                <span
                  key={index}
                  className={styles.tagChip}
                  style={{ background: color }}
                />
              ))}
          </span>
        ),
      },
    ];
  }, [selectedPreset, styles, swatchColors]);

  return (
    <ItemPicker
      options={options}
      selectedOptions={selectedOptions}
      onSelectionChange={(selected) => {
        // Single select: ItemPicker removes the selected option from the
        // available list, so the latest change carries the new pick (or
        // an empty list when the tag remove button clears it).
        onChange?.(selected.length > 0 ? selected[selected.length - 1].value : undefined);
      }}
      onSearchChange={setSearchTerm}
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      disabled={disabled}
      maxSelectedOptions={1}
      width={width}
      className={className}
      noResultsMessage={noResultsMessage}
      tagMaxWidth={200}
    />
  );
};