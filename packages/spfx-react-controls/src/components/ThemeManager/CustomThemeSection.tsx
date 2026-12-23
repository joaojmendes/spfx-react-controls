import * as React from "react";
import {
  Button,
  Dialog,
  DialogSurface,
  DialogBody,
  DialogContent,
  DialogTitle,
  DialogActions,
  DialogTrigger,
  MessageBar,
  MessageBarBody,
  Text,
} from "@fluentui/react-components";
import {
  Dismiss20Regular,
  Add20Regular,
  Delete20Regular,
  ArrowDownloadRegular,
  ArrowUploadRegular,
} from "@fluentui/react-icons";
import type { ICustomThemeSectionProps } from "./ICustomThemeSectionProps";
import type { IThemeDefinition } from "./IThemeDefinition";
import { THEME_MANAGER_MAX_CUSTOM_THEMES } from "./ThemeManager.constants";
import { createCustomTheme } from "./createCustomTheme";
import { exportThemeDocument, importThemeDocument } from "./themeDocumentTransfer";
import { useCustomThemeSectionStyles } from "./useCustomThemeSectionStyles";

/**
 * Fluent UI Theme Designer (Fluent 2 storybook). The supported way to
 * author a complete brand ramp: the user designs there and brings the
 * resulting palette into the app through the JSON import.
 */
const THEME_DESIGNER_URL =
  "https://storybooks.fluentui.dev/react/?path=/docs/theme-theme-designer--docs";

const swatchColors = (definition: IThemeDefinition): readonly string[] => [
  definition.brandRamp[80],
  definition.brandRamp[60],
  definition.surfaces?.lightCanvas ?? definition.brandRamp[140],
  definition.surfaces?.darkCanvas ?? definition.brandRamp[20],
];

/**
 * Custom theme management section (doc §14.5, T3): themes are authored in
 * the external Fluent UI Theme Designer (linked here) and brought in via
 * the JSON import; the section lists, selects, duplicates, deletes and
 * exports the stored custom themes. Fully controlled — every mutation
 * emits a new draft through `onChange`; the host owns Apply/Cancel.
 */
export const CustomThemeSection: React.FC<ICustomThemeSectionProps> = ({
  value,
  onChange,
}) => {
  const styles = useCustomThemeSectionStyles();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = React.useState<IThemeDefinition | undefined>(
    undefined,
  );

  const customThemes = value.customThemes;
  const atLimit = customThemes.length >= THEME_MANAGER_MAX_CUSTOM_THEMES;

  const duplicate = (definition: IThemeDefinition): void => {
    if (atLimit) return;
    let suffix = 2;
    let id = `${definition.id}-copy`;
    while (customThemes.some((item) => item.id === id)) {
      id = `${definition.id}-copy-${suffix}`;
      suffix += 1;
    }
    const result = createCustomTheme(
      {
        id,
        name: `${definition.name} copy`,
        primary: definition.brandRamp[80],
        ...(definition.surfaces?.lightCanvas !== undefined
          ? { lightCanvas: definition.surfaces.lightCanvas }
          : {}),
        ...(definition.surfaces?.darkCanvas !== undefined
          ? { darkCanvas: definition.surfaces.darkCanvas }
          : {}),
      },
      customThemes,
    );
    if (result.definition === undefined) {
      setError(result.error ?? "The theme could not be duplicated.");
      return;
    }
    setError(undefined);
    onChange({ ...value, customThemes: [...customThemes, result.definition] });
  };

  const remove = (definition: IThemeDefinition): void => {
    const next = customThemes.filter((item) => item.id !== definition.id);
    const selection =
      value.selection.source === "custom" && value.selection.themeId === definition.id
        ? { source: "default" as const, appearance: "light" as const }
        : value.selection;
    onChange({ ...value, customThemes: next, selection });
    setDeleteTarget(undefined);
  };

  const select = (definition: IThemeDefinition): void => {
    onChange({
      ...value,
      selection: {
        source: "custom",
        themeId: definition.id,
        appearance:
          value.selection.source === "host" ? "light" : value.selection.appearance,
      },
    });
  };

  const exportDocument = (): void => {
    const blob = new Blob([exportThemeDocument(value)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${value.applicationId || "theme"}-theme.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const onImportFile = async (file: File): Promise<void> => {
    const text = await file.text();
    const result = importThemeDocument(text);
    if (result.configuration !== undefined) {
      setError(undefined);
      onChange(result.configuration);
    } else {
      setError(result.error ?? "The theme file could not be imported.");
    }
  };

  return (
    <section className={styles.root} data-theme-manager-custom-section="" aria-label="Custom themes">
      <Text as="span" weight="semibold">
        Custom themes
      </Text>

      <div className={styles.toolbar}>
        <Button
          as="a"
          href={THEME_DESIGNER_URL}
          target="_blank"
          rel="noopener noreferrer"
          icon={<Add20Regular />}
        >
          New theme
        </Button>
        <Button icon={<ArrowUploadRegular />} onClick={() => fileInputRef.current?.click()}>
          Import
        </Button>
        <Button icon={<ArrowDownloadRegular />} onClick={exportDocument}>
          Export
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          hidden
          aria-hidden="true"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file !== undefined) void onImportFile(file);
          }}
        />
      </div>

      {error !== undefined && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}

      {customThemes.length > 0 && (
        <div className={styles.list} role="group" aria-label="Created themes">
          {customThemes.map((definition) => {
            const selected =
              value.selection.source === "custom" && value.selection.themeId === definition.id;
            return (
              <div
                key={definition.id}
                className={selected ? `${styles.row} ${styles.rowSelected}` : styles.row}
              >
                <Button
                  aria-pressed={selected}
                  onClick={() => select(definition)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    flex: 1,
                    justifyContent: "flex-start",
                    minWidth: 0,
                  }}
                >
                  <span className={styles.swatches} aria-hidden="true">
                    {swatchColors(definition).map((color, index) => (
                      <span key={index} className={styles.swatch} style={{ background: color }} />
                    ))}
                  </span>
                  <span className={styles.rowName}>{definition.name}</span>
                </Button>
                <span className={styles.rowActions}>
                  <Button
                    appearance="subtle"
                    icon={<Add20Regular />}
                    aria-label={`Duplicate ${definition.name}`}
                    onClick={() => duplicate(definition)}
                    disabled={atLimit}
                  />
                  <Button
                    appearance="subtle"
                    icon={<Delete20Regular />}
                    aria-label={`Delete ${definition.name}`}
                    onClick={() => setDeleteTarget(definition)}
                  />
                </span>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={deleteTarget !== undefined} onOpenChange={(_, data) => { if (!data.open) setDeleteTarget(undefined); }}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>Delete "{deleteTarget?.name}"?</DialogTitle>
            <DialogContent>
              The theme is removed from this document. Pages already using it fall back to the
              Fluent default until another theme is selected.
            </DialogContent>
            <DialogActions>
              <DialogTrigger disableButtonEnhancement>
                <Button>Cancel</Button>
              </DialogTrigger>
              <Button
                appearance="primary"
                icon={<Dismiss20Regular />}
                onClick={() => { if (deleteTarget !== undefined) remove(deleteTarget); }}
              >
                Delete
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </section>
  );
};