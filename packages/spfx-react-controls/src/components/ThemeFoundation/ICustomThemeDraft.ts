/**
 * Untrusted, serializable draft of a custom theme as authored by the user
 * (doc §14.5). Only display seeds — never ramps or Theme objects — so a
 * draft can be held in a form, validated and then expanded deterministically
 * into an IThemeDefinition by the authoring module.
 */
export interface ICustomThemeDraft {
  /** Stable machine id; lowercase letters, digits and dashes. */
  id: string;
  /** Display name shown in the gallery. */
  name: string;
  /** Primary brand seed (hex, #RGB or #RRGGBB). */
  primary: string;
  /** Optional light canvas seed (hex); derived from the ramp when absent. */
  lightCanvas?: string;
  /** Optional dark canvas seed (hex); derived from the ramp when absent. */
  darkCanvas?: string;
}