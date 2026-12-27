import type { ICreateCustomThemeResult } from "./ICreateCustomThemeResult";
import type { IThemeDefinition } from "./IThemeDefinition";
import {
  THEME_MANAGER_MAX_ID_LENGTH,
  THEME_MANAGER_MAX_NAME_LENGTH,
} from "./themeFoundation.constants";

/**
 * Builds a collision-free id for a duplicate of `definition`: appends
 * `-copy`, then `-copy-2`, `-copy-3`, … until no existing custom theme (or
 * preset id) claims it. Returns `undefined` when the base id plus suffix
 * cannot stay within the id length bound.
 */
export const buildDuplicateId = (
  sourceId: string,
  takenIds: readonly string[],
): string | undefined => {
  const base = `${sourceId}-copy`;
  if (base.length > THEME_MANAGER_MAX_ID_LENGTH) return undefined;
  if (!takenIds.includes(base)) return base;
  for (let suffix = 2; suffix <= 999; suffix += 1) {
    const candidate = `${sourceId}-copy-${suffix}`;
    if (candidate.length > THEME_MANAGER_MAX_ID_LENGTH) return undefined;
    if (!takenIds.includes(candidate)) return candidate;
  }
  return undefined;
};

/**
 * Duplicates a theme definition preserving its **exact** brand ramp and
 * surface colors (doc §14.5): only the id and display name change. The
 * duplicate is validated with the same contract as authored themes and
 * never regenerates the ramp from the primary color, so an imported theme
 * with a hand-tuned ramp survives duplication unchanged. Pure; never
 * throws. `takenIds` must contain every id the result must not collide
 * with (existing custom themes and, optionally, preset ids).
 */
export const duplicateTheme = (
  definition: IThemeDefinition,
  takenIds: readonly string[],
): ICreateCustomThemeResult => {
  const id = buildDuplicateId(definition.id, takenIds);
  if (id === undefined) {
    return {
      error: `The id for a copy of "${definition.name}" would exceed ${THEME_MANAGER_MAX_ID_LENGTH} characters.`,
    };
  }
  const name = `${definition.name} copy`;
  if (name.length > THEME_MANAGER_MAX_NAME_LENGTH) {
    return { error: `The name for a copy of "${definition.name}" would exceed ${THEME_MANAGER_MAX_NAME_LENGTH} characters.` };
  }
  return {
    definition: Object.freeze({
      id,
      name,
      brandRamp: definition.brandRamp,
      ...(definition.surfaces !== undefined ? { surfaces: definition.surfaces } : {}),
    }),
  };
};