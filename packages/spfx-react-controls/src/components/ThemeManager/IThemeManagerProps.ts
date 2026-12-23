import type { Theme } from "@fluentui/react-components";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import type { IThemeAppearance } from "./IThemeAppearance";

/**
 * Props of the ThemeManager gallery (doc §14.4/§14.5). Fully controlled:
 * the caller owns the draft configuration and the Save/Cancel semantics;
 * the component only emits draft changes through `onChange`. Viewers get
 * the gallery in a read-only state (`canEdit: false`) and never see
 * mutation UI.
 */
export interface IThemeManagerProps {
  /** Current draft (or published) configuration. */
  value: IThemeConfiguration;
  /** When false the gallery is read-only: selection controls are disabled. */
  canEdit: boolean;
  /** Host-resolved palette for the "Follow SharePoint" option and preview. */
  hostTheme?: Theme;
  /** Host dark/inverted state when the host knows it. */
  hostIsDark?: boolean;
  /** Emits a new draft whenever the selection or appearance changes. */
  onChange: (draft: IThemeConfiguration) => void;
  /** Optional appearance override used by the live preview only. */
  previewAppearance?: IThemeAppearance;
}