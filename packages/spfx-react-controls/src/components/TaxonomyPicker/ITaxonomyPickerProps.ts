import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type { ITaxonomyPickerOption } from "./ITaxonomyPickerOption";
import type { ITaxonomyPickerPage, ITaxonomyPickerTerm } from "./ITaxonomyPickerPage";

/**
 * Props for the {@link TaxonomyPicker} component.
 *
 * The picker shows the committed selection as tags and opens a popover with a
 * lazily loaded term tree plus explicit **OK** / **Cancel** actions. It owns the
 * SharePoint term store data source (per-node discovery and server-side
 * pagination) and delegates the tree rendering to `TreeControl`.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react`
 * `TaxonomyPicker` so hosts can migrate without changing their code, with a few
 * additions that follow the `FolderPicker` architecture (`pageSize`,
 * `loadTerms`).
 *
 * The host is responsible for:
 *   1. Providing the SPFx context (via `SPFxControlsProvider` or the `context`
 *      prop).
 *   2. Handling `onSelect` (PnP-compatible) or `onSelectionChange` (option
 *      objects).
 */
export interface ITaxonomyPickerProps {
  /**
   * SPFx component context.
   *
   * Optional: when omitted the picker falls back to the context provided by
   * `SPFxControlsProvider`.
   */
  context?: BaseComponentContext;

  /**
   * Id of the term set whose terms are offered.
   *
   * Accepts a GUID with or without braces. This is the only required property:
   * the picker always scopes the tree to this single term set.
   */
  termSetId: string;

  /** Label rendered above the picker. */
  label?: string;

  /** Require a selection before the host can proceed. */
  required?: boolean;

  /** Disable the picker. */
  disabled?: boolean;

  /**
   * Fired when a term is selected.
   *
   * Receives the PnP-compatible `IPickerTerm` shape so existing handlers keep
   * working after migrating from `@pnp/spfx-controls-react`.
   */
  onSelect?: (term: ITaxonomyPickerTerm) => void;

  /**
   * Currently selected term(s) (controlled, option objects).
   *
   * The picker honours `selectionMode`.
   */
  selectedOptions?: ITaxonomyPickerOption[];

  /** Fired when the selection changes, with the resolved option objects. */
  onSelectionChange?: (selectedOptions: ITaxonomyPickerOption[]) => void;

  /** Placeholder shown in the trigger while nothing is selected. */
  placeholder?: string;

  /** Message shown when the term set has no terms. */
  noResultsMessage?: string;

  /** Message shown while the initial load is running. */
  loadingMessage?: string;

  /** Message shown while loading more terms (infinite scroll). */
  loadingMoreMessage?: string;

  /** Message shown when the SharePoint request fails. */
  errorMessage?: string;

  /** Label for the retry action shown with `errorMessage`. */
  retryMessage?: string;

  /** Number of terms requested per page. Defaults to `25`. */
  pageSize?: number;

  /** CSS width (string or number). */
  width?: string | number;

  /** Additional CSS class applied to the root container. */
  className?: string;

  /**
   * Language used to resolve term labels. Defaults to the current UI culture.
   *
   * Terms are matched by `languageTag`; when no label matches, the term's
   * default label is used.
   */
  languageTag?: string;

  /**
   * Optional override for the terms request. Primarily intended for tests and
   * for hosts that need to route the request through their own client.
   * When omitted, the picker uses `context.spHttpClient`.
   */
  loadTerms?: (
    termSetId: string,
    parentTermId: string | undefined,
    skip: number,
    top: number,
  ) => Promise<ITaxonomyPickerPage>;

  /* ---- tree ---- */

  /**
   * Selection behaviour. Defaults to `"single"`.
   *
   * In `"single"` mode picking a term replaces the current selection; in
   * `"multiple"` mode each term toggles independently.
   */
  selectionMode?: "single" | "multiple";

  /** Terms expanded when the tree first renders (term ids). */
  defaultExpandedValues?: string[];

  /** Expanded terms (controlled). When provided the host owns the state. */
  expandedValues?: string[];

  /** Fired when the set of expanded terms changes. */
  onExpandedChange?: (values: string[]) => void;

  /** Indentation applied per tree level, in pixels. Defaults to `20`. */
  treeIndentSize?: number;
}
