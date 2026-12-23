import type { IThemeDefinition } from "./IThemeDefinition";

/**
 * Props for the PalettePicker control: a single-select ItemPicker over the
 * curated theme preset catalog. Every dropdown row pairs swatch chips with
 * the palette name and primary hex, and the selected palette is shown as a
 * color-chip tag.
 */
export interface IPalettePickerProps {
  /** Id of the currently selected preset (controlled). Omit for none. */
  value?: string;

  /** Fired when the selection changes; `undefined` when cleared. */
  onChange?: (paletteId: string | undefined) => void;

  /**
   * Catalog to pick from. Defaults to the frozen THEME_MANAGER_PRESETS.
   * Hosts can pass a subset or custom definitions.
   */
  presets?: readonly IThemeDefinition[];

  /** Placeholder text for the picker input. */
  placeholder?: string;

  /** Accessible name of the search input. */
  ariaLabel?: string;

  /** Disable the entire picker. */
  disabled?: boolean;

  /** CSS width (string or number) for the picker root. */
  width?: string | number;

  /** Additional CSS class applied to the picker root. */
  className?: string;

  /**
   * Message shown when the search matches no preset.
   * Default: `"No palettes found"`
   */
  noResultsMessage?: string;
}