import type * as React from "react";
import type { PopoverProps } from "@fluentui/react-components";
import type { IIconCollection } from "./iconCollections";

// ---------------------------------------------------------------------------
// IconPicker public props contract
// ---------------------------------------------------------------------------

export interface IIconPickerProps {
  /**
   * Callback fired when the user clicks an icon.
   * Receives the Iconify icon name, e.g. "fluent:home-20-regular".
   */
  onIconSelect: (iconName: string) => void;

  /**
   * The element that acts as the popover trigger.
   * Must accept a forwarded `ref` and an `onClick` handler.
   */
  trigger: React.ReactElement;

  // ── Controlled open state ─────────────────────────────────────────────────

  /**
   * Controls whether the picker popover is visible (controlled mode).
   * When omitted the component manages its own open/close state internally.
   */
  open?: boolean;

  /**
   * Called whenever the popover open state should change.
   * Required when `open` is provided (controlled mode).
   */
  onOpenChange?: (open: boolean) => void;

  // ── Appearance ────────────────────────────────────────────────────────────

  /**
   * FluentUI popover positioning strategy.
   * @default "below-start"
   */
  positioning?: PopoverProps["positioning"];

  /**
   * Width of the picker panel in pixels.
   * @default 320
   */
  popoverWidth?: number;

  /**
   * Maximum height of the scrollable icon grid in pixels.
   * @default 240
   */
  maxGridHeight?: number;

  /**
   * Size (width & height) of each icon in pixels.
   * @default 28
   */
  iconSize?: number;

  /**
   * Placeholder text for the search input.
   * @default "Search icons…"
   */
  searchPlaceholder?: string;

  /**
   * Icon collections available in the picker.
   * Pass a subset of `ICON_COLLECTIONS` (or your own) to restrict which sets
   * the user can switch between. Defaults to all built-in collections.
   */
  collections?: IIconCollection[];

  /**
   * Key of the collection that should be active when the picker first opens.
   * @default first collection in the `collections` array
   */
  defaultCollection?: string;

  /**
   * Extra CSS class applied to the popover surface.
   */
  className?: string;

  /**
   * Inline styles applied to the popover surface.
   */
  style?: React.CSSProperties;
}
