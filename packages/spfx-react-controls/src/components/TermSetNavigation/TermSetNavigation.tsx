import * as React from "react";
import {
  Button,
  FluentProvider,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
} from "@fluentui/react-components";
import { TagRegular } from "@fluentui/react-icons";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import { resolveSharePointTheme } from "../../spfx/resolveSharePointTheme";
import { useTaxonomyPickerStrings } from "../../hooks/useLocalizationStrings";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { TreeControl } from "../TreeControl";
import type {
  ITreeControlChildrenPage,
  ITreeControlNode,
  ITreeControlNodeActionsContext,
} from "../TreeControl";
import { normaliseTermSetId, useTaxonomyPickerTree } from "../TaxonomyPicker";
import type {
  ITermSetNavigationProps,
  TermSetNavigationTerm,
} from "./ITermSetNavigationProps";
import { TermSetNavigationActions } from "./TermSetNavigationActions";
import {
  getTermSetNavigationActionLabel,
  getTermSetNavigationTerm,
} from "./termSetNavigationUtils";
import { useTermSetNavigationStyles } from "./useTermSetNavigationStyles";

const DEFAULT_PAGE_SIZE = 25;
const DEFAULT_MAX_HEIGHT = 480;

const decorateTermNode = (
  node: ITreeControlNode,
  termIcon: React.ReactNode,
): ITreeControlNode => ({
  ...node,
  media: node.media ?? termIcon,
});

/**
 * Lazy term-set navigation with selection and per-term action callbacks.
 *
 * The component owns the term-store data source and composes {@link TreeControl}
 * for hierarchy, expansion, selection and paging. Context actions use Fluent UI
 * 9 menus and can consume React icons or legacy icon-name definitions.
 */
