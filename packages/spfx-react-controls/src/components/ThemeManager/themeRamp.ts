import type { BrandVariants } from "@fluentui/react-theme";
import {
  THEME_MANAGER_PRESET_SEEDS,
  THEME_MANAGER_RAMP_STEPS,
} from "./ThemeManager.constants";
import type { IThemeDefinition } from "./IThemeDefinition";
import type { IThemePresetSeed } from "./IThemePresetSeed";

/** Hex colors accepted by the generator and validator: #RGB or #RRGGBB. */
export const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

interface IRgb {
  r: number;
  g: number;
  b: number;
}

/** Parses #RGB or #RRGGBB into 0-255 channels; null when invalid. */
const parseHex = (hex: string): IRgb | null => {
  if (!HEX_COLOR_PATTERN.test(hex)) return null;
  const body = hex.slice(1).toLowerCase();
  const r = body.length === 3
    ? parseInt(body[0] + body[0], 16)
    : parseInt(body.slice(0, 2), 16);
  const g = body.length === 3
    ? parseInt(body[1] + body[1], 16)
    : parseInt(body.slice(2, 4), 16);
  const b = body.length === 3
    ? parseInt(body[2] + body[2], 16)
    : parseInt(body.slice(4, 6), 16);
  return { r, g, b };
};

const toHex = ({ r, g, b }: IRgb): string => {
  const channel = (value: number): string =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
};

const mix = (a: IRgb, b: IRgb, ratio: number): IRgb => ({
  r: a.r + (b.r - a.r) * ratio,
  g: a.g + (b.g - a.g) * ratio,
  b: a.b + (b.b - a.b) * ratio,
});

const WHITE: IRgb = { r: 255, g: 255, b: 255 };
const BLACK: IRgb = { r: 0, g: 0, b: 0 };

/**
 * Deterministic, reviewed brand ramp generator (doc §14.3). Expands a seed
 * into the 16 Fluent brand steps (10..160) by mixing the seed toward black
 * for the dark steps and toward white for the light steps, with the seed
 * itself at step 80 (the Fluent brand anchor). Pure and side-effect free:
 * the same seed always produces the same ramp. This is a SPTECK generator,
 * not a claim of Microsoft palette equivalence.
 */
export const generateBrandRamp = (seed: string): BrandVariants => {
  const base = parseHex(seed);
  if (!base) {
    throw new Error(`Invalid brand seed color: ${seed}`);
  }
  const ramp = {} as BrandVariants;
  for (const step of THEME_MANAGER_RAMP_STEPS) {
    const anchor = 80;
    // The anchor step normalizes the seed to lowercase six-digit hex so
    // every ramp entry has the same shape.
    const color =
      step === anchor
        ? base
        : step < anchor
          ? mix(base, BLACK, (anchor - step) / anchor)
          : mix(base, WHITE, (step - anchor) / 80);
    ramp[step] = toHex(color);
  }
  return ramp;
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