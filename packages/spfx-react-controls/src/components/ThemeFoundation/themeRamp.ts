import type { BrandVariants } from "@fluentui/react-theme";
import { THEME_MANAGER_PRESET_SEEDS } from "./themeFoundation.constants";
import { generateFluentBrandVariants } from "./fluentBrandPalette";
import type { IThemeDefinition } from "./IThemeDefinition";
import type { IThemePresetSeed } from "./IThemePresetSeed";

/** Hex colors accepted by the generator and validator: #RGB or #RRGGBB. */
export const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** Parses #RGB or #RRGGBB; null when invalid. */
const parseHex = (hex: string): string | null =>
  HEX_COLOR_PATTERN.test(hex) ? hex : null;

/**
 * Deterministic brand ramp generator (doc §14.3). Expands a seed into the
 * 16 Fluent brand steps (10..160) with the official Fluent UI Theme
 * Designer palette algorithm (Lab-space Bezier curve through the key
 * color, sRGB gamut snapping) so authored themes match the palettes
 * produced at https://storybooks.fluentui.dev/react/?path=/docs/
 * theme-theme-designer--docs. Pure and side-effect free: the same seed
 * always produces the same ramp.
 */
export const generateBrandRamp = (seed: string): BrandVariants => {
  const base = parseHex(seed);
  if (!base) {
    throw new Error(`Invalid brand seed color: ${seed}`);
  }
  return generateFluentBrandVariants(base);
};

/** Builds the frozen preset catalog from the curated seeds (built once). */
export const buildPresetCatalog = (
  seeds: readonly IThemePresetSeed[] = THEME_MANAGER_PRESET_SEEDS,
): readonly IThemeDefinition[] =>
  Object.freeze(
    seeds.map((seed) =>
      Object.freeze({
        id: seed.id,
        name: seed.name,
        brandRamp: Object.freeze(generateBrandRamp(seed.primary)),
        surfaces: Object.freeze({
          lightCanvas: seed.lightCanvas,
          darkCanvas: seed.darkCanvas,
        }),
      }),
    ),
  );

/** The frozen curated preset catalog consumed by the resolver and gallery. */
export const THEME_MANAGER_PRESETS: readonly IThemeDefinition[] =
  buildPresetCatalog();