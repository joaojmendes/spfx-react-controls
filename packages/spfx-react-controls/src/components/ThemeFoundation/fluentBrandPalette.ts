/**
 * Fluent UI 9 brand ramp generator — the official algorithm behind the
 * Fluent UI Theme Designer (https://storybooks.fluentui.dev/react/?path=/
 * docs/theme-theme-designer--docs).
 *
 * Ported from the MIT-licensed microsoft/fluentui Theme Designer
 * (packages/react-components/theme-designer/src/{colors,utils}):
 * hex -> LCH, a two-segment quadratic Bezier curve through Lab space from
 * black to white via the key color, hue torsion, sRGB gamut snapping and
 * lightness distribution.
 * https://github.com/microsoft/fluentui — MIT License.
 */

import type { BrandVariants } from "@fluentui/react-theme";
import type { IFluentBrandPaletteOptions } from "./IFluentBrandPaletteOptions";
import {
  hexToLCH,
  LabToHex,
  LabToLCH,
  LCHToLab,
  snapIntoGamut,
  type PaletteVector3,
} from "./fluentPaletteColorSpace";
import {
  getPointsOnCurvePath,
  type PaletteCurvedHelixPath,
} from "./fluentPaletteCurve";
import { HUE_TO_SNAPPING_POINTS } from "./fluentPaletteHueMap";
import { THEME_MANAGER_RAMP_STEPS } from "./themeFoundation.constants";

/** Default control-point weight toward black (SharePoint-style key anchor). */
export const FLUENT_PALETTE_DEFAULT_DARK_CP = 2 / 3;
/** Default control-point weight toward white. */
export const FLUENT_PALETTE_DEFAULT_LIGHT_CP = 1 / 3;
/** Number of generated shades (16 BrandVariants steps). */
export const FLUENT_PALETTE_N_SHADES = 16;
/** Lightness distribution: 0 = logarithmic, 1 = linear (designer default). */
export const FLUENT_PALETTE_LINEARITY = 1;
/** Sampling depth of the curve before torsion is applied. */
export const FLUENT_PALETTE_CURVE_DEPTH = 24;
/** Reference parameter where hue rotation is anchored. */
const TORSION_T0_FALLBACK = 50;

/** HSL hue (rounded degrees 0-359) of a #RRGGBB hex color. */
const hexToHue = (hexColor: string): number => {
  const red = parseInt(hexColor.substring(1, 3), 16);
  const green = parseInt(hexColor.substring(3, 5), 16);
  const blue = parseInt(hexColor.substring(5, 7), 16);

  const r = red / 255;
  const g = green / 255;
  const b = blue / 255;
  const cmax = Math.max(r, g, b);
  const cmin = Math.min(r, g, b);
  const delta = cmax - cmin;
  let hue;

  if (delta === 0) {
    hue = 0;
  } else if (cmax === r) {
    hue = ((g - b) / delta) % 6;
  } else if (cmax === g) {
    hue = (b - r) / delta + 2;
  } else {
    hue = (r - g) / delta + 4;
  }

  hue = Math.round(hue * 60);
  if (hue < 0) {
    hue += 360;
  }
  return hue;
};

/** [min, center, max] lightness range (0-100) for the key color's hue. */
const snappingPointsForKeyColor = (keyColor: string): number[] => {
  const hue = hexToHue(keyColor);
  const range = HUE_TO_SNAPPING_POINTS[hue];
  return [range[0] * 100, range[1] * 100, range[2] * 100];
};

const linearInterpolationThroughPoint = (
  start: number,
  end: number,
  inBetween: number,
  numSamples: number,
): number[] => {
  if (numSamples < 3) {
    throw new Error("Number of samples must be at least 3.");
  }

  const inBetweenRatio = (inBetween - start) / (end - start);
  const inBetweenIndex = Math.floor((numSamples - 1) * inBetweenRatio);

  const result = new Array<number>(numSamples);
  result[0] = start;
  result[inBetweenIndex] = inBetween;
  result[numSamples - 1] = end;

  const stepBefore = (inBetween - start) / inBetweenIndex;
  const stepAfter = (end - inBetween) / (numSamples - 1 - inBetweenIndex);

  for (let i = 1; i < inBetweenIndex; i++) {
    result[i] = start + i * stepBefore;
  }
  for (let i = inBetweenIndex + 1; i < numSamples - 1; i++) {
    result[i] = inBetween + (i - inBetweenIndex) * stepAfter;
  }

  return result;
};

const pointsForKeyColor = (keyColor: string, range: number[]): number[] => {
  const hue = hexToHue(keyColor);
  const center = HUE_TO_SNAPPING_POINTS[hue][1] * 100;
  return linearInterpolationThroughPoint(range[0], range[1], center, FLUENT_PALETTE_N_SHADES);
};

const getLogSpace = (min: number, max: number, n: number): number[] => {
  const a = min <= 0 ? 0 : Math.log(min);
  const b = Math.log(max);
  const delta = (b - a) / n;

  const result = [Math.pow(Math.E, a)];
  for (let i = 1; i < n; i += 1) {
    result.push(Math.pow(Math.E, a + delta * i));
  }
  result.push(Math.pow(Math.E, b));
  return result;
};

