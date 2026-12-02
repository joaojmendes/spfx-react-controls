import type * as React from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IListItemAttachmentsStrings } from '../../localization/ILibraryStrings';

export type { IListItemAttachmentsStrings };

/**
 * How the attachments are rendered.
 *
 * Mirrors the PnP `AttachmentsDisplayMode` enum so hosts can migrate without
 * changing their code.
 */
export enum AttachmentsDisplayMode {
  /** Thumbnail tiles (default). */
  Tiles = 'tiles',
  /** Full-width rows with file icon, name, size and actions. */
  DetailsList = 'list',
  /** Same as `DetailsList` with a reduced row height. */
  DetailsListCompact = 'listCompact',
}

/**
 * A single attachment of a SharePoint list item.
 *
 * The shape matches the SharePoint REST `AttachmentFiles` payload, so the raw
 * response can be passed through unchanged.
 */
export interface IListItemAttachmentFile {
  /** File name, including the extension. */
  FileName: string;
  /** Server-relative URL of the attachment. */
  ServerRelativeUrl: string;
  /** File size in bytes, when the REST projection includes it. */
  Length?: number;
  /** ISO date of the last modification, when available. */
  TimeLastModified?: string;
}

/**
 * Imperative handle exposed through `ref`.
 *
 * Mirrors the PnP control so hosts that call `uploadAttachments` from a form
 * keep working.
 */
export interface IListItemAttachmentsHandle {
  /**
   * Uploads every pending file to the given item and reloads the list.
   *
   * Pending files are the ones added while `itemId` was `0` / `undefined`
   * (i.e. before the item existed).
   */
  uploadAttachments: (itemId: number) => Promise<void>;
  /** Reloads the attachments from SharePoint. */
  refresh: () => Promise<void>;
}

/**
 * Props for the {@link ListItemAttachments} control.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react`
 * `ListItemAttachments` control, with a few additions that follow this
 * library's Fluent UI 9 architecture (`strings`, `maxFileSize`, `onError`).
 */
export interface IListItemAttachmentsProps {
  /**
   * SPFx component context.
   *
   * Optional: when omitted the control falls back to the context provided by
   * `SPFxControlsProvider`.
   */
  context?: BaseComponentContext;

  /** GUID of the list that owns the item. */
  listId: string;

  /**
   * Id of the list item.
   *
   * When `0` or omitted the control works in "new item" mode: picked files are
   * kept in memory and uploaded later through `uploadAttachments(itemId)`.
   */
  itemId?: number;

  /**
   * Absolute URL of the site that owns the list.
   *
   * Defaults to `pageContext.web.absoluteUrl` from the SPFx context.
   */
  webUrl?: string;

  /** Main text shown on the empty placeholder, next to the icon. */
  label?: string;

  /** Description shown on the empty placeholder, below the main text. */
  description?: string;

  /** Rendering mode. Defaults to `AttachmentsDisplayMode.Tiles`. */
  displayMode?: AttachmentsDisplayMode;

  /** Disables uploads and deletions. */
  disabled?: boolean;

  /** Opens attachments in a new browser tab (required inside Microsoft Teams). */
  openAttachmentsInNewWindow?: boolean;

  /** Maximum size, in bytes, allowed for a single attachment. */
  maxFileSize?: number;

  /** Maximum number of attachments allowed on the item. */
  maxAttachments?: number;

  /**
   * Fired after an attachment is added or removed.
   *
   * Receives the updated list item (including the new `ETag`) so hosts that
   * track optimistic concurrency (e.g. `DynamicForm`) can refresh it.
   */
  onAttachmentChange?: (itemData: unknown) => void;

  /** Fired when loading, uploading or deleting an attachment fails. */
  onError?: (error: Error) => void;

  /** Overrides for the localized strings used by the control. */
  strings?: Partial<IListItemAttachmentsStrings>;

  /** Extra class applied to the root element. */
  className?: string;

  /** Inline styles applied to the root element. */
  style?: React.CSSProperties;
}
