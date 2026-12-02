import type * as React from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IListItemCommentsStrings } from '../../localization/ILibraryStrings';

export type { IListItemCommentsStrings };

/**
 * Author of a list item comment, as returned by the SharePoint REST API.
 */
export interface IListItemCommentAuthor {
  /** Display name of the author. */
  name: string;
  /** Email address of the author. */
  email?: string;
  /** Claim login name of the author. */
  loginName?: string;
  /** Numeric id of the author in the site collection. */
  id?: number;
  /** Job title of the author, when the projection includes it. */
  jobTitle?: string;
  /** `true` when the author account is still active. */
  isActive?: boolean;
}

/**
 * A user mentioned inside a comment.
 */
export interface IListItemCommentMention {
  /** Display name of the mentioned user. */
  name: string;
  /** Email address of the mentioned user. */
  email: string;
  /** Claim login name of the mentioned user. */
  loginName?: string;
  /** Numeric id of the mentioned user. */
  id?: number;
}

/**
 * A single comment of a SharePoint list item.
 *
 * The shape matches the SharePoint REST `Comments` payload, so the raw
 * response can be passed through unchanged.
 */
export interface IListItemComment {
  /** Comment id, as a string in the REST payload. */
  id: string;
  /** Comment body. Mentions are stored as `@mention{index}` placeholders. */
  text: string;
  /** Author of the comment. */
  author: IListItemCommentAuthor;
  /** ISO date the comment was created. */
  createdDate: string;
  /** Number of likes the comment received. */
  likeCount?: number;
  /** `true` when the current user liked the comment. */
  isLikedByUser?: boolean;
  /** Users mentioned in the comment. */
  mentions?: IListItemCommentMention[];
  /** `true` when the comment is a reply to another comment. */
  isReply?: boolean;
  /** Id of the parent comment, `"0"` for top level comments. */
  parentId?: string;
  /** Number of replies. */
  replyCount?: number;
  /** Id of the list that owns the comment. */
  listId?: string;
  /** Id of the item that owns the comment. */
  itemId?: number;
}

/**
 * Order in which the comments are listed.
 */
export enum CommentsSortOrder {
  /** Most recent comment first (default). */
  Newest = 'newest',
  /** Oldest comment first. */
  Oldest = 'oldest',
}

/**
 * Imperative handle exposed through `ref`.
 */
export interface IListItemCommentsHandle {
  /** Reloads the first page of comments. */
  refresh: () => Promise<void>;
  /** Posts a new comment and reloads the list. */
  addComment: (text: string) => Promise<void>;
}

/**
 * Props for the {@link ListItemComments} control.
 *
 * The property surface mirrors the PnP `sp-dev-fx-controls-react`
 * `ListItemComments` control, with additions that follow this library's
 * Fluent UI 9 architecture (`context`, `strings`, `onError`, sorting and
 * permission flags).
 */
export interface IListItemCommentsProps {
  /**
   * SPFx component context.
   *
   * Optional: when omitted the control falls back to the context provided by
   * `SPFxControlsProvider`.
   */
  context?: BaseComponentContext;

  /** GUID of the list that owns the item. */
  listId: string;

  /** Id of the list item whose comments are shown. */
  itemId: number | string;

  /**
   * Absolute URL of the site that owns the list.
   *
   * Defaults to `pageContext.web.absoluteUrl` from the SPFx context.
   */
  webUrl?: string;

  /** Heading shown above the comment list. */
  label?: string;

  /** Number of comments fetched per page. Defaults to `10`. */
  numberCommentsPerPage?: 5 | 10 | 15 | 20;

  /**
   * Id of the comment to highlight.
   *
   * Use it to honour the `commentId` query string parameter of the
   * "Go to comment" link found in SharePoint comment notification emails.
   */
  highlightedCommentId?: string;

  /** Initial sort order. Defaults to {@link CommentsSortOrder.Newest}. */
  sortOrder?: CommentsSortOrder;

  /** Disables the composer and every action. */
  disabled?: boolean;

  /** Shows the composer. Defaults to `true`. */
  allowComments?: boolean;

  /** Shows the like action. Defaults to `true`. */
  allowLikes?: boolean;

  /** Shows the delete action. Defaults to `true`. */
  allowDelete?: boolean;

  /** Maximum number of characters accepted by the composer. */
  maxLength?: number;

  /** Email of the signed-in user, used to render the composer avatar. */
  currentUserEmail?: string;

  /** Fired after a comment is posted. */
  onCommentAdded?: (comment: IListItemComment) => void;

  /** Fired after a comment is deleted. */
  onCommentDeleted?: (commentId: string) => void;

  /** Fired when loading, posting, deleting or liking a comment fails. */
  onError?: (error: Error) => void;

  /** Overrides for the localized strings used by the control. */
  strings?: Partial<IListItemCommentsStrings>;

  /** Extra class applied to the root element. */
  className?: string;

  /** Inline styles applied to the root element. */
  style?: React.CSSProperties;
}
