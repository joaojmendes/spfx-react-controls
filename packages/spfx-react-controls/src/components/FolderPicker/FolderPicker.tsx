/** @jsxImportSource @emotion/react */
import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Button,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  Spinner,
  Tag,
  TagGroup,
} from "@fluentui/react-components";
import { ChevronDownRegular, FolderRegular } from "@fluentui/react-icons";
import { TreeControl } from "../TreeControl/TreeControl";
import type { ITreeControlNode } from "../TreeControl/ITreeControlNode";
import {
  useCommonStrings,
  useFolderPickerStrings,
} from "../../hooks/useLocalizationStrings";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import type { IFolderPickerOption } from "./IFolderPickerOption";
import type { IFolderPickerProps } from "./IFolderPickerProps";
import type { IFolderPickerPageItem } from "./IFolderPickerPage";
import { toFolderPickerFolder, trimTrailingSlashes } from "./FolderPicker.helpers";
import { useFolderPickerTree } from "./useFolderPickerTree";
import { useFolderPickerStyles } from "./useFolderPickerStyles";

/**
 * SharePoint folder picker.
 *
 * The picker renders a combobox-like trigger that shows the committed
 * selection as tags (each tag shows the folder's full server-relative path).
 * Opening it reveals a {@link TreeControl} of the hierarchy below `rootFolder`
 * plus explicit **OK** / **Cancel** actions:
 *
 * - Expanding a folder loads only that folder's sub-folders, so the rest of the
 *   tree is never re-fetched or re-rendered.
 * - Selecting inside the tree only updates a *draft*; **OK** commits it and
 *   **Cancel** discards it.
 * - Reopening the picker shows the tree with the committed folders already
 *   checked, so the host can adjust the selection and confirm again.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react`
 * `FolderPicker`. Requires an SPFx context, either through the `context` prop
 * or through `SPFxControlsProvider`.
 */
