import * as React from "react";

 

export interface IItemPickerOption {
    /** Unique identifier / value for this option */
    value: string;
    /** Primary display text */
    text: string;
    /** Optional secondary / subtitle text */
    secondaryText?: string;
    /** Optional media element shown in the dropdown (e.g. Avatar, icon) */
    media?: React.ReactNode;
    /** Optional media element shown on the selected Tag (defaults to `media`) */
    tagMedia?: React.ReactNode;
    /**
     * Optional text shown on the selected Tag (defaults to `text`).
     *
     * Use it when the tag needs more context than the dropdown row, e.g. the
     * full path of a folder.
     */
    tagText?: string;
    /**
     * Optional child options.
     *
     * When at least one option in `options` declares children the picker renders
     * the dropdown as a tree with N-level expand / collapse. Nodes without
     * children behave as leaves.
     */
    children?: IItemPickerOption[];
    /**
     * Hint that the node has children even when `children` is not populated.
     *
     * Lazy trees use this to render the expand chevron before the children are
     * fetched: expanding the node fires `onExpandedChange` so the host can load
     * them and hand them back through `children`.
     */
    hasChildren?: boolean;
}
