import * as React from "react";
import {
  Button,
  MessageBar,
  MessageBarBody,
} from "@fluentui/react-components";
import {
  Dismiss20Regular,
  Add20Regular,
  Delete20Regular,
  ArrowDownloadRegular,
  ArrowUploadRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack/Stack";
import { RenderDialog } from "../RenderDialog/RenderDialog";
import { ThemePicker } from "../ThemePicker/ThemePicker";
import type { IThemeConfiguration } from "../ThemeFoundation/IThemeConfiguration";
import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";
import { THEME_MANAGER_PRESETS } from "../ThemeFoundation/themeRamp";
import { duplicateTheme } from "../ThemeFoundation/duplicateTheme";
import {
  THEME_MANAGER_MAX_CUSTOM_THEMES,
  THEME_MANAGER_MAX_IMPORT_BYTES,
} from "../ThemeFoundation/themeFoundation.constants";
import { importThemeDocument } from "../ThemeFoundation/themeDocumentTransfer";
import { exportThemeDocument } from "../ThemeFoundation/themeDocumentTransfer";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";
import { useThemeManagerStrings } from "../../hooks/useLocalizationStrings";
import type { ICustomThemeSectionProps } from "./ICustomThemeSectionProps";
import { NewThemeDialog } from "./NewThemeDialog";
import { useCustomThemeSectionStyles } from "./useCustomThemeSectionStyles";

/** Reads a File as text; resolves `undefined` on read failures. */
const readFileText = (file: File): Promise<string | undefined> =>
  file.text().catch(() => undefined);

const swatchColors = (definition: IThemeDefinition): readonly string[] => [
  definition.brandRamp[80],
  definition.brandRamp[60],
  definition.surfaces?.lightCanvas ?? definition.brandRamp[140],
  definition.surfaces?.darkCanvas ?? definition.brandRamp[20],
];

/** Appends `-imported`, `-imported-2`, … until the id is free and bounded. */
const resolveImportId = (
  sourceId: string,
  takenIds: readonly string[],
): string | undefined => {
  if (!takenIds.includes(sourceId)) return sourceId;
  for (let suffix = 2; suffix <= 999; suffix += 1) {
    const candidate = `${sourceId}-imported-${suffix}`;
    if (candidate.length <= 64 && !takenIds.includes(candidate)) return candidate;
  }
  return undefined;
};

/**
 * Custom theme management section (doc §14.5, T3). Fully controlled —
 * every mutation emits a new draft through `onChange`; the host owns
 * Apply/Cancel. Import distinguishes merging reusable custom themes (never
 * touching the application id, selection or existing themes) from the
 * explicit, confirmed restoration of a full configuration; duplication
 * preserves the exact ramp; deleting the active theme requires an explicit
 * replacement decision.
 */
export const CustomThemeSection: React.FC<ICustomThemeSectionProps> = ({
  value,
  onChange,
}) => {
  const styles = useCustomThemeSectionStyles();
  const strings = useThemeManagerStrings();
  const common = useCommonStrings();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [info, setInfo] = React.useState<string | undefined>(undefined);
  const [newThemeOpen, setNewThemeOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<IThemeDefinition | undefined>(
    undefined,
  );
  const [pendingImport, setPendingImport] = React.useState<IThemeConfiguration | undefined>(
    undefined,
  );

  const customThemes = value.customThemes;
  const atLimit = customThemes.length >= THEME_MANAGER_MAX_CUSTOM_THEMES;
  const isActive = (definition: IThemeDefinition): boolean =>
    value.selection.source === "custom" && value.selection.themeId === definition.id;

  /** Emits a draft with the given custom-theme list (limit enforced). */
  const emitCustomThemes = (next: readonly IThemeDefinition[]): void => {
    if (next.length > THEME_MANAGER_MAX_CUSTOM_THEMES) {
      setError(strings.customThemeLimit);
      return;
    }
    onChange({ ...value, customThemes: Object.freeze([...next]) });
  };

  const duplicate = (definition: IThemeDefinition): void => {
    if (atLimit) {
      setError(strings.customThemeLimit);
      return;
    }
    // Doc §14.5: the duplicate preserves the exact ramp and surfaces —
    // only the id and name change.
    const takenIds = [
      ...customThemes.map((item) => item.id),
      ...THEME_MANAGER_PRESETS.map((preset) => preset.id),
    ];
    const result = duplicateTheme(definition, takenIds);
    if (result.definition === undefined) {
      setError(result.error ?? strings.importFailed);
      return;
    }
    setError(undefined);
    emitCustomThemes([...customThemes, result.definition]);
  };

  /** Deletes `definition`; the ACTIVE theme needs an explicit replacement. */
  const remove = (definition: IThemeDefinition): void => {
    const next = customThemes.filter((item) => item.id !== definition.id);
    let nextValue: IThemeConfiguration = { ...value, customThemes: Object.freeze(next) };
    if (isActive(definition)) {
      // Doc §14.5: never silently re-theme — the confirmed dialog states
      // the Fluent-default replacement as part of the same draft.
      nextValue = {
        ...nextValue,
        selection: { source: "default", appearance: "light" },
      };
    }
    onChange(nextValue);
    setDeleteTarget(undefined);
    setInfo(undefined);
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

  /** Merges imported definitions, importing collisions as copies. */
  const mergeImportedThemes = (imported: IThemeConfiguration): void => {
    const takenIds = [
      ...customThemes.map((item) => item.id),
      ...THEME_MANAGER_PRESETS.map((preset) => preset.id),
    ];
    const merged = [...customThemes];
    let copied = 0;
    for (const definition of imported.customThemes) {
      const id = resolveImportId(definition.id, takenIds);
      if (id === undefined || merged.length >= THEME_MANAGER_MAX_CUSTOM_THEMES) {
        setError(strings.customThemeLimit);
        setPendingImport(undefined);
        return;
      }
      takenIds.push(id);
      if (id !== definition.id) copied += 1;
      merged.push(
        id === definition.id
          ? definition
          : Object.freeze({ ...definition, id, name: `${definition.name} (imported)` }),
      );
    }
    setError(undefined);
    setInfo(
      `${strings.importThemesAdded.replace("{0}", String(imported.customThemes.length))}` +
        (copied > 0
          ? ` ${strings.importThemesAsCopies.replace("{0}", String(copied))}`
          : ""),
    );
    onChange({ ...value, customThemes: Object.freeze(merged) });
    setPendingImport(undefined);
  };

  const onImportFile = async (file: File): Promise<void> => {
    setInfo(undefined);
    // Enforce the byte limit before reading the file content.
    if (file.size > THEME_MANAGER_MAX_IMPORT_BYTES) {
      setError(
        strings.importFailed +
          ` (${THEME_MANAGER_MAX_IMPORT_BYTES / 1024} KiB)`,
      );
      return;
    }
    const text = await readFileText(file);
    if (text === undefined) {
      setError(strings.importFailed);
      return;
    }
    const result = importThemeDocument(text);
    if (result.configuration === undefined) {
      setError(result.error ?? strings.importFailed);
      return;
    }
    setError(undefined);
    // A single-definition file merges directly; a full configuration asks
    // the user to choose between merging themes and restoring everything
    // (doc §14.5: importing must never silently overwrite the application
    // identity, settings, selection or existing themes).
    if (result.configuration.customThemes.length === 0) {
      setError(strings.importFailed);
      return;
    }
    if (result.configuration.customThemes.length === 1) {
      mergeImportedThemes(result.configuration);
      return;
    }
    setPendingImport(result.configuration);
  };

  const restoreFullConfiguration = (): void => {
    if (pendingImport === undefined) return;
    // Explicit, confirmed replacement of the whole draft (application id,
    // selection and custom themes included) — doc §14.5.
    onChange(pendingImport);
    setPendingImport(undefined);
  };

  return (
    <section className={styles.root} data-theme-manager-custom-section="" aria-label={strings.customThemes}>
      <span className={styles.sectionTitle}>{strings.customThemes}</span>

      <Stack direction="horizontal" gap="s" wrap>
        <Button
          icon={<Add20Regular />}
          onClick={() => setNewThemeOpen(true)}
          disabled={atLimit}
        >
          {strings.newTheme}
        </Button>
        <Button icon={<ArrowUploadRegular />} onClick={() => fileInputRef.current?.click()}>
          {strings.importLabel}
        </Button>
        <Button icon={<ArrowDownloadRegular />} onClick={exportDocument}>
          {strings.exportLabel}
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
      </Stack>

      {error !== undefined && (
        <MessageBar intent="error">
          <MessageBarBody>{error}</MessageBarBody>
        </MessageBar>
      )}
      {info !== undefined && (
        <MessageBar intent="success">
          <MessageBarBody>{info}</MessageBarBody>
        </MessageBar>
      )}
      {atLimit && (
        <MessageBar intent="warning">
          <MessageBarBody>{strings.customThemeLimit}</MessageBarBody>
        </MessageBar>
      )}

      {customThemes.length > 0 && (
        <div className={styles.list} role="group" aria-label={strings.customThemesListLabel}>
          {customThemes.map((definition) => {
            const selected = isActive(definition);
            return (
              <div
                key={definition.id}
                className={selected ? `${styles.row} ${styles.rowSelected}` : styles.row}
              >
                <Button
                  aria-pressed={selected}
                  onClick={() => select(definition)}
                  className={styles.rowSelectButton}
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
                    aria-label={strings.duplicateAriaLabel.replace("{0}", definition.name)}
                    onClick={() => duplicate(definition)}
                    disabled={atLimit}
                  />
                  <Button
                    appearance="subtle"
                    icon={<Delete20Regular />}
                    aria-label={strings.deleteAriaLabel.replace("{0}", definition.name)}
                    onClick={() => setDeleteTarget(definition)}
                  />
                </span>
              </div>
            );
          })}
        </div>
      )}

      <NewThemeDialog
        open={newThemeOpen}
        onClose={() => setNewThemeOpen(false)}
        existingThemes={[...customThemes, ...THEME_MANAGER_PRESETS]}
        onCreate={(definition) => emitCustomThemes([...customThemes, definition])}
      />

      {/* Delete confirmation (doc §14.5): the active theme requires an
          explicit, understandable replacement decision. */}
      <RenderDialog
        isOpen={deleteTarget !== undefined}
        dialogTitle={
          deleteTarget !== undefined
            ? strings.deleteTitle.replace("{0}", deleteTarget.name)
            : undefined
        }
        onDismiss={() => setDeleteTarget(undefined)}
        dialogActions={
          <>
            <Button onClick={() => setDeleteTarget(undefined)}>{common.cancel}</Button>
            <Button
              appearance="primary"
              icon={<Dismiss20Regular />}
              onClick={() => {
                if (deleteTarget !== undefined) remove(deleteTarget);
              }}
            >
              {strings.deleteConfirm}
            </Button>
          </>
        }
      >
        <Stack direction="vertical" gap="s">
          <span>
            {deleteTarget !== undefined && isActive(deleteTarget)
              ? strings.deleteActiveBody
              : strings.deleteInactiveBody}
          </span>
          {deleteTarget !== undefined && isActive(deleteTarget) && (
            /* Replacement picker: choosing another theme here is part of
               the same draft, satisfying the active-theme deletion rule.
               Once a replacement is chosen the confirmation switches to
               the (now inactive) deletion body. */
            <ThemePicker
              onChange={(selection) => {
                if (selection === undefined) return;
                onChange({ ...value, selection });
              }}
              customThemes={customThemes.filter((item) => item.id !== deleteTarget.id)}
              width="100%"
            />
          )}
        </Stack>
      </RenderDialog>

      {/* Import decision dialog (doc §14.5): merging themes never touches
          the application identity; full restore is explicit and confirmed. */}
      <RenderDialog
        isOpen={pendingImport !== undefined}
        dialogTitle={strings.importTitle}
        onDismiss={() => setPendingImport(undefined)}
        dialogActions={
          <>
            <Button onClick={() => setPendingImport(undefined)}>{common.cancel}</Button>
            <Button onClick={() => { if (pendingImport !== undefined) mergeImportedThemes(pendingImport); }}>
              {strings.importThemes}
            </Button>
            <Button appearance="primary" onClick={restoreFullConfiguration}>
              {strings.restoreFullConfiguration}
            </Button>
          </>
        }
      >
        <Stack direction="vertical" gap="s">
          <span>{strings.importFullDocumentDescription}</span>
          <span>{strings.restoreConfirmation}</span>
        </Stack>
      </RenderDialog>
    </section>
  );
};