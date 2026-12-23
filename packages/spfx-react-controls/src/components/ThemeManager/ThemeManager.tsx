import * as React from "react";
import {
  Badge,
  Link,
  Button,
  FluentProvider,
  Input,
  Radio,
  RadioGroup,
  Text,
  tokens,
} from "@fluentui/react-components";
import { CustomThemeSection } from "./CustomThemeSection";
import { DetailsList } from "../DetailsList/DetailsList";
import type { IColumn } from "../DetailsList/DetailsList.types";
import { ItemPicker } from "../ItemPicker/ItemPicker";
import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import type { IThemeManagerProps } from "./IThemeManagerProps";
import type { ICanvasVariant } from "./ICanvasVariant";
import type { IThemeAppearance } from "./IThemeAppearance";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import { THEME_MANAGER_PRESETS } from "./themeRamp";
import { resolveTheme } from "./resolveTheme";
import { useSystemDarkMode } from "./useSystemDarkMode";
import { useThemeManagerStyles } from "./useThemeManagerStyles";

const APPEARANCE_OPTIONS: readonly { value: IThemeAppearance; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
  { value: "host", label: "Follow host" },
];

const CANVAS_OPTIONS: readonly { value: ICanvasVariant; label: string }[] = [
  { value: "neutral", label: "Neutral" },
  { value: "brand", label: "Inverted (brand canvas)" },
];

/** Static demo rows for the preview DetailsList (theme-proofing sample). */
interface IPreviewRow {
  key: string;
  name: string;
  owner: string;
  status: "Active" | "Paused";
}

const PREVIEW_ROWS: readonly IPreviewRow[] = [
  { key: "1", name: "Onboarding plan", owner: "HR Team", status: "Active" },
  { key: "2", name: "Benefits guide", owner: "People Ops", status: "Active" },
  { key: "3", name: "Archive 2025", owner: "IT", status: "Paused" },
];

const PREVIEW_COLUMNS: readonly IColumn<IPreviewRow>[] = [
  { key: "name", name: "Document", fieldName: "name", minWidth: 120, isRowHeader: true },
  { key: "owner", name: "Owner", fieldName: "owner", minWidth: 90 },
  {
    key: "status",
    name: "Status",
    minWidth: 90,
    onRender: (item) => (
      <Badge appearance="tint" color={item.status === "Active" ? "success" : "informative"} >
        {item.status}
      </Badge>
    ),
  },
];

const PREVIEW_PICKER_OPTIONS: IItemPickerOption[] = [
  { value: "doc-1", text: "Onboarding plan" },
  { value: "doc-2", text: "Benefits guide" },
  { value: "doc-3", text: "Archive 2025" },
];

interface IGalleryOption {
  key: string;
  label: string;
  swatchColors: readonly string[];
  select: (current: IThemeConfiguration) => IThemeConfiguration;
  isSelected: (current: IThemeConfiguration) => boolean;
}

const withAppearance = (
  configuration: IThemeConfiguration,
  source: "default" | "preset",
  themeId: string | undefined,
): IThemeConfiguration => ({
  ...configuration,
  selection:
    source === "default"
      ? { source: "default", appearance: configuration.selection.source === "host" ? "light" : configuration.selection.appearance }
      : { source, themeId: themeId ?? "", appearance: configuration.selection.source === "host" ? "light" : configuration.selection.appearance },
});

const buildGalleryOptions = (): readonly IGalleryOption[] => [
  {
    key: "host",
    label: "Follow SharePoint",
    swatchColors: [tokens.colorBrandBackground, tokens.colorNeutralBackground1, tokens.colorNeutralBackground6],
    select: (current) => ({ ...current, selection: { source: "host" } }),
    isSelected: (current) => current.selection.source === "host",
  },
  {
    key: "fluent-light",
    label: "Fluent Light",
    swatchColors: [tokens.colorBrandBackground, tokens.colorNeutralStroke1, tokens.colorNeutralBackground1],
    select: (current) => withAppearance(current, "default", undefined),
    isSelected: (current) => current.selection.source === "default",
  },
  ...THEME_MANAGER_PRESETS.map<IGalleryOption>((preset) => ({
    key: `preset-${preset.id}`,
    label: preset.name,
    swatchColors: [
      preset.brandRamp[80],
      preset.brandRamp[60],
      preset.surfaces?.lightCanvas ?? preset.brandRamp[140],
      preset.surfaces?.darkCanvas ?? preset.brandRamp[20],
    ],
    select: (current) => withAppearance(current, "preset", preset.id),
    isSelected: (current) =>
      current.selection.source === "preset" && current.selection.themeId === preset.id,
  })),
];

const GALLERY_OPTIONS = buildGalleryOptions();

/**
 * Curated theme gallery with a live preview (doc §14.5, T2). Fully
 * controlled: every interaction emits a draft through `onChange`; the host
 * owns Save/Cancel. The preview renders a real component composition under
 * a nested provider with the resolved theme — never a static image.
 */
