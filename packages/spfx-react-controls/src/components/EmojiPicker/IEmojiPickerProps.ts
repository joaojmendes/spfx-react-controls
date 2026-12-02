import type * as React from "react";
import type { PopoverProps } from "@fluentui/react-components";
import type { SkinTone } from "./emojiData";

// ---------------------------------------------------------------------------
// EmojiPicker public props contract
// ---------------------------------------------------------------------------

export interface IEmojiPickerProps {
  /**
   * Callback fired when the user clicks an emoji.
   * The selected emoji character is passed as the argument.
   */
  onEmojiSelect: (emoji: string) => void;

  /**
   * The element that acts as the popover trigger.
   * Must accept a forwarded `ref` and an `onClick` handler
   * (standard behaviour for any FluentUI or HTML button).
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
   * @default 260
   */
  popoverWidth?: number;

  /**
   * Maximum height of the emoji grid before it becomes scrollable.
   * @default 200
   */
  maxGridHeight?: number;

  /**
   * Placeholder text shown inside the search input.
   * @default "Search emoji…"
   */
  searchPlaceholder?: string;

  /**
   * Optional CSS class name applied to the `PopoverSurface` element.
   */
  className?: string;

  /**
   * Optional inline styles applied to the `PopoverSurface` element.
   */
  style?: React.CSSProperties;

  // ── Skin tone ────────────────────────────────────────────────────────────

  /**
   * The initially selected skin tone.
   * When omitted, the default (yellow) tone is used.
   */
  defaultSkinTone?: SkinTone;

  /**
   * Called when the user picks a different skin tone.
   */
  onSkinToneChange?: (tone: SkinTone) => void;
}
