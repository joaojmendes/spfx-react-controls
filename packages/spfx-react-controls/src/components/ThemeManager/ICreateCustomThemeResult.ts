import type { IThemeDefinition } from "./IThemeDefinition";

/**
 * Outcome of authoring a custom theme from an untrusted draft: either a
 * validated, frozen IThemeDefinition ready to store in
 * IThemeConfiguration.customThemes, or a human-readable error. Never throws.
 */
export interface ICreateCustomThemeResult {
  definition?: IThemeDefinition;
  error?: string;
}