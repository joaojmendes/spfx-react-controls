/**
 * Optional, allowlisted light/dark application-surface seeds for a theme
 * (doc §14.3). Only reviewed semantic app tokens; no arbitrary CSS strings,
 * URLs or JavaScript. Both are hex colors validated at import time.
 */
export interface IThemeSurfaceVariants {
  /** Light-mode app canvas seed (hex). */
  lightCanvas: string;
  /** Dark-mode app canvas seed (hex). */
  darkCanvas: string;
}