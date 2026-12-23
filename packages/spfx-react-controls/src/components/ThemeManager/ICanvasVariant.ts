/**
 * Canvas treatment for a branded theme (doc §14.4), inspired by the classic
 * SharePoint theme variants where the page chrome carries the brand color.
 *
 * - `neutral` (default): the app canvas uses the theme's muted surface seeds.
 * - `brand`: the app canvas is painted with the brand color (light variant:
 *   ramp step 80; dark variant: the darker step 40 of the same ramp). Content
 *   surfaces stay neutral so text remains readable.
 */
export type ICanvasVariant = "neutral" | "brand";