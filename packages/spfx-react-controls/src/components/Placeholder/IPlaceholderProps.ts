import type * as React from 'react';

/**
 * Layout variants for the Placeholder control.
 *
 * - `default` — icon and heading centered together, with the description
 *   and action below.
 * - `centered` — icon, content, and action stacked and centered.
 * - `compact` — icon, text, and action in a row when space allows. The
 *   description is truncated to one line, and the action can wrap below it.
 */
export type PlaceholderVariant = 'default' | 'centered' | 'compact';

/**
 * Density presets for the Placeholder control.
 */
export type PlaceholderSize = 'small' | 'medium' | 'large';

/**
 * Props for the Placeholder control — a modern Fluent UI 9 empty state that
 * tells users a web part or section still has to be configured.
 *
 * The prop surface stays compatible with the classic PnP `Placeholder`
 * (`iconName`, `iconText`, `description`, `buttonLabel`, `hideButton`,
 * `onConfigure`, `contentClassName`) while adding modern extras such as
 * variants, sizes, `badge` and `footer` slots.
 */
export interface IPlaceholderProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Preferred icon: any React node — a Fluent UI 9 icon, an image, an emoji…
   * Takes precedence over `iconName`.
   */
  icon?: React.ReactNode;

  /**
   * PnP-style Office UI Fabric icon name (for example `"Edit"`, `"Settings"`,
   * `"Page"`, `"Add"`, `"Tune"`, `"Build"`). Only used when `icon` is not
   * provided. Resolved through a curated map of the most common Fabric names
   * to Fluent UI 9 system icons; unknown names fall back to `Settings`.
   */
  iconName?: string;

  /** Heading text displayed next to the icon. */
  iconText: React.ReactNode;

  /** Optional description shown under the heading. */
  description?: React.ReactNode;

  /**
   * Optional badge rendered at the top end of the surface — for example
   * `"Not configured"`, `"Beta"` or `"Preview"`.
   */
  badge?: React.ReactNode;

  /** Label of the configure button. Defaults to a localized "Configure". */
  buttonLabel?: string;

  /**
   * Handler invoked when the configure button is clicked — typically opens
   * the web part property pane.
   */
  onConfigure?: () => void;

  /** Hide the configure button entirely. @default false */
  hideButton?: boolean;

  /** Additional class name applied to the content zone. */
  contentClassName?: string;

  /** Layout variant. @default 'default' */
  variant?: PlaceholderVariant;

  /** Density preset. @default 'medium' */
  size?: PlaceholderSize;

  /** Play the entrance fade. @default true */
  animate?: boolean;

  /** Extra content rendered inside the content zone, under the description. */
  children?: React.ReactNode;

  /** Extra actions or content rendered in the action row next to the configure button. */
  footer?: React.ReactNode;
}
