/**
 * Tunable parameters of the official Fluent palette generator. All values
 * have safe defaults matching the Fluent UI Theme Designer; only override
 * when intentionally diverging from the official output.
 */
export interface IFluentBrandPaletteOptions {
  /** Control-point weight toward black (default 2/3). */
  darkCp?: number;
  /** Control-point weight toward white (default 1/3). */
  lightCp?: number;
  /** Hue rotation along the curve in Lab space (default 0). */
  hueTorsion?: number;
  /** Number of shades to generate (default 16). */
  nShades?: number;
  /** Lightness distribution: 0 = logarithmic, 1 = linear (default 1). */
  linearity?: number;
  /** Sampling depth of the curve before torsion (default 24). */
  curveDepth?: number;
}