import type { IThemeDefinition } from "./IThemeDefinition";
import type { IThemeSelection } from "./IThemeSelection";

/**
 * The persisted, serializable shared theme document (doc §14.4/§14.6).
 * Stores the selection plus custom definitions together in one bounded
 * `theme.json`. Never persists React elements, computed CSS or runtime
 * Theme objects — only these source values.
 */
export interface IThemeConfiguration {
  schemaVersion: 1;
  applicationId: string;
  selection: IThemeSelection;
  customThemes: readonly IThemeDefinition[];
  allowPersonalAppearance: boolean;
}