export const TermSetNavigation: React.FC<ITermSetNavigationProps> = ({
  context,
  themeVariant,
  termSetId,
  showContextMenu = false,
  contextMenuItems = [],
  onSelected,
  onSelectedTermAction,
  selectedTermId,
  defaultSelectedTermId,
  defaultExpandedValues,
  expandedValues: expandedValuesProp,
  onExpandedChange,
  languageTag,
  pageSize = DEFAULT_PAGE_SIZE,
  maxHeight = DEFAULT_MAX_HEIGHT,
  width = "100%",
  label,
  ariaLabel,
  contextMenuAriaLabel,
  noResultsMessage,
  loadingMessage,
  loadingMoreMessage,
  errorMessage,
  retryMessage,
  disabled = false,
  loadTerms,
  className,
  style,
}) => {
  const strings = useTaxonomyPickerStrings();
  const styles = useTermSetNavigationStyles();
  const providedContext = useSPFxContext();
  const resolvedContext = context ?? providedContext;
  const resolvedTermSetId = React.useMemo(
    () => normaliseTermSetId(termSetId),
    [termSetId],
  );
  const webAbsoluteUrl = resolvedContext?.pageContext.web.absoluteUrl;

  const termIcon = React.useMemo(
    () => <TagRegular className={styles.termIcon} aria-hidden />,
    [styles.termIcon],
  );

  const treeData = useTaxonomyPickerTree({
    context: resolvedContext,
    webAbsoluteUrl,
    termSetId: resolvedTermSetId,
    languageTag,
    pageSize,
    loadTerms,
    enabled: Boolean(resolvedTermSetId),
  });

  const nodes = React.useMemo(
    () => treeData.nodes.map((node) => decorateTermNode(node, termIcon)),
    [termIcon, treeData.nodes],
  );

  const loadChildren = React.useCallback(
    async (
      node: ITreeControlNode,
      skip: number,
      top: number,
    ): Promise<ITreeControlChildrenPage> => {
      const page = await treeData.loadChildren(node, skip, top);
      return {
        ...page,
        nodes: page.nodes.map((child) => decorateTermNode(child, termIcon)),
      };
    },
    [termIcon, treeData.loadChildren],
  );

  const [internalSelectedTermId, setInternalSelectedTermId] = React.useState<
    string | undefined
  >(() => normaliseTermSetId(defaultSelectedTermId) || undefined);
  const selectedId =
    selectedTermId === undefined
      ? internalSelectedTermId
      : normaliseTermSetId(selectedTermId) || undefined;

  const [internalExpanded, setInternalExpanded] = React.useState<string[]>(
    () => defaultExpandedValues ?? [],
  );
  const expanded = expandedValuesProp ?? internalExpanded;

  const handleExpandedChange = React.useCallback(
    (values: string[]): void => {
      if (expandedValuesProp === undefined) setInternalExpanded(values);
      onExpandedChange?.(values);
    },
    [expandedValuesProp, onExpandedChange],
  );

  const handleSelectionChange = React.useCallback(
    (_values: string[], selectedNodes: ITreeControlNode[]): void => {
      const node = selectedNodes[0];
      if (!node) return;

      const term = getTermSetNavigationTerm(node, resolvedTermSetId);
      if (!term) return;

      if (selectedTermId === undefined) setInternalSelectedTermId(term.id);
      onSelected?.(term);
    },
    [onSelected, resolvedTermSetId, selectedTermId],
  );

  const handleAction = React.useCallback(
    (term: TermSetNavigationTerm, actionKey: string): void => {
      onSelectedTermAction?.(term, actionKey);
    },
    [onSelectedTermAction],
  );

  const actionsEnabled =
    showContextMenu &&
    contextMenuItems.length > 0 &&
    Boolean(onSelectedTermAction);

  const renderNodeActions = React.useCallback(
    (
      node: ITreeControlNode,
      actionContext: ITreeControlNodeActionsContext,
    ): React.ReactNode => {
      if (!actionsEnabled) return null;

      const term = getTermSetNavigationTerm(node, resolvedTermSetId);
      if (!term) return null;

      return (
        <TermSetNavigationActions
          actions={contextMenuItems}
          term={term}
          ariaLabel={getTermSetNavigationActionLabel(
            contextMenuAriaLabel ??
              strings.termActions ??
              strings.selectTerms ??
              "",
            term.name,
          )}
          disabled={disabled || actionContext.disabled}
          styles={styles}
          onAction={handleAction}
        />
      );
    },
    [
      actionsEnabled,
      contextMenuAriaLabel,
      contextMenuItems,
      disabled,
      handleAction,
      resolvedTermSetId,
      styles,
      strings.selectTerms,
      strings.termActions,
    ],
  );

  const treeContent =
    treeData.isLoading && nodes.length === 0 ? (
      <Stack
        alignItems="center"
        justifyContent="center"
        className={styles.status}
        role="status"
      >
        <Spinner size="small" label={loadingMessage ?? strings.searching} />
      </Stack>
    ) : treeData.error ? (
      <MessageBar intent="error">
        <MessageBarBody>
          <MessageBarTitle>{errorMessage ?? treeData.error}</MessageBarTitle>
        </MessageBarBody>
        <Button appearance="transparent" size="small" onClick={treeData.retry}>
          {retryMessage ?? strings.retry}
        </Button>
      </MessageBar>
    ) : (
      <TreeControl
        nodes={nodes}
        loadChildren={loadChildren}
        pageSize={pageSize}
        selectionMode="single"
        selectionIndicator="none"
        selectedValues={selectedId ? [selectedId] : []}
        onSelectionChange={handleSelectionChange}
        expandedValues={expanded}
        onExpandedChange={handleExpandedChange}
        renderNodeActions={renderNodeActions}
        disabled={disabled}
        width={width}
        maxHeight={maxHeight}
        className={styles.tree}
        loadingMessage={loadingMessage ?? strings.searching}
        loadingMoreMessage={loadingMoreMessage ?? strings.loadingMore}
        retryMessage={retryMessage ?? strings.retry}
        emptyMessage={noResultsMessage ?? strings.noResultsFound}
        ariaLabel={ariaLabel ?? label ?? strings.selectTerms}
      />
    );

  const rootContent = (
    <Stack
      gap="s"
      width={width}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
    >
      {label ? (
        <TypographyControl
          className={styles.label}
          fontSize="m"
          fontWeight="semibold"
        >
          {label}
        </TypographyControl>
      ) : null}
      {treeContent}
    </Stack>
  );

  if (!themeVariant) return rootContent;

  return (
    <FluentProvider theme={resolveSharePointTheme(undefined, themeVariant)}>
      {rootContent}
    </FluentProvider>
  );
};

TermSetNavigation.displayName = "TermSetNavigation";
