/**
 * Design seed for a curated preset family (doc §14.3). The seed colors are
 * reviewed design inputs, not complete Fluent ramps; the deterministic
 * generator expands them into the 16-step brand ramp.
 */
export interface IThemePresetSeed {
  id: string;
  name: string;
  /** Primary brand seed (hex). */
  primary: string;
  /** Secondary accent seed (hex). */
  accent: string;
  /** Light canvas seed (hex). */
  lightCanvas: string;
  /** Dark canvas seed (hex). */
  darkCanvas: string;
}