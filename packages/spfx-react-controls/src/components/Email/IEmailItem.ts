import type { IEmailAddress } from './IEmailAddress';
import type { IEmailAttachment } from './IEmailAttachment';

/** Importance / priority level — mirrors MS Graph importance enum. */
export type EmailImportance = 'low' | 'normal' | 'high';

/** Body content format. */
export type EmailBodyType = 'html' | 'text';

/** Follow-up flag state — mirrors MS Graph followupFlag status enum. */
export type EmailFlagStatus = 'notFlagged' | 'flagged' | 'complete';

/**
 * A fully generic, provider-agnostic e-mail message model.
 *
 * Designed to map cleanly from MS Graph `/me/messages`, Exchange EWS,
 * IMAP parsed messages, or any other source.
 */
export interface IEmailItem {
  /** Provider-specific unique message identifier. */
  id?: string;

  // ─ Content ────────────────────────────────────────────────────────────────

  /** Subject line. When absent the card renders "(no subject)". */
  subject?: string;
  /**
   * Plain-text preview / snippet shown in the card (2–3 lines).
   * When omitted, EmailCard strips HTML tags from `body` to generate a preview.
   */
  preview?: string;
  /** Full message body — HTML or plain text. Used by EmailBody. */
  body?: string;
  /** Body content format. Defaults to "html". */
  bodyType?: EmailBodyType;

  // ─ Participants ───────────────────────────────────────────────────────────

  /** Sender address. */
  from?: IEmailAddress;
  /** Primary To: recipients. */
  toRecipients?: IEmailAddress[];
  /** CC: recipients. */
  ccRecipients?: IEmailAddress[];
  /** BCC: recipients. */
  bccRecipients?: IEmailAddress[];
  /** Reply-To: override addresses. */
  replyTo?: IEmailAddress[];

  // ─ Timestamps ─────────────────────────────────────────────────────────────

  /** When the message arrived in the inbox (ISO string or Date). */
  receivedDateTime?: string | Date;
  /** When the message was submitted (used for Sent / Drafts folders). */
  sentDateTime?: string | Date;

  // ─ Read / Draft state ─────────────────────────────────────────────────────

  /** False → card renders subject/sender in bold ("unread" treatment). Default: false. */
  isRead?: boolean;
  /** True when the message is a draft (not yet sent). */
  isDraft?: boolean;
  /** True when the message is a reply to another message. */
  isReply?: boolean;
  /** True when the message was forwarded. */
  isForward?: boolean;

  // ─ Flag ───────────────────────────────────────────────────────────────────

  /** Follow-up flag status. Default: "notFlagged". */
  flagStatus?: EmailFlagStatus;

  // ─ Attachments ────────────────────────────────────────────────────────────

  /** Quick indicator — show paperclip icon without loading the full attachment list. */
  hasAttachments?: boolean;
  /**
   * Full attachment list.
   * Required by EmailBody to resolve `cid:` inline image references.
   */
  attachments?: IEmailAttachment[];

  // ─ Priority ───────────────────────────────────────────────────────────────

  /** Message importance / priority level. */
  importance?: EmailImportance;

  // ─ Organisation ───────────────────────────────────────────────────────────

  /** User-defined category / tag labels (shown as coloured chips). */
  categories?: string[];
  /** Conversation / thread identifier. */
  conversationId?: string;
  /** RFC 2822 Internet Message-ID header value. */
  internetMessageId?: string;
  /** Deep-link URL to open the message in the web client (e.g. Outlook on the Web). */
  webLink?: string;
}
