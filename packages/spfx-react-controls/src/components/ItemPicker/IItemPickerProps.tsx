import { IItemPickerOption } from "./IItemPickerOption";
import { IItemPickerPagingInfo } from "./IItemPickerPagingInfo";

/**
 * Props for the generic ItemPicker component.
 *
 * The host is responsible for:
 *   1. Providing the current list of `options`.
 *   2. Providing `pagingInfo` so the picker can show indicators.
 *   3. Handling `onSearchChange` to filter / fetch data.
 *   4. Handling `onLoadMore` to fetch the next page.
 */

export interface IItemPickerProps {
    /* ---- data ---- */
    /** Available options to display in the dropdown. */
    options: IItemPickerOption[];

    /** Currently selected options (controlled). */
    selectedOptions?: IItemPickerOption[];

    /* ---- callbacks ---- */
    /** Fired when the selection changes (add or remove). */
    onSelectionChange?: (selectedOptions: IItemPickerOption[]) => void;

    /**
     * Fired when the user types in the search box (already debounced).
     * The host should use this to fetch / filter a new set of `options`.
     */
    onSearchChange?: (searchValue: string) => void;

    /**
     * Fired when the user scrolls near the bottom of the list.
     * The host should load the next page and append to `options`.
     */
    onLoadMore?: () => void;

    /**
     * Fired when the picker opens or closes.
     * Hosts can use this to lazily fetch the first page the first time the
     * picker is opened (e.g. default site discovery without search text).
     */
    onOpenChange?: (open: boolean) => void;

    /* ---- paging ---- */
    /**
     * Paging state supplied by the host.
     * When omitted the picker assumes no paging (all data in `options`).
     */
    pagingInfo?: IItemPickerPagingInfo;

    /* ---- appearance / behaviour ---- */
    /** Placeholder text for the input. */
    placeholder?: string;

    /** Accessible name of the search input. Defaults to the localized search label. */
    ariaLabel?: string;

    /** Disable the entire picker. */
    disabled?: boolean;

    /** Maximum number of items that can be selected. */
    maxSelectedOptions?: number;

    /** CSS width (string or number). */
    width?: string | number;

    /** Additional CSS class applied to the root container. */
    className?: string;

    /** Message shown when there are no matching options. Default: `"No results found"` */
    noResultsMessage?: string;

    /** Message shown while the initial / search load is running. Default: `"Searching…"` */
    loadingMessage?: string;

    /** Message shown while loading more items (infinite scroll). Default: `"Loading more…"` */
    loadingMoreMessage?: string;

    /**
     * Error message shown in place of the option list when the host reports a
     * failed load. When set, the picker renders the message plus a retry
     * action (when `onRetry` is supplied) instead of the empty state.
     */
    errorMessage?: string;

    /** Fired when the user activates the retry action shown with `errorMessage`. */
    onRetry?: () => void;

    /** Label for the retry action. Default: `"Retry"` */
    retryMessage?: string;

    /** Debounce delay (ms) for the search input. Default: `300` */
    searchDebounceMs?: number;

    /**
     * CSS max-width for selected tag labels (e.g. `"150px"` or `150`).
     * When set, the tag text is truncated with an ellipsis and a tooltip
     * showing the full text appears on hover.
     */
    tagMaxWidth?: string | number;

    /* ---- tree mode ---- */

    /**
     * Renders the dropdown as a tree when `true` (or when any option declares
     * `children`). Tree mode always uses single selection: picking a node
     * replaces the current selection instead of appending to it.
     *
     * Defaults to `true` when at least one option has `children`.
     */
    tree?: boolean;

    /**
     * Values of the nodes that are expanded on first render (uncontrolled).
     * Only used in tree mode.
     */
    defaultExpandedValues?: string[];

    /**
     * Expanded node values (controlled). When provided the picker no longer
     * tracks expansion internally and relies on `onExpandedChange`.
     */
    expandedValues?: string[];

    /** Fired when a node is expanded or collapsed in tree mode. */
    onExpandedChange?: (expandedValues: string[]) => void;

    /**
     * Indentation applied per tree level, in pixels. Default: `20`.
     */
    treeIndentSize?: number;

    /**
     * When `true` (default in tree mode) a node that has children can also be
     * selected, not only expanded. Set to `false` to make branch nodes
     * expand-only so that only leaves are selectable.
     */
    selectBranchNodes?: boolean;

    /** aria-label for the expand action of a tree node. Default: `"Expand"` */
    expandNodeLabel?: string;

    /** aria-label for the collapse action of a tree node. Default: `"Collapse"` */
    collapseNodeLabel?: string;

    /**
     * Fired when a node that has not loaded its children yet is expanded.
     *
     * Use this to lazily fetch the children of a node and merge them into
     * `options` as `children`. While the request is running the node shows a
     * loading row; the host signals completion by providing the children.
     */
    onLoadChildren?: (option: IItemPickerOption) => void;

    /**
     * Values of the nodes whose children are currently being loaded.
     * Those nodes render a loading row instead of an empty branch.
     */
    loadingChildrenValues?: string[];
}
