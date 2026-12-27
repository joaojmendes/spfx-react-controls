import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";
import type { IThemeSelection } from "../ThemeFoundation/IThemeSelection";

/**
 * Props of the ThemePicker control: an independent, single-select picker
 * over theme sources (host, Fluent default, predefined catalog,
 * consumer-provided themes and editor-created custom themes), built on the
 * generic ItemPicker in tree mode. Fully controlled; the control owns no
 * persistence and never applies a theme as a side effect of selection.
 */
export interface IThemePickerProps {
  /**
   * Currently selected theme (controlled). Omit (or pass `undefined`) for
   * no selection — the picker then renders its placeholder.
   */
  value?: IThemeSelection;

  /**
   * Fired when the selection changes. Receives the new typed selection;
   * receives `undefined` only when the public contract allows clearing
   * (see `allowClear`).
   */
  onChange?: (selection: IThemeSelection | undefined) => void;

  /**
   * Additional themes offered by the consuming application (its own
   * curated catalog). Rendered in a "Provided themes" group. Defaults to
   * the frozen predefined catalog from the shared theme foundation.
   */
  providedThemes?: readonly IThemeDefinition[];

  /**
   * Editor-created custom themes (e.g. `IThemeConfiguration.customThemes`).
   * Rendered in a "Custom themes" group and always listed — including in
   * read-only mode — so the active custom theme stays identifiable.
   */
  customThemes?: readonly IThemeDefinition[];

  /**
   * Whether the "Follow host" source option is offered. When the host has
   * no theme to follow, pass `false` to hide the option. Default: `true`.
   */
  includeHostSource?: boolean;

  /**
   * Whether the "Fluent default" source option is offered. Default: `true`.
   */
  includeDefaultSource?: boolean;

  /**
   * Whether removing the selected tag clears the selection (firing
   * `onChange(undefined)`). Default: `false` — the selection is always
   * kept once made; replacement happens by picking another theme.
   */
  allowClear?: boolean;

  /** Disable the entire picker (read-only presentation). */
  disabled?: boolean;

  /** CSS width (string or number) for the picker root. */
  width?: string | number;

  /** Additional CSS class applied to the picker root. */
  className?: string;

  /** Accessible name of the search input. Defaults to the localized label. */
  ariaLabel?: string;

  /** Placeholder text for the picker input. Defaults to the localized placeholder. */
  placeholder?: string;

  /**
   * Message shown when the search matches no theme.
   * Defaults to the localized "No themes found".
   */
  noResultsMessage?: string;
}