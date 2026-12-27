/**
 * Appearance mode for a branded theme (doc §14.4).
 *
 * - `light`/`dark` select the reviewed variants explicitly and never follow
 *   the OS.
 * - `system` follows the OS `prefers-color-scheme` (matchMedia).
 * - `host` follows the host-supplied dark state when provided.
 */
export type IThemeAppearance = "light" | "dark" | "system" | "host";