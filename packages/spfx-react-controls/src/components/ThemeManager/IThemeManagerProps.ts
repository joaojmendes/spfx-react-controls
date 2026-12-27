import * as React from "react";
import type { Theme } from "@fluentui/react-components";
import type { IThemeConfiguration } from "../ThemeFoundation/IThemeConfiguration";
import type { IThemeAppearance } from "../ThemeFoundation/IThemeAppearance";
import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";

/**
 * Props of the ThemeManager (doc §14.4/§14.5). Fully controlled:
 * the caller owns the draft configuration and the Save/Cancel semantics;
 * the component only emits draft changes through `onChange`. Viewers get
 * the manager in a read-only state (`canEdit: false`) and never see
 * mutation UI, while the active selection (including custom themes)
 * remains identifiable.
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
  /**
   * Consumer-provided theme catalog presented by the ThemePicker and used
   * to resolve `preset` selections. Defaults to the frozen curated
   * catalog.
   */
  providedThemes?: readonly IThemeDefinition[];
  /**
   * Optional host-supplied replacement for the built-in preview sample
   * content. The content still renders under the resolved preview theme.
   */
  renderPreview?: () => React.ReactNode;
}