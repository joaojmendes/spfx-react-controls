import * as React from "react";

export type ButtonMenuItemType =
    | "radio"
    | "checkbox"
    | "item"
    | "divider"
    | "header";

export interface IButtonMenuOption {
    /** Unique key. Required for selectable items; optional for divider/header. */
    key: string;
    /** Display text. Used as label and as header text when itemType === 'header'. */
    text: string;
    icon?: React.ReactElement;
    /** Initial selection hint (used when no `value` / `selectedKeys` is provided). */
    selected?: boolean;
    disabled?: boolean;
    description?: string;
    color?: string;
    /**
     * Per-option override of the rendered control. When omitted, the component
     * falls back to the top-level `defaultItemType` on `<ButtonMenu />`.
     */
    itemType?: ButtonMenuItemType;
    /** Optional secondary text rendered to the right of the item. */
    secondaryContent?: React.ReactNode;
}