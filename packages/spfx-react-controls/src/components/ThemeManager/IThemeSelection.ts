import type { IThemeAppearance } from "./IThemeAppearance";

/**
 * Which theme source is active (doc §14.4). `host` honors the host's actual
 * resolved palette; `default` selects the accessible Fluent web theme for
 * the appearance; `preset` references an immutable curated catalog entry;
 * `custom` references an editor-created copy stored with the configuration.
 */
export type IThemeSelection =
  | { source: "host" }
  | { source: "default"; appearance: IThemeAppearance }
  | { source: "preset"; themeId: string; appearance: IThemeAppearance }
  | { source: "custom"; themeId: string; appearance: IThemeAppearance };