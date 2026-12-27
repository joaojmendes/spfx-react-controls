import type { IThemeConfiguration } from "../ThemeFoundation/IThemeConfiguration";

/**
 * Props of the custom theme authoring section (doc §14.5, T3). Fully
 * controlled like the gallery: create/edit/duplicate/delete, JSON
 * import/export and selection of custom themes all emit new drafts through
 * `onChange`; the host owns Apply/Cancel and persistence. Viewers never see
 * this section at all.
 */
export interface ICustomThemeSectionProps {
  /** Current draft configuration holding customThemes and the selection. */
  value: IThemeConfiguration;
  /** Emits a new draft for every authoring mutation. */
  onChange: (draft: IThemeConfiguration) => void;
}