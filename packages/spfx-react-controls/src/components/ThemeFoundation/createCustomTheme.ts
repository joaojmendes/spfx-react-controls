import type { ICreateCustomThemeResult } from "./ICreateCustomThemeResult";
import type { ICustomThemeDraft } from "./ICustomThemeDraft";
import type { IThemeDefinition } from "./IThemeDefinition";
import {
  THEME_MANAGER_MAX_ID_LENGTH,
  THEME_MANAGER_MAX_NAME_LENGTH,
} from "./themeFoundation.constants";
import { generateBrandRamp, HEX_COLOR_PATTERN } from "./themeRamp";

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

const isSafeId = (value: unknown): value is string =>
  typeof value === "string" &&
  value.length >= 1 &&
  value.length <= THEME_MANAGER_MAX_ID_LENGTH &&
  ID_PATTERN.test(value);

const isSafeName = (value: unknown): value is string =>
  typeof value === "string" &&
  value.trim().length >= 1 &&
  value.length <= THEME_MANAGER_MAX_NAME_LENGTH;

const isHex = (value: unknown): value is string =>
  typeof value === "string" && HEX_COLOR_PATTERN.test(value);

/**
 * Turns an authored draft into a validated, frozen IThemeDefinition
 * (doc §14.5). Re-validates every field (the draft never comes from a form
 * we control), expands the primary seed through the deterministic ramp
 * generator and rejects ids that collide with existing custom themes. Pure
 * and side-effect free; never throws.
 */
export const createCustomTheme = (
  draft: ICustomThemeDraft,
  existing: readonly IThemeDefinition[],
): ICreateCustomThemeResult => {
  if (!isSafeId(draft.id)) {
    return {
      error: "Id must use 1-" + THEME_MANAGER_MAX_ID_LENGTH + " lowercase letters, digits or dashes and start with a letter or digit.",
    };
  }
  if (!isSafeName(draft.name)) {
    return { error: "Name must be 1-" + THEME_MANAGER_MAX_NAME_LENGTH + " characters." };
  }
  if (!isHex(draft.primary)) {
    return { error: "Primary must be a hex color like #0067B8." };
  }
  if (draft.lightCanvas !== undefined && !isHex(draft.lightCanvas)) {
    return { error: "Light canvas must be a hex color like #EAF4FC." };
  }
  if (draft.darkCanvas !== undefined && !isHex(draft.darkCanvas)) {
    return { error: "Dark canvas must be a hex color like #14283D." };
  }
  if (existing.some((definition) => definition.id === draft.id)) {
    return { error: `A theme with the id "${draft.id}" already exists.` };
  }
  const brandRamp = generateBrandRamp(draft.primary);
  // IThemeSurfaceVariants requires both seeds; missing ones fall back to the
  // same ramp-derived values resolveCanvasColor would use anyway.
  const surfaces =
    draft.lightCanvas !== undefined || draft.darkCanvas !== undefined
      ? Object.freeze({
          lightCanvas: draft.lightCanvas ?? brandRamp[140],
          darkCanvas: draft.darkCanvas ?? brandRamp[20],
        })
      : undefined;
  const definition: IThemeDefinition = Object.freeze({
    id: draft.id,
    name: draft.name.trim(),
    brandRamp,
    ...(surfaces !== undefined ? { surfaces } : {}),
  });
  return { definition };
};