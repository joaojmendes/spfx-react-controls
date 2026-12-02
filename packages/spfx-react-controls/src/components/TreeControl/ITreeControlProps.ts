import type * as React from "react";
import type { ITreeControlNode } from "./ITreeControlNode";

/** Selection behaviour of {@link TreeControl}. */
export type TreeControlSelectionMode = "single" | "multiple";
export type TreeControlSelectionIndicator = "checkbox" | "none";

export interface ITreeControlNodeActionsContext {
  selected: boolean;
  expanded: boolean;
  disabled: boolean;
}

/**
 * A page of children returned by {@link ITreeControlProps.loadChildren}.
 */
export interface ITreeControlChildrenPage {
  /** Children of the expanded node, in display order. */
  nodes: ITreeControlNode[];

  /**
   * `true` when the node has more children than the ones returned.
   *
   * When `true` the control keeps a sentinel under the node and requests the
   * next page as the user scrolls to it.
   */
  hasMore: boolean;

  /**
   * Number of raw rows consumed by this page, when the data source paginates
   * over positions rather than over the returned items (SharePoint does).
   *
   * Defaults to `nodes.length`.
   */
  consumedHits?: number;
}

/**
 * Props for the {@link TreeControl} component.
 *
 * The control is data-source agnostic: it renders whatever nodes it is given
 * and asks the host for more through `loadChildren`. Expanding a node only
 * loads that node's children, so the rest of the tree is never re-fetched and
 * never re-rendered.
 */
export interface ITreeControlProps {
  /** Root nodes of the tree. */
  nodes: ITreeControlNode[];

  /**
   * Loads a page of children for `node`.
   *
   * Called the first time a node is expanded and again, with an increasing
   * `skip`, whenever the user scrolls to the end of the node's children.
   * Omitting it turns the control into a purely presentational tree that only
   * renders the `children` already present on the nodes.
   */
  loadChildren?: (
    node: ITreeControlNode,
    skip: number,
    top: number,
  ) => Promise<ITreeControlChildrenPage>;

  /** Number of children requested per page. Defaults to `25`. */
  pageSize?: number;

  /** Selection behaviour. Defaults to `"single"`. */
  selectionMode?: TreeControlSelectionMode;

  /** Visual selection affordance. Defaults to a checkbox. */
  selectionIndicator?: TreeControlSelectionIndicator;

  /** Renders host actions at the end of a node row. */
  renderNodeActions?: (
    node: ITreeControlNode,
    context: ITreeControlNodeActionsContext,
  ) => React.ReactNode;

  /** Selected node values (controlled). */
  selectedValues?: string[];

  /** Fired when the selection changes. */
  onSelectionChange?: (values: string[], nodes: ITreeControlNode[]) => void;

  /** Node values selected when the control first renders (uncontrolled). */
  defaultSelectedValues?: string[];

  /** Expanded node values (controlled). */
  expandedValues?: string[];

  /** Fired when the set of expanded nodes changes. */
  onExpandedChange?: (values: string[]) => void;

  /** Node values expanded when the control first renders (uncontrolled). */
  defaultExpandedValues?: string[];

  /**
   * Horizontal indentation applied per level, in pixels. Defaults to `20`.
   *
   * Children are indented by the parent's indentation plus the width of the
   * expand toggle, so a child label starts exactly where its parent label
   * starts.
   */
  indentSize?: number;

  /** Disables the whole control. */
  disabled?: boolean;

  /** CSS width (string or number). */
  width?: string | number;

  /** Additional CSS class applied to the root element. */
  className?: string;

  /** Maximum height of the scrollable tree area, in pixels. Defaults to `320`. */
  maxHeight?: number;

  /** Message shown while a node's first page of children is loading. */
  loadingMessage?: string;

  /** Message shown while an additional page of children is loading. */
  loadingMoreMessage?: string;

  /** Label of the manual action that requests the next page of children. */
  loadMoreMessage?: string;

  /** Message shown when a node's children fail to load. */
  errorMessage?: string;

  /** Label for the retry action shown with `errorMessage`. */
  retryMessage?: string;

  /** Message shown when `nodes` is empty. */
  emptyMessage?: string;

  /** aria-label for the expand toggle of a collapsed node. */
  expandNodeLabel?: string;

  /** aria-label for the expand toggle of an expanded node. */
  collapseNodeLabel?: string;

  /** aria-label for the tree itself. */
  ariaLabel?: string;

  /** Rendered above the tree. */
  label?: string;

  /** Marks the tree as required (appends `*` to `label`). */
  required?: boolean;
}
