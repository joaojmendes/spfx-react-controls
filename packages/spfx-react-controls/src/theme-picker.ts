// Independent ThemePicker control entrypoint. The shared theme foundation
// (models, preset catalog, resolver and validation) travels along so
// consumers can type their selections without importing ThemeManager.
export * from "./components/ThemePicker";
export {
  adaptBrandCanvasTheme,
  buildPresetCatalog,
  createCustomTheme,
  duplicateTheme,
  exportThemeDocument,
  generateBrandRamp,
  importThemeDocument,
  resolveTheme,
  validateThemeConfiguration,
  THEME_MANAGER_PRESETS,
  type ICanvasVariant,
  type ICreateCustomThemeResult,
  type ICustomThemeDraft,
  type IThemeAppearance,
  type IThemeConfiguration,
  type IThemeDefinition,
  type IThemeDocumentTransfer,
  type IThemeResolutionResult,
  type IThemeSelection,
  type IThemeSurfaceVariants,
  type IThemeValidationResult,
} from "./components/ThemeFoundation";