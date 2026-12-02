import type React from 'react';
import type { IEmailItem } from './IEmailItem';

export interface IEmailCardProps {
  /** The e-mail message to render. */
  item: IEmailItem;

  /**
   * Highlight the card as selected (e.g. in a master-detail split-pane layout).
   * Adds a branded left border and a subtle background tint. Default: false.
   */
  isSelected?: boolean;

  /** Called when the user opens the email (e.g., clicks the subject line). §*/
  onOpen?: (item: IEmailItem) => void;

  /**
   * Called when the user clicks the card body.
 
   */
  onClick?: (item: IEmailItem) => boolean  ;

  /**
   * Called when the user clicks the flag icon.
   * When omitted, the flag icon is rendered read-only (non-interactive).
   */
  onFlagToggle?: (item: IEmailItem) => void;

  /**
   * Custom avatar renderer. Receives the sender `IEmailAddress` (or `undefined` for
   * drafts / unknown senders) and the resolved display name.
   * When omitted, a Fluent UI `Avatar` is used with a deterministic colour derived
   * from the sender's name/address.
   */
  onRenderAvatar?: (from: IEmailItem['from'], displayName: string) => React.ReactNode;

  /** Show the preview text under the subject line. Default: true. */
  showPreview?: boolean;

  /** Show category tag chips at the bottom of the card. Default: true. */
  showCategories?: boolean;

  /** Locale used for date formatting (default: browser locale). */
  locale?: string;

  /** IANA time-zone identifier used for date formatting (default: browser timezone). */
  timeZone?: string;

  /**
   * Custom date/time formatter applied to `receivedDateTime` or `sentDateTime`.
   * When provided, it overrides the built-in locale/timeZone formatter.
   *
   * Default behaviour:
   * - Same day → locale time string ("3:45 PM")
   * - Within the last 7 days → short weekday ("Mon")
   * - Older → short locale date
   */
  dateFormatter?: (date: Date) => string;

  /** Additional CSS class applied to the root Card element. */
  className?: string;
}
