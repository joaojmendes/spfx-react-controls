import { webDarkTheme, webLightTheme, type Theme } from "@fluentui/react-components";
import { createDarkTheme, createLightTheme } from "@fluentui/react-theme";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import type { IThemeDefinition } from "./IThemeDefinition";
import type { IThemeResolutionResult } from "./IThemeResolutionResult";
import { THEME_MANAGER_PRESETS } from "./themeRamp";

export interface IResolveThemeOptions {
  /** The shared theme document to resolve. */
  configuration: IThemeConfiguration;
  /** Host-resolved palette used when the selection follows the host. */
  hostTheme?: Theme;
  /** Host dark/inverted state; required for appearance "host". */
  hostIsDark?: boolean;
  /** Resolved OS preference for appearance "system". */
  systemPrefersDark?: boolean;
}

/** Finds a definition by id in the frozen preset catalog or custom themes. */
const findDefinition = (
  configuration: IThemeConfiguration,
  source: "preset" | "custom",
  themeId: string,
): IThemeDefinition | undefined => {
  const pool = source === "preset" ? THEME_MANAGER_PRESETS : configuration.customThemes;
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
  const { configuration, hostTheme, hostIsDark, systemPrefersDark } = options;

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

  const { themeId, appearance } = configuration.selection;
  const dark =
    appearance === "dark" ||
    (appearance === "system" && systemPrefersDark === true) ||
    (appearance === "host" && hostIsDark === true);

  const definition = findDefinition(configuration, configuration.selection.source, themeId);
  if (!definition) {
    return {
      theme: dark ? webDarkTheme : webLightTheme,
      appearance: dark ? "dark" : "light",
      warning: `Theme "${themeId}" was not found; using the accessible Fluent default.`,
    };
  }

  return { theme: buildTheme(definition, dark), appearance: dark ? "dark" : "light" };
};