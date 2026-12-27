/**
 * Localized strings for the ThemeManager control and the ThemePicker
 * control (both consume this single `themeManager` namespace). Generic
 * verbs (Cancel, OK, Close, Error) are reused from `common`. Theme proper
 * names (preset display names, "Follow host"/"Follow SharePoint" and
 * "Fluent default" product names) follow the repository convention of
 * keeping product/proper names untranslated.
 */
export interface IThemeManagerStrings {
  // ─── ThemePicker ────────────────────────────────────────────────
  /** Accessible name of the theme search input. */
  themePickerAriaLabel: string;
  /** Placeholder of the theme search input. */
  themePickerPlaceholder: string;
  /** Message shown when the search matches no theme. */
  themePickerNoResults: string;
  /** Accessible group label of the theme picker region. */
  themePickerGroupLabel: string;
  /** Option label: follow the host (SharePoint) resolved palette. */
  followHost: string;
  /** Option label: the accessible Fluent web default theme. */
  fluentDefault: string;
  /** Group label of predefined curated themes in the option list. */
  groupPredefined: string;
  /** Group label of consumer-provided themes in the option list. */
  groupProvided: string;
  /** Group label of editor-created custom themes in the option list. */
  groupCustom: string;
  /** Badge text marking a custom theme option. */
  badgeCustom: string;

  // ─── ThemeManager: appearance / canvas ──────────────────────────
  /** Section label of the appearance radio group. */
  appearance: string;
  /** Accessible name of the appearance radio group. */
  appearanceAriaLabel: string;
  /** Appearance option: light. */
  appearanceLight: string;
  /** Appearance option: dark. */
  appearanceDark: string;
  /** Appearance option: follow the OS preference. */
  appearanceSystem: string;
  /** Appearance option: follow the host dark state. */
  appearanceHost: string;
  /** Section label of the canvas variant radio group. */
  canvas: string;
  /** Accessible name of the canvas variant radio group. */
  canvasAriaLabel: string;
  /** Canvas option: neutral surfaces. */
  canvasNeutral: string;
  /** Canvas option: inverted brand-colored canvas. */
  canvasBrand: string;
  /** Section label of the theme picker. */
  theme: string;
  /** Section label of the live preview. */
  preview: string;
  /** Warning shown when the resolved theme fell back to a default. */
  resolutionWarning: string;
  /** Badge indicating the preview shows a non-committed appearance. */
  previewingAppearance: string;

  // ─── CustomThemeSection ─────────────────────────────────────────
  /** Section title of the custom themes management section. */
  customThemes: string;
  /** Accessible group label of the custom theme list. */
  customThemesListLabel: string;
  /** Button: open the new-theme authoring dialog. */
  newTheme: string;
  /** Button: import themes from a JSON file. */
  importLabel: string;
  /** Button: export the current configuration as JSON. */
  exportLabel: string;
  /** Aria-label template for the duplicate action ({0} = theme name). */
  duplicateAriaLabel: string;
  /** Aria-label template for the delete action ({0} = theme name). */
  deleteAriaLabel: string;

  // ─── New theme dialog ───────────────────────────────────────────
  /** Title of the new-theme authoring dialog. */
  newThemeTitle: string;
  /** Label of the theme display name field. */
  themeName: string;
  /** Label of the theme identifier field. */
  themeId: string;
  /** Label of the primary brand seed color field. */
  primaryColor: string;
  /** Optional label of the light canvas seed color field. */
  lightCanvas: string;
  /** Optional label of the dark canvas seed color field. */
  darkCanvas: string;
  /** Confirmation button of the new-theme dialog. */
  create: string;
  /** Hint under the brand seed field explaining ramp generation. */
  primaryColorHint: string;
  /** Validation error for the theme name. */
  invalidName: string;
  /** Validation error for the theme id. */
  invalidId: string;
  /** Validation error for a hex color field. */
  invalidColor: string;
  /** Error shown when the custom theme limit is reached. */
  customThemeLimit: string;

  // ─── Import / export ────────────────────────────────────────────
  /** Title of the import decision dialog. */
  importTitle: string;
  /** Explanation shown when the imported file is a full configuration. */
  importFullDocumentDescription: string;
  /** Button: merge the imported custom themes into the current draft. */
  importThemes: string;
  /** Button: replace the whole draft with the imported configuration. */
  restoreFullConfiguration: string;
  /** Confirmation caption of the full-configuration restore action. */
  restoreConfirmation: string;
  /** Confirmation button of the full-configuration restore. */
  restoreConfirm: string;
  /** Info template: themes added by the import ({0} = count). */
  importThemesAdded: string;
  /** Info template: colliding theme imported as a copy ({0} = count). */
  importThemesAsCopies: string;
  /** Generic import failure message. */
  importFailed: string;

  // ─── Delete protection ──────────────────────────────────────────
  /** Title template of the delete confirmation ({0} = theme name). */
  deleteTitle: string;
  /** Body of the delete confirmation for an inactive theme. */
  deleteInactiveBody: string;
  /** Body of the delete confirmation for the ACTIVE theme. */
  deleteActiveBody: string;
  /** Confirmation button of the delete dialog. */
  deleteConfirm: string;

  // ─── Read-only ──────────────────────────────────────────────────
  /** Message for read-only users explaining selection is disabled. */
  readOnlyNotice: string;
}