import type { BrandVariants } from "@fluentui/react-theme";
import type { IThemeSurfaceVariants } from "./IThemeSurfaceVariants";

/**
 * A serializable theme definition (doc §14.4): stable id, display name,
 * a curated 16-step brand ramp (10 through 160) and optional validated
 * surface seeds. Presets are immutable; editing one creates a custom copy.
 */
export interface IThemeDefinition {
  id: string;
  name: string;
  brandRamp: BrandVariants;
  surfaces?: IThemeSurfaceVariants;
}