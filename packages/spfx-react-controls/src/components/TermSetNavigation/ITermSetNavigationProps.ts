import type * as React from "react";
import type {
  BaseComponentContext,
  IReadonlyTheme,
} from "@microsoft/sp-component-base";
import type {
  ITaxonomyPickerPage,
  ITaxonomyPickerTerm,
} from "../TaxonomyPicker";

export type TermSetNavigationTerm = ITaxonomyPickerTerm;

export interface ITermSetNavigationActionIconProps {
  /** Legacy Fabric icon name mapped to a Fluent UI 2 icon. */
  iconName?: string;
}

export interface ITermSetNavigationAction {
  /** Stable action key returned by `onSelectedTermAction`. */
  key: string;
  /** Visible action text. */
  text: string;
  /** Preferred Fluent UI 2 icon. */
  icon?: React.ReactNode;
  /** Legacy icon definition. Common names are mapped to Fluent UI 2 icons. */
  iconProps?: ITermSetNavigationActionIconProps;
  /** Disables the action. */
  disabled?: boolean;
}

export interface ITermSetNavigationProps {
  /** SPFx context. Falls back to `SPFxControlsProvider`. */
  context?: BaseComponentContext;
  /** Theme override. Omit to use the current SPFx provider theme. */
  themeVariant?: IReadonlyTheme;
  /** Id of the term set whose hierarchy is rendered. */
  termSetId: string;
  /** Shows a per-term action menu when `contextMenuItems` is not empty. */
  showContextMenu?: boolean;
  /** Actions displayed for each term. */
  contextMenuItems?: ITermSetNavigationAction[];
  /** Called when a term row is selected. */
  onSelected?: (term: TermSetNavigationTerm) => void;
  /** Called when an action is chosen for a term. */
  onSelectedTermAction?: (
    term: TermSetNavigationTerm,
    option: string,
  ) => void;
  /** Controlled selected term id. */
  selectedTermId?: string;
  /** Initially selected term id for uncontrolled usage. */
  defaultSelectedTermId?: string;
  /** Terms expanded on first render. */
  defaultExpandedValues?: string[];
  /** Controlled expanded term ids. */
  expandedValues?: string[];
  /** Called when the expanded term set changes. */
  onExpandedChange?: (values: string[]) => void;
  /** Preferred label language. Defaults to the current web culture. */
  languageTag?: string;
  /** Number of terms loaded per node. Defaults to `25`. */
  pageSize?: number;
  /** Maximum tree height. Defaults to `480`. */
  maxHeight?: number;
  /** CSS width of the control. */
  width?: string | number;
  /** Visible label rendered above the hierarchy. */
  label?: string;
  /** Accessible tree label when no visible label is supplied. */
  ariaLabel?: string;
  /** Accessible label prefix for each term action button. */
  contextMenuAriaLabel?: string;
  /** Empty-state message. */
  noResultsMessage?: string;
  /** Initial-loading message. */
  loadingMessage?: string;
  /** Nested-page loading message. */
  loadingMoreMessage?: string;
  /** Root error message. */
  errorMessage?: string;
  /** Retry action label. */
  retryMessage?: string;
  /** Disables selection, expansion and actions. */
  disabled?: boolean;
  /** Optional terms request override for custom routing or tests. */
  loadTerms?: (
    termSetId: string,
    parentTermId: string | undefined,
    skip: number,
    top: number,
  ) => Promise<ITaxonomyPickerPage>;
  /** Additional class applied to the root. */
  className?: string;
  /** Additional inline styles applied to the root. */
  style?: React.CSSProperties;
}
