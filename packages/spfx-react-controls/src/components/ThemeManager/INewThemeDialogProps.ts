import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";

/**
 * Props of the local custom-theme authoring dialog (doc §14.5, T3): name,
 * id, brand seed and optional canvas seeds, validated through the shared
 * `createCustomTheme` contract before the draft is emitted.
 */
export interface INewThemeDialogProps {
  /** Open state of the dialog (controlled by CustomThemeSection). */
  open: boolean;
  /** Closes the dialog without emitting. */
  onClose: () => void;
  /**
   * Existing themes the new theme must not collide with (custom themes and
   * the predefined catalog), validated through the shared
   * `createCustomTheme` contract.
   */
  existingThemes: readonly IThemeDefinition[];
  /** Emits the validated, frozen definition (does not touch the draft). */
  onCreate: (definition: IThemeDefinition) => void;
}