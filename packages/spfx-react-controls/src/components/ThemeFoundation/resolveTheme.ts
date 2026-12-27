import { webDarkTheme, webLightTheme, type BrandVariants, type Theme } from "@fluentui/react-components";
import { createDarkTheme, createLightTheme } from "@fluentui/react-theme";
import { adaptBrandCanvasTheme } from "./adaptBrandCanvasTheme";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import type { IThemeDefinition } from "./IThemeDefinition";
import type { IThemeResolutionResult } from "./IThemeResolutionResult";
import { THEME_MANAGER_DEFAULT_BRAND_SEED } from "./themeFoundation.constants";
import { generateBrandRamp, THEME_MANAGER_PRESETS } from "./themeRamp";

/** Brand canvas steps: the primary at light, a darker step for dark mode. */
const BRAND_CANVAS_LIGHT_STEP = 80;
const BRAND_CANVAS_DARK_STEP = 40;


/**
 * Resolves the canvas fill for a branded ramp. `brand` paints the canvas with
 * the brand color (SharePoint classic variant); `neutral` uses the curated
 * surface seeds with a ramp-derived fallback.
 */
const resolveCanvasColor = (
  ramp: BrandVariants,
  surfaces: IThemeDefinition["surfaces"],
  variant: IThemeConfiguration["canvasVariant"],
  dark: boolean,
): string => {
  if (variant === "brand") {
    return dark ? ramp[BRAND_CANVAS_DARK_STEP] : ramp[BRAND_CANVAS_LIGHT_STEP];
  }
  const fallback = dark ? ramp[20] : ramp[140];
  return dark ? surfaces?.darkCanvas ?? fallback : surfaces?.lightCanvas ?? fallback;
};

export interface IResolveThemeOptions {
  /** The shared theme document to resolve. */
  configuration: IThemeConfiguration;
  /** Host-resolved palette used when the selection follows the host. */
  hostTheme?: Theme;
  /** Host dark/inverted state; required for appearance "host". */
  hostIsDark?: boolean;
  /** Resolved OS preference for appearance "system". */
  systemPrefersDark?: boolean;
  /**
   * Optional catalog backing `preset` selections. Defaults to the frozen
   * curated catalog; consumers that present their own themes through
   * ThemePicker (`providedThemes`) resolve them by passing the same
   * catalog here.
   */
  presetCatalog?: readonly IThemeDefinition[];
}

/** Finds a definition by id in the preset catalog or custom themes. */
const findDefinition = (
  configuration: IThemeConfiguration,
  source: "preset" | "custom",
  themeId: string,
  presetCatalog: readonly IThemeDefinition[],
): IThemeDefinition | undefined => {
  const pool = source === "preset" ? presetCatalog : configuration.customThemes;
  return pool.find((definition) => definition.id === themeId);
};

const buildTheme = (definition: IThemeDefinition, dark: boolean): Theme =>
  dark ? createDarkTheme(definition.brandRamp) : createLightTheme(definition.brandRamp);

/**
 * Resolves a theme configuration to an effective Fluent theme (doc §14.4).
 * Pure and deterministic; never throws and never mutates its inputs. Every
 * invalid or missing input falls back predictably to the accessible Fluent
 * web defaults with a recoverable warning, so a malformed document can never
 * break rendering or silently overwrite the stored configuration.
 */
export const resolveTheme = (options: IResolveThemeOptions): IThemeResolutionResult => {
  const {
    configuration,
    hostTheme,
    hostIsDark,
    systemPrefersDark,
    presetCatalog = THEME_MANAGER_PRESETS,
  } = options;

  if (configuration.selection.source === "host") {
    const dark = hostIsDark === true;
    return {
      theme: hostTheme ?? (dark ? webDarkTheme : webLightTheme),
      appearance: dark ? "dark" : "light",
      warning: hostTheme === undefined
        ? "Host theme unavailable; using the accessible Fluent default."
        : undefined,
    };
  }

  const { appearance } = configuration.selection;
  const dark =
    appearance === "dark" ||
    (appearance === "system" && systemPrefersDark === true) ||
    (appearance === "host" && hostIsDark === true);

  if (configuration.selection.source === "default") {
    const base = dark ? webDarkTheme : webLightTheme;
    const ramp = generateBrandRamp(THEME_MANAGER_DEFAULT_BRAND_SEED);
    const canvas = resolveCanvasColor(
      ramp,
      undefined,
      configuration.canvasVariant,
      dark,
    );
    return {
      theme:
        configuration.canvasVariant === "brand"
          ? adaptBrandCanvasTheme(base, ramp, canvas)
          : base,
      appearance: dark ? "dark" : "light",
      canvasColor: canvas,
    };
  }

  const { themeId } = configuration.selection;
  const definition = findDefinition(
    configuration,
    configuration.selection.source,
    themeId,
    presetCatalog,
  );
  if (!definition) {
    return {
      theme: dark ? webDarkTheme : webLightTheme,
      appearance: dark ? "dark" : "light",
      warning: `Theme "${themeId}" was not found; using the accessible Fluent default.`,
    };
  }

  const canvas = resolveCanvasColor(
    definition.brandRamp,
    definition.surfaces,
    configuration.canvasVariant,
    dark,
  );
  const base = buildTheme(definition, dark);
  return {
    theme:
      configuration.canvasVariant === "brand"
        ? adaptBrandCanvasTheme(base, definition.brandRamp, canvas)
        : base,
    appearance: dark ? "dark" : "light",
    canvasColor: canvas,
  };
};