export const FolderPicker: React.FunctionComponent<IFolderPickerProps> = ({
  context,
  label,
  rootFolder,
  siteAbsoluteUrl,
  required = false,
  disabled = false,
  onSelect,
  selectedOptions: selectedOptionsProp,
  onSelectionChange,
  placeholder,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  retryMessage,
  pageSize,
  width,
  className,
  loadFolders,
  selectionMode = "single",
  defaultExpandedValues,
  expandedValues: expandedValuesProp,
  onExpandedChange,
  treeIndentSize,
}) => {
  const strings = useFolderPickerStrings();
  const commonStrings = useCommonStrings();
  const styles = useFolderPickerStyles();
  const providedContext = useSPFxContext();
  const resolvedContext = context ?? providedContext;

  const rootServerRelativeUrl = useMemo(
    () =>
      trimTrailingSlashes(
        rootFolder?.ServerRelativeUrl ??
          (resolvedContext?.pageContext.web.serverRelativeUrl || "/"),
      ),
    [resolvedContext, rootFolder?.ServerRelativeUrl],
  );

  const webAbsoluteUrl = useMemo(
    () => siteAbsoluteUrl ?? resolvedContext?.pageContext.web.absoluteUrl,
    [resolvedContext, siteAbsoluteUrl],
  );

  const [open, setOpen] = useState(false);

  const treeData = useFolderPickerTree({
    context: resolvedContext,
    webAbsoluteUrl,
    rootFolderServerRelativeUrl: rootServerRelativeUrl,
    pageSize,
    loadFolders,
    // The tree only exists while the popover is open, so the root page is
    // requested on first open instead of on mount.
    enabled: open,
  });

  const [internalExpanded, setInternalExpanded] = useState<string[]>(
    () => defaultExpandedValues ?? [],
  );
  const expandedValues = expandedValuesProp ?? internalExpanded;

  const handleExpandedChange = useCallback(
    (values: string[]) => {
      if (expandedValuesProp === undefined) setInternalExpanded(values);
      onExpandedChange?.(values);
    },
    [expandedValuesProp, onExpandedChange],
  );

  const folderMedia = useMemo(
    () => <FolderRegular className={styles.folderIcon} aria-hidden />,
    [styles.folderIcon],
  );

  /**
   * Uncontrolled selection, used when the host does not pass `selectedOptions`.
   * Keeping it internal lets the tags stay in sync without forcing every host
   * into a controlled setup.
   */
  const [internalSelection, setInternalSelection] = useState<IFolderPickerOption[]>([]);

  const selectedOptions = selectedOptionsProp ?? internalSelection;

  const committedValues = useMemo(
    () => selectedOptions.map((option) => option.value),
    [selectedOptions],
  );

  /**
   * Every folder ever seen, keyed by value. Keeps committed tags resolvable
   * after the tree that produced them has been collapsed or unmounted.
   */
  const [knownFolders, setKnownFolders] = useState<ReadonlyMap<string, IFolderPickerOption>>(
    () => new Map<string, IFolderPickerOption>(),
  );

  useEffect(() => {
    setKnownFolders((previous) => {
      let next: Map<string, IFolderPickerOption> | undefined;
      for (const option of selectedOptions) {
        if (previous.has(option.value)) continue;
        next ??= new Map(previous);
        next.set(option.value, option);
      }
      return next ?? previous;
    });
  }, [selectedOptions]);

  /** Selection being edited inside the popover. Only OK commits it. */
  const [draftValues, setDraftValues] = useState<string[]>([]);

  const commitSelection = useCallback(
    (resolved: IFolderPickerOption[]) => {
      if (!selectedOptionsProp) setInternalSelection(resolved);
      onSelectionChange?.(resolved);
      const last = resolved[resolved.length - 1];
      if (last) onSelect?.(toFolderPickerFolder(last));
    },
    [onSelect, onSelectionChange, selectedOptionsProp],
  );

  const handleOpenChange = useCallback(
    (_event: unknown, data: { open: boolean }) => {
      // Every open starts from the committed selection so a previous Cancel
      // never leaks into the next visit.
      if (data.open) setDraftValues(committedValues);
      setOpen(data.open);
    },
    [committedValues],
  );

  const handleDraftSelectionChange = useCallback(
    (values: string[], nodes: ITreeControlNode[]) => {
      const resolved = nodes
        .map((node) => toFolderOption(node, folderMedia, strings))
        .filter((option): option is IFolderPickerOption => option !== undefined);

      if (resolved.length > 0) {
        setKnownFolders((previous) => {
          const next = new Map(previous);
          for (const option of resolved) next.set(option.value, option);
          return next;
        });
      }

      setDraftValues(values);
    },
    [folderMedia, strings],
  );

  const handleConfirm = useCallback(() => {
    const resolved = draftValues
      .map((value) => knownFolders.get(value))
      .filter((option): option is IFolderPickerOption => option !== undefined);

    commitSelection(resolved);
    setOpen(false);
  }, [commitSelection, draftValues, knownFolders]);

  const handleCancel = useCallback(() => {
    setDraftValues(committedValues);
    setOpen(false);
  }, [committedValues]);

  const handleDismiss = useCallback(
    (value: string) => {
      commitSelection(selectedOptions.filter((option) => option.value !== value));
    },
    [commitSelection, selectedOptions],
  );

  const resolvedLabel = required && label ? `${label} *` : label;
  const resolvedPlaceholder = placeholder ?? strings.selectFolders ?? strings.placeholder;

  return (
    <div
      className={`${styles.container} ${className ?? ""}`}
      style={width === undefined ? undefined : { width }}
    >
      {resolvedLabel && (
        <span className={styles.label}>
          {resolvedLabel}
          {required && !label && <span aria-hidden> *</span>}
        </span>
      )}

      <Popover
        open={open}
        onOpenChange={handleOpenChange}
        positioning={{ position: "below", align: "start", matchTargetSize: "width" }}
        trapFocus
      >
        <PopoverTrigger disableButtonEnhancement={false}>
          <div
            className={[
              styles.trigger,
              open ? styles.triggerOpen : "",
              disabled ? styles.triggerDisabled : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-disabled={disabled || undefined}
            aria-haspopup="tree"
          >
            {selectedOptions.length > 0 ? (
              <TagGroup
                className={styles.tagGroup}
                onDismiss={(_event, data) => handleDismiss(data.value)}
              >
                {selectedOptions.map((option) => (
                  <Tag
                    key={option.value}
                    value={option.value}
                    data-folder-tag={option.value}
                    size="small"
                    dismissible={!disabled}
                    media={
                      <span className={styles.tagMedia} aria-hidden>
                        <FolderRegular />
                      </span>
                    }
                    // Keep the tag click from toggling the popover.
                    onClick={(event) => event.stopPropagation()}
                  >
                    {option.tagText ?? option.text}
                  </Tag>
                ))}
              </TagGroup>
            ) : (
              <span className={styles.placeholder}>{resolvedPlaceholder}</span>
            )}

            <ChevronDownRegular
              className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`}
              aria-hidden
            />
          </div>
        </PopoverTrigger>

        <PopoverSurface className={styles.surface}>
          <div className={styles.treeArea}>
            {treeData.isLoading && treeData.nodes.length === 0 ? (
              <div className={styles.status} role="status">
                <Spinner size="tiny" label={loadingMessage ?? strings.searching} />
              </div>
            ) : treeData.error ? (
              <div className={styles.status}>
                <span>{errorMessage ?? treeData.error}</span>
                <Button appearance="secondary" size="small" onClick={treeData.retry}>
                  {retryMessage ?? strings.retry}
                </Button>
              </div>
            ) : (
              <TreeControl
                nodes={treeData.nodes}
                loadChildren={treeData.loadChildren}
                pageSize={pageSize}
                selectionMode={selectionMode}
                selectedValues={draftValues}
                onSelectionChange={handleDraftSelectionChange}
                expandedValues={expandedValues}
                onExpandedChange={handleExpandedChange}
                indentSize={treeIndentSize}
                disabled={disabled}
                loadingMessage={loadingMessage ?? strings.searching}
                loadingMoreMessage={loadingMoreMessage ?? strings.loadingMore}
                retryMessage={retryMessage ?? strings.retry}
                emptyMessage={noResultsMessage ?? strings.noResultsFound}
                ariaLabel={label}
              />
            )}
          </div>

          <div className={styles.footer}>
            <Button appearance="secondary" onClick={handleCancel}>
              {strings.cancel ?? commonStrings.cancel}
            </Button>
            <Button appearance="primary" onClick={handleConfirm}>
              {strings.ok ?? commonStrings.ok}
            </Button>
          </div>
        </PopoverSurface>
      </Popover>
    </div>
  );
};

/** Projects a tree node back to the folder option shape hosts consume. */
function toFolderOption(
  node: ITreeControlNode,
  media: React.ReactNode,
  strings: { itemCount: string; emptyFolder: string },
): IFolderPickerOption | undefined {
  const folder = node.data as IFolderPickerPageItem | undefined;
  if (!folder) return undefined;

  return {
    value: folder.id,
    id: folder.id,
    text: folder.name,
    tagText: folder.serverRelativeUrl,
    name: folder.name,
    serverRelativeUrl: folder.serverRelativeUrl,
    absoluteUrl: folder.absoluteUrl,
    itemCount: folder.itemCount,
    timeLastModified: folder.timeLastModified,
    hasSubFolders: folder.hasSubFolders,
    secondaryText: buildSecondaryText(folder, strings),
    media,
  };
}

/** Builds the secondary line shown under the folder name. */
function buildSecondaryText(
  folder: IFolderPickerPageItem,
  strings: { itemCount: string; emptyFolder: string },
): string | undefined {
  if (typeof folder.itemCount === "number") {
    return folder.itemCount === 0
      ? strings.emptyFolder
      : strings.itemCount.replace("{0}", String(folder.itemCount));
  }
  return folder.timeLastModified;
}