export const ThemeManager: React.FC<IThemeManagerProps> = ({
  value,
  canEdit,
  hostTheme,
  hostIsDark,
  onChange,
  previewAppearance,
}) => {
  const styles = useThemeManagerStyles();
  const systemPrefersDark = useSystemDarkMode();
  const [options] = React.useState<readonly IGalleryOption[]>(GALLERY_OPTIONS);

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
      }),
    [value, hostTheme, hostIsDark, systemPrefersDark],
  );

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
    });
  }, [value, previewAppearance, hostTheme, hostIsDark, systemPrefersDark]);

  const previewResolutionEffective = previewResolution ?? resolution;
  const previewTheme = previewResolution?.theme ?? resolution.theme;
  const previewCanvasColor = previewResolutionEffective.canvasColor;
  const canvasVariantValue: ICanvasVariant = value.canvasVariant ?? "neutral";

  const selectOption = (option: IGalleryOption): void => {
    if (!canEdit) return;
    onChange(option.select(value));
  };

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
      <div className={styles.toolbar}>
        <Text className={styles.sectionLabel} as="span">
          Appearance
        </Text>
        <RadioGroup
          value={appearanceValue}
          onChange={(_, data) => changeAppearance(data.value as IThemeAppearance)}
          disabled={!canEdit}
          aria-label="Theme appearance"
        >
          {APPEARANCE_OPTIONS.map((option) => (
            <Radio key={option.value} value={option.value} label={option.label} />
          ))}
        </RadioGroup>
        <Text className={styles.sectionLabel} as="span">
          Canvas
        </Text>
        {/* The host palette has no brand variants of its own. */}
        <RadioGroup
          value={canvasVariantValue}
          onChange={(_, data) => changeCanvasVariant(data.value as ICanvasVariant)}
          disabled={!canEdit || value.selection.source === "host"}
          aria-label="Canvas variant"
        >
          {CANVAS_OPTIONS.map((option) => (
            <Radio key={option.value} value={option.value} label={option.label} />
          ))}
        </RadioGroup>
      </div>

      {resolution.warning !== undefined && (
        <Text className={styles.warning} role="status">
          {resolution.warning}
        </Text>
      )}

      <Text className={styles.sectionLabel} as="span">
        Theme
      </Text>
      <div className={styles.gallery} role="group" aria-label="Theme gallery">
        {options.map((option) => {
          const selected = option.isSelected(value);
          return (
            <button
              key={option.key}
              type="button"
              className={selected ? `${styles.card} ${styles.cardSelected}` : styles.card}
              aria-pressed={selected}
              disabled={!canEdit}
              onClick={() => selectOption(option)}
            >
              <Text className={styles.cardName}>{option.label}</Text>
              <span className={styles.swatches} aria-hidden="true">
                {option.swatchColors.map((color, index) => (
                  <span key={index} className={styles.swatch} style={{ background: color }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {/* T3 authoring: editors create, edit, duplicate, delete, import and
          export custom palettes; every mutation emits a draft via onChange. */}
      {canEdit && <CustomThemeSection value={value} onChange={onChange} />}

      <Text className={styles.sectionLabel} as="span">
        Preview
      </Text>
      {/* Live preview under a nested provider: real tokens, no remount of
          the host tree, portals included via the provider target document. */}
      <FluentProvider
        theme={previewTheme}
        className={styles.previewPane}
        style={previewCanvasColor === undefined ? undefined : { background: previewCanvasColor }}
        data-theme-manager-preview=""
      >
        {/* SharePoint inverted behavior: with the brand canvas variant the
            resolved theme already adapts every control (white text, blended
            surfaces), so the card blends into the canvas; otherwise it stays
            a neutral card on the muted canvas. */}
        <div
          className={
            canvasVariantValue === "brand"
              ? styles.previewCardOnCanvas
              : styles.previewCard
          }
        >
          <Text weight="semibold">Sample heading</Text>
          <Text>
            Body text rendered with the resolved theme.{" "}
            {/* Fluent Link styles the link with the nested provider's
                brand tokens; a plain <a> would keep the browser default. */}
            <Link href="#preview-link">A sample link</Link> follows brand tokens.
          </Text>
          <div style={{ display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" }}>
            <Button appearance="primary">Primary</Button>
            <Button>Secondary</Button>
            <Button disabled>Disabled</Button>
          </div>
          <Input placeholder="Sample input" aria-label="Sample input" />
          {/* More real controls so the inversion can be verified across the
              catalog: badges, a DetailsList table and an ItemPicker, all
              reading their colors from the resolved theme. */}
          <div style={{ display: "flex", gap: tokens.spacingHorizontalS, flexWrap: "wrap" }}>
            <Badge appearance="tint" color="success">Active</Badge>
            <Badge appearance="tint" color="informative">Info</Badge>
            <Badge appearance="tint" color="severe">Critical</Badge>
            <Badge appearance="filled" color="brand">Brand</Badge>
          </div>
          <DetailsList
            items={PREVIEW_ROWS}
            columns={PREVIEW_COLUMNS}
            height={140}
            isHeaderVisible
          />
          <ItemPicker
            options={PREVIEW_PICKER_OPTIONS}
            maxSelectedOptions={2}
            placeholder="Pick documents…"
            ariaLabel="Preview document picker"
            width={280}
          />
        </div>
      </FluentProvider>
    </div>
  );
};