export const getPointOnHelix = (
  pointOnCurve: PaletteVector3,
  torsion = 0,
  torsionT0 = TORSION_T0_FALLBACK,
): PaletteVector3 => {
  const t = pointOnCurve[0];
  const [l, c, h] = LabToLCH(pointOnCurve);
  const hueOffset = torsion * (t - torsionT0);
  return LCHToLab([l, c, h + hueOffset]);
};

const paletteShadesFromCurvePoints = (
  curvePoints: PaletteVector3[],
  nShades: number,
  linearity: number,
  keyColor: string,
): PaletteVector3[] => {
  if (curvePoints.length <= 2) {
    return [];
  }

  const snappingPoints = snappingPointsForKeyColor(keyColor);
  const paletteShades: PaletteVector3[] = [];
  const range = [snappingPoints[0], snappingPoints[2]];
  const logLightness = getLogSpace(Math.log10(0), Math.log10(100), nShades);
  const linearLightness = pointsForKeyColor(keyColor, range);
  let c = 0;

  for (let i = 0; i < nShades; i++) {
    const l = Math.min(
      range[1],
      Math.max(range[0], logLightness[i] * (1 - linearity) + linearLightness[i] * linearity),
    );

    while (l > curvePoints[c + 1][0]) {
      c++;
    }

    const [l1, a1, b1] = curvePoints[c];
    const [l2, a2, b2] = curvePoints[c + 1];

    const u = (l - l1) / (l2 - l1);

    paletteShades.push([
      l1 + (l2 - l1) * u,
      a1 + (a2 - a1) * u,
      b1 + (b2 - b1) * u,
    ]);
  }

  return paletteShades.map(snapIntoGamut);
};

const paletteShadesFromCurve = (
  keyColor: string,
  curve: PaletteCurvedHelixPath,
  nShades: number,
  linearity: number,
  curveDepth: number,
): PaletteVector3[] => {
  // Mirrors the official `curve.torsion || 1`: a zero torsion is falsy and
  // still uses the full curve depth for sampling.
  const points = getPointsOnCurvePath(
    curve,
    Math.ceil((curveDepth * (1 + Math.abs(curve.torsion || 1))) / 2),
  ).map((curvePoint) => getPointOnHelix(curvePoint, curve.torsion, curve.torsionT0));
  return paletteShadesFromCurvePoints(points, nShades, linearity, keyColor);
};

/**
 * Builds the two-segment Bezier path through Lab space: black -> key color
 * (control point weighted by darkCp) -> white (control point weighted by
 * lightCp), with optional hue torsion anchored at the key lightness.
 */
const curvePathFromPalette = (
  keyColor: string,
  darkCp: number,
  lightCp: number,
  hueTorsion: number,
): PaletteCurvedHelixPath => {
  const blackPosition: PaletteVector3 = [0, 0, 0];
  const whitePosition: PaletteVector3 = [100, 0, 0];
  const keyColorPosition = LCHToLab(hexToLCH(keyColor));
  const [l, a, b] = keyColorPosition;

  const darkControlPosition: PaletteVector3 = [l * (1 - darkCp), a, b];
  const lightControlPosition: PaletteVector3 = [l + (100 - l) * lightCp, a, b];

  return {
    curves: [
      { points: [blackPosition, darkControlPosition, keyColorPosition] },
      { points: [keyColorPosition, lightControlPosition, whitePosition] },
    ],
    torsion: hueTorsion,
    torsionT0: l,
  };
};

/**
 * Expands a key color into the 16 official Fluent brand shades (#rrggbb,
 * step 10 through step 160) using the Theme Designer's palette algorithm.
 * Pure and deterministic; `keyColor` must be lowercase 6-digit hex.
 */
export const generateFluentBrandHexes = (
  keyColor: string,
  options: IFluentBrandPaletteOptions = {},
): string[] => {
  const {
    darkCp = FLUENT_PALETTE_DEFAULT_DARK_CP,
    lightCp = FLUENT_PALETTE_DEFAULT_LIGHT_CP,
    hueTorsion = 0,
    nShades = FLUENT_PALETTE_N_SHADES,
    linearity = FLUENT_PALETTE_LINEARITY,
    curveDepth = FLUENT_PALETTE_CURVE_DEPTH,
  } = options;

  const curve = curvePathFromPalette(keyColor, darkCp, lightCp, hueTorsion);
  const shades = paletteShadesFromCurve(keyColor, curve, nShades, linearity, curveDepth);
  return shades.map(LabToHex);
};

/**
 * Expands a seed color into the Fluent UI 9 BrandVariants contract
 * (steps 10..160) exactly like the official Theme Designer. Accepts
 * #RGB or #RRGGBB seeds; the seed is normalized to lowercase 6-digit hex
 * before palette generation.
 */
export const generateFluentBrandVariants = (
  seed: string,
  options: IFluentBrandPaletteOptions = {},
): BrandVariants => {
  const body = seed.slice(1).toLowerCase();
  const normalized =
    body.length === 3
      ? `#${body[0]}${body[0]}${body[1]}${body[1]}${body[2]}${body[2]}`
      : `#${body}`;
  const hexes = generateFluentBrandHexes(normalized, options);
  const ramp = {} as BrandVariants;
  THEME_MANAGER_RAMP_STEPS.forEach((step, index) => {
    ramp[step] = hexes[index];
  });
  return ramp;
};