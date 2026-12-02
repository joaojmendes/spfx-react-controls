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
import { ChevronDownRegular, TagRegular } from "@fluentui/react-icons";
import { TreeControl } from "../TreeControl/TreeControl";
import type { ITreeControlNode } from "../TreeControl/ITreeControlNode";
import {
  useCommonStrings,
  useTaxonomyPickerStrings,
} from "../../hooks/useLocalizationStrings";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import type { ITaxonomyPickerOption } from "./ITaxonomyPickerOption";
import type { ITaxonomyPickerProps } from "./ITaxonomyPickerProps";
import type { ITaxonomyPickerPageItem } from "./ITaxonomyPickerPage";
import { normaliseTermSetId, toTaxonomyPickerTerm } from "./TaxonomyPicker.helpers";
import { useTaxonomyPickerTree } from "./useTaxonomyPickerTree";
import { useTaxonomyPickerStyles } from "./useTaxonomyPickerStyles";

/**
 * SharePoint taxonomy picker.
 *
 * Renders a combobox-like trigger that shows the committed selection as tags
 * (each tag shows the term's full path inside the term set). Opening it reveals
 * a {@link TreeControl} of the hierarchy inside `termSetId` plus explicit
 * **OK** / **Cancel** actions:
 *
 * - Expanding a term loads only that term's children, so the rest of the tree
 *   is never re-fetched or re-rendered.
 * - Selecting inside the tree only updates a *draft*; **OK** commits it and
 *   **Cancel** discards it.
 * - Reopening the picker shows the tree with the committed terms already
 *   checked, so the host can adjust the selection and confirm again.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react`
 * `TaxonomyPicker`. Requires an SPFx context, either through the `context` prop
 * or through `SPFxControlsProvider`.
 */
export const TaxonomyPicker: React.FunctionComponent<ITaxonomyPickerProps> = ({
  context,
  termSetId,
  label,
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
  languageTag,
  loadTerms,
  selectionMode = "single",
  defaultExpandedValues,
  expandedValues: expandedValuesProp,
  onExpandedChange,
  treeIndentSize,
}) => {
  const strings = useTaxonomyPickerStrings();
  const commonStrings = useCommonStrings();
  const styles = useTaxonomyPickerStyles();
  const providedContext = useSPFxContext();
  const resolvedContext = context ?? providedContext;

  const webAbsoluteUrl = useMemo(
    () => resolvedContext?.pageContext.web.absoluteUrl,
    [resolvedContext],
  );

  const resolvedTermSetId = useMemo(() => normaliseTermSetId(termSetId), [termSetId]);

  const [open, setOpen] = useState(false);

  const treeData = useTaxonomyPickerTree({
    context: resolvedContext,
    webAbsoluteUrl,
    termSetId: resolvedTermSetId,
    languageTag,
    pageSize,
    loadTerms,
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

  const termMedia = useMemo(
    () => <TagRegular className={styles.termIcon} aria-hidden />,
    [styles.termIcon],
  );

  /**
   * Uncontrolled selection, used when the host does not pass `selectedOptions`.
   * Keeping it internal lets the tags stay in sync without forcing every host
   * into a controlled setup.
   */
  const [internalSelection, setInternalSelection] = useState<ITaxonomyPickerOption[]>([]);

  const selectedOptions = selectedOptionsProp ?? internalSelection;

  const committedValues = useMemo(
    () => selectedOptions.map((option) => option.value),
    [selectedOptions],
  );

  /**
   * Every term ever seen, keyed by value. Keeps committed tags resolvable after
   * the tree that produced them has been collapsed or unmounted.
   */
  const [knownTerms, setKnownTerms] = useState<ReadonlyMap<string, ITaxonomyPickerOption>>(
    () => new Map<string, ITaxonomyPickerOption>(),
  );

  useEffect(() => {
    setKnownTerms((previous) => {
      let next: Map<string, ITaxonomyPickerOption> | undefined;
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
    (resolved: ITaxonomyPickerOption[]) => {
      if (!selectedOptionsProp) setInternalSelection(resolved);
      onSelectionChange?.(resolved);
      const last = resolved[resolved.length - 1];
      if (last) onSelect?.(toTaxonomyPickerTerm(last));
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
        .map((node) => toTermOption(node, termMedia, resolvedTermSetId))
        .filter((option): option is ITaxonomyPickerOption => option !== undefined);

      if (resolved.length > 0) {
        setKnownTerms((previous) => {
          const next = new Map(previous);
          for (const option of resolved) next.set(option.value, option);
          return next;
        });
      }

      setDraftValues(values);
    },
    [resolvedTermSetId, termMedia],
  );

  const handleConfirm = useCallback(() => {
    const resolved = draftValues
      .map((value) => knownTerms.get(value))
      .filter((option): option is ITaxonomyPickerOption => option !== undefined);

    commitSelection(resolved);
    setOpen(false);
  }, [commitSelection, draftValues, knownTerms]);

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
  const resolvedPlaceholder = placeholder ?? strings.selectTerms ?? strings.placeholder;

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
                    data-term-tag={option.value}
                    size="small"
                    dismissible={!disabled}
                    media={
                      <span className={styles.tagMedia} aria-hidden>
                        <TagRegular />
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

/** Projects a tree node back to the term option shape hosts consume. */
function toTermOption(
  node: ITreeControlNode,
  media: React.ReactNode,
  termSetId: string,
): ITaxonomyPickerOption | undefined {
  const term = node.data as ITaxonomyPickerPageItem | undefined;
  if (!term) return undefined;

  return {
    value: term.id,
    id: term.id,
    text: term.name,
    tagText: term.path,
    name: term.name,
    path: term.path,
    termSetId,
    childrenCount: term.childrenCount,
    isDeprecated: term.isDeprecated,
    isAvailableForTagging: term.isAvailableForTagging,
    lastModifiedDateTime: term.lastModifiedDateTime,
    labels: term.labels,
    secondaryText: term.path,
    media,
  };
}
