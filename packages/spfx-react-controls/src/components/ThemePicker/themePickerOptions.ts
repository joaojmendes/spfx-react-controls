import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";
import type { IThemeSelection } from "../ThemeFoundation/IThemeSelection";

/** Sentinel values for the non-selectable source options and group nodes. */
export const THEME_PICKER_HOST_VALUE = "source:host";
export const THEME_PICKER_DEFAULT_VALUE = "source:default";

/** Builds the encoded option value for a themed selection. */
export const themeSelectionValue = (
  source: "preset" | "provided" | "custom",
  themeId: string,
): string => `${source}:${themeId}`;

/** Parses an encoded option value back into a typed selection. */
export const parseThemePickerValue = (
  value: string,
): IThemeSelection | undefined => {
  if (value === THEME_PICKER_HOST_VALUE) return { source: "host" };
  if (value === THEME_PICKER_DEFAULT_VALUE) {
    return { source: "default", appearance: "light" };
  }
  const separator = value.indexOf(":");
  if (separator <= 0) return undefined;
  const source = value.slice(0, separator);
  const themeId = value.slice(separator + 1);
  if (themeId.length === 0) return undefined;
  if (source === "preset") {
    return { source: "preset", themeId, appearance: "light" };
  }
  if (source === "provided") {
    return { source: "preset", themeId, appearance: "light" };
  }
  if (source === "custom") {
    return { source: "custom", themeId, appearance: "light" };
  }
  return undefined;
};

/** Encodes the current selection into the picker option value. */
export const selectionToPickerValue = (selection: IThemeSelection): string => {
  switch (selection.source) {
    case "host":
      return THEME_PICKER_HOST_VALUE;
    case "default":
      return THEME_PICKER_DEFAULT_VALUE;
    case "preset":
      return themeSelectionValue("preset", selection.themeId);
    case "custom":
      return themeSelectionValue("custom", selection.themeId);
  }
};

/**
 * Swatch colors of a theme definition: brand anchor plus the curated
 * canvas seeds. Pure; consumed by the option/tag media renderers.
 */
export const themeSwatchColors = (
  definition: IThemeDefinition,
): readonly string[] => {
  const colors = [definition.brandRamp[80]];
  if (definition.surfaces) {
    colors.push(definition.surfaces.lightCanvas, definition.surfaces.darkCanvas);
  }
  return colors;
};

/** True when the theme is findable in the given pools. */
export const findTheme = (
  pools: readonly (readonly IThemeDefinition[])[],
  themeId: string,
): IThemeDefinition | undefined => {
  for (const pool of pools) {
    const found = pool.find((definition) => definition.id === themeId);
    if (found) return found;
  }
  return undefined;
};