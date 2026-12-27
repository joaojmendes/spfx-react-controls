import type { BrandVariants } from "@fluentui/react-theme";
import type { IThemeAppearance } from "./IThemeAppearance";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import type { IThemeDefinition } from "./IThemeDefinition";
import type { IThemeValidationResult } from "./IThemeValidationResult";
import {
  THEME_MANAGER_MAX_CUSTOM_THEMES,
  THEME_MANAGER_MAX_ID_LENGTH,
  THEME_MANAGER_MAX_IMPORT_BYTES,
  THEME_MANAGER_MAX_NAME_LENGTH,
  THEME_MANAGER_RAMP_STEPS,
  THEME_MANAGER_SCHEMA_VERSION,
} from "./themeFoundation.constants";
import { HEX_COLOR_PATTERN } from "./themeRamp";

/** Keys rejected anywhere in an untrusted document (prototype pollution). */
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const APPEARANCES: readonly string[] = ["light", "dark", "system", "host"];

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Deep-rejects prototype-pollution keys before any property access. */
const hasForbiddenKey = (value: unknown, depth = 0): boolean => {
  if (depth > 6) return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenKey(item, depth + 1));
  }
  if (!isPlainObject(value)) return false;
  return Object.keys(value).some(
    (key) => FORBIDDEN_KEYS.has(key) || hasForbiddenKey(value[key], depth + 1),
  );
};

const isHexColor = (value: unknown): value is string =>
  typeof value === "string" && HEX_COLOR_PATTERN.test(value);

const isSafeId = (value: unknown): value is string =>
  typeof value === "string" &&
  value.length >= 1 &&
  value.length <= THEME_MANAGER_MAX_ID_LENGTH &&
  /^[a-z0-9][a-z0-9-]*$/.test(value);

const isSafeName = (value: unknown): value is string =>
  typeof value === "string" &&
  value.trim().length >= 1 &&
  value.length <= THEME_MANAGER_MAX_NAME_LENGTH;

const isAppearance = (value: unknown): value is IThemeAppearance =>
  typeof value === "string" && APPEARANCES.includes(value);

const validateRamp = (value: unknown): value is BrandVariants => {
  if (!isPlainObject(value)) return false;
  if (Object.keys(value).length !== THEME_MANAGER_RAMP_STEPS.length) return false;
  return THEME_MANAGER_RAMP_STEPS.every((step) => isHexColor(value[String(step)]));
};

const validateDefinition = (value: unknown): value is IThemeDefinition => {
  if (!isPlainObject(value)) return false;
  const allowed = new Set(["id", "name", "brandRamp", "surfaces"]);
  if (!Object.keys(value).every((key) => allowed.has(key))) return false;
  if (!isSafeId(value.id) || !isSafeName(value.name) || !validateRamp(value.brandRamp)) {
    return false;
  }
  if (value.surfaces !== undefined) {
    if (!isPlainObject(value.surfaces)) return false;
    const keys = Object.keys(value.surfaces);
    if (!keys.every((key) => key === "lightCanvas" || key === "darkCanvas")) return false;
    if (!isHexColor(value.surfaces.lightCanvas) || !isHexColor(value.surfaces.darkCanvas)) {
      return false;
    }
  }
  return true;
};

const validateSelection = (value: unknown): boolean => {
  if (!isPlainObject(value)) return false;
  const source = value.source;
  if (source === "host") return Object.keys(value).length === 1;
  if (source !== "default" && source !== "preset" && source !== "custom") return false;
  if (source === "default") {
    // The default source has no theme reference (IThemeSelection union).
    const allowed = new Set(["source", "appearance"]);
    if (!Object.keys(value).every((key) => allowed.has(key))) return false;
    return isAppearance(value.appearance);
  }
  const allowed = new Set(["source", "themeId", "appearance"]);
  if (!Object.keys(value).every((key) => allowed.has(key))) return false;
  return isSafeId(value.themeId) && isAppearance(value.appearance);
};

/**
 * Validates an untrusted theme document (doc §14.5): exact schema version,
 * allowlisted keys only, safe ids, required ramp steps, hex syntax, bounded
 * custom-theme count and size, and prototype-pollution rejection. The
 * caller enforces the byte limit on the raw text; this function enforces
 * the structural contract. Returns a normalized copy on success; never
 * throws and never treats imported names as HTML.
 */
export const validateThemeConfiguration = (
  input: unknown,
  rawBytes?: number,
): IThemeValidationResult => {
  if (rawBytes !== undefined && rawBytes > THEME_MANAGER_MAX_IMPORT_BYTES) {
    return { error: `Theme file exceeds the ${THEME_MANAGER_MAX_IMPORT_BYTES / 1024} KiB limit.` };
  }
  if (!isPlainObject(input)) {
    return { error: "Theme document must be a JSON object." };
  }
  if (hasForbiddenKey(input)) {
    return { error: "Theme document contains unsupported keys." };
  }
  const allowed = new Set([
    "schemaVersion",
    "applicationId",
    "selection",
    "customThemes",
    "allowPersonalAppearance",
    "canvasVariant",
  ]);
  if (!Object.keys(input).every((key) => allowed.has(key))) {
    return { error: "Theme document contains unknown fields." };
  }
  if (input.schemaVersion !== THEME_MANAGER_SCHEMA_VERSION) {
    return { error: `Unsupported schema version (expected ${THEME_MANAGER_SCHEMA_VERSION}).` };
  }
  if (typeof input.applicationId !== "string" || !isSafeId(input.applicationId)) {
    return { error: "Theme document has an invalid application id." };
  }
  if (!validateSelection(input.selection)) {
    return { error: "Theme document has an invalid theme selection." };
  }
  if (!Array.isArray(input.customThemes) || input.customThemes.length > THEME_MANAGER_MAX_CUSTOM_THEMES) {
    return { error: `Theme document may contain at most ${THEME_MANAGER_MAX_CUSTOM_THEMES} custom themes.` };
  }
  if (!input.customThemes.every(validateDefinition)) {
    return { error: "Theme document contains an invalid custom theme definition." };
  }
  if (typeof input.allowPersonalAppearance !== "boolean") {
    return { error: "Theme document has an invalid personal appearance flag." };
  }
  if (
    input.canvasVariant !== undefined &&
    input.canvasVariant !== "neutral" &&
    input.canvasVariant !== "brand"
  ) {
    return { error: "Theme document has an invalid canvas variant." };
  }
  const value: IThemeConfiguration = {
    schemaVersion: THEME_MANAGER_SCHEMA_VERSION,
    applicationId: input.applicationId,
    selection: input.selection as IThemeConfiguration["selection"],
    customThemes: Object.freeze([...(input.customThemes as IThemeDefinition[])]),
    allowPersonalAppearance: input.allowPersonalAppearance,
    ...(input.canvasVariant !== undefined
      ? { canvasVariant: input.canvasVariant as IThemeConfiguration["canvasVariant"] }
      : {}),
  };
  return { value };
};

/** Convenience: validates the UTF-8 byte length of raw JSON text then parses it. */
export const parseThemeConfiguration = (json: string): IThemeValidationResult => {
  if (json.length > THEME_MANAGER_MAX_IMPORT_BYTES) {
    return { error: `Theme file exceeds the ${THEME_MANAGER_MAX_IMPORT_BYTES / 1024} KiB limit.` };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { error: "Theme file is not valid JSON." };
  }
  return validateThemeConfiguration(parsed, json.length);
};