import * as React from "react";
import { MessageBar, MessageBarBody, Radio, RadioGroup } from "@fluentui/react-components";
import { ThemePicker } from "../ThemePicker/ThemePicker";
import { Stack } from "../Stack/Stack";
import type { IThemeManagerProps } from "./IThemeManagerProps";
import type { ICanvasVariant } from "../ThemeFoundation/ICanvasVariant";
import type { IThemeAppearance } from "../ThemeFoundation/IThemeAppearance";
import { resolveTheme } from "../ThemeFoundation/resolveTheme";
import { useSystemDarkMode } from "../ThemeFoundation/useSystemDarkMode";
import { useThemeManagerStrings } from "../../hooks/useLocalizationStrings";
import { CustomThemeSection } from "./CustomThemeSection";
import { ThemePreview } from "./ThemePreview";
import { useThemeManagerStyles } from "./useThemeManagerStyles";

/**
 * ThemeManager (doc §14.4/§14.5). Fully controlled orchestration component:
 * it owns no persistence and no gallery logic of its own. Theme selection
 * composes the independent ThemePicker; appearance and canvas are small
 * radio selectors; the live preview renders a real SPTECK composition under
 * the SPTECK FluentUIProvider with the resolved theme. Every interaction
 * emits a draft through `onChange`; the host owns Apply/Cancel. Viewers
 * (`canEdit: false`) keep the selection identifiable — including custom
 * themes — without any mutation UI.
 */
export const ThemeManager: React.FC<IThemeManagerProps> = ({
  value,
  canEdit,
  hostTheme,
  hostIsDark,
  onChange,
  previewAppearance,
  providedThemes,
  renderPreview,
}) => {
  const styles = useThemeManagerStyles();
  const strings = useThemeManagerStrings();
  const systemPrefersDark = useSystemDarkMode();

  const appearanceValue: IThemeAppearance =
    previewAppearance ??
    (value.selection.source === "host" ? "host" : value.selection.appearance);

  const resolution = React.useMemo(
    () =>
      resolveTheme({
        configuration: value,
        hostTheme,
        hostIsDark,
        systemPrefersDark,
        ...(providedThemes !== undefined ? { presetCatalog: providedThemes } : {}),
      }),
    [value, hostTheme, hostIsDark, systemPrefersDark, providedThemes],
  );

  // Temporary preview (doc §14.5): resolves an alternative appearance for
  // the preview pane ONLY — the committed selection and the emitted drafts
  // are never touched by it.
  const previewResolution = React.useMemo(() => {
    if (previewAppearance === undefined) return undefined;
    return resolveTheme({
      configuration: {
        ...value,
        selection:
          value.selection.source === "host"
            ? { source: "default", appearance: previewAppearance }
            : { ...value.selection, appearance: previewAppearance },
      },
      hostTheme,
      hostIsDark,
      systemPrefersDark,
      ...(providedThemes !== undefined ? { presetCatalog: providedThemes } : {}),
    });
  }, [value, previewAppearance, hostTheme, hostIsDark, systemPrefersDark, providedThemes]);

  const previewResolutionEffective = previewResolution ?? resolution;
  const previewTheme = previewResolution?.theme ?? resolution.theme;
  const previewCanvasColor = previewResolutionEffective.canvasColor;
  const canvasVariantValue: ICanvasVariant = value.canvasVariant ?? "neutral";

  const changeCanvasVariant = (canvasVariant: ICanvasVariant): void => {
    if (!canEdit) return;
    onChange({ ...value, canvasVariant });
  };

  const changeAppearance = (appearance: IThemeAppearance): void => {
    if (!canEdit) return;
    const selection = value.selection;
    if (selection.source === "host") {
      // Appearance only applies to branded selections; switching to an
      // appearance keeps the current brand (host palette has no variants).
      onChange({ ...value, selection: { source: "default", appearance } });
      return;
    }
    onChange({ ...value, selection: { ...selection, appearance } });
  };

  return (
    <div className={styles.root} data-theme-manager="">
      {!canEdit && (
        <MessageBar intent="info">
          <MessageBarBody>{strings.readOnlyNotice}</MessageBarBody>
        </MessageBar>
      )}

      <Stack direction="horizontal" gap="m" wrap className={styles.toolbar}>
        <Stack direction="vertical" gap="xs">
          <span className={styles.sectionLabel}>{strings.appearance}</span>
          <RadioGroup
            value={appearanceValue}
            onChange={(_, data) => changeAppearance(data.value as IThemeAppearance)}
            disabled={!canEdit}
            aria-label={strings.appearanceAriaLabel}
          >
            <Radio value="light" label={strings.appearanceLight} />
            <Radio value="dark" label={strings.appearanceDark} />
            <Radio value="system" label={strings.appearanceSystem} />
            <Radio value="host" label={strings.appearanceHost} />
          </RadioGroup>
        </Stack>
        <Stack direction="vertical" gap="xs">
          <span className={styles.sectionLabel}>{strings.canvas}</span>
          {/* The host palette has no brand variants of its own. */}
          <RadioGroup
            value={canvasVariantValue}
            onChange={(_, data) => changeCanvasVariant(data.value as ICanvasVariant)}
            disabled={!canEdit || value.selection.source === "host"}
            aria-label={strings.canvasAriaLabel}
          >
            <Radio value="neutral" label={strings.canvasNeutral} />
            <Radio value="brand" label={strings.canvasBrand} />
          </RadioGroup>
        </Stack>
      </Stack>

      {resolution.warning !== undefined && (
        <MessageBar intent="warning">
          <MessageBarBody>{resolution.warning}</MessageBarBody>
        </MessageBar>
      )}

      <Stack direction="vertical" gap="xs">
        <span className={styles.sectionLabel}>{strings.theme}</span>
        <ThemePicker
          value={value.selection}
          onChange={(selection) => {
            if (!canEdit || selection === undefined) return;
            onChange({ ...value, selection });
          }}
          providedThemes={providedThemes}
          customThemes={value.customThemes}
          disabled={!canEdit}
          width="100%"
          ariaLabel={strings.themePickerAriaLabel}
        />
      </Stack>

      {/* T3 authoring: editors create, duplicate, delete, import and export
          custom themes; every mutation emits a draft via onChange. */}
      {canEdit && <CustomThemeSection value={value} onChange={onChange} />}

      <Stack direction="vertical" gap="xs">
        <span className={styles.sectionLabel}>{strings.preview}</span>
        {previewAppearance !== undefined && (
          <MessageBar intent="info">
            <MessageBarBody>{strings.previewingAppearance}</MessageBarBody>
          </MessageBar>
        )}
        <ThemePreview
          theme={previewTheme}
          canvasColor={previewCanvasColor}
          invertedCanvas={canvasVariantValue === "brand"}
        >
          {renderPreview?.()}
        </ThemePreview>
      </Stack>
    </div>
  );
};