/** A single e-mail attachment — including optionally inline (embedded) images. */
export interface IEmailAttachment {
  /** Unique identifier returned by the provider (e.g. MS Graph attachment id). */
  id?: string;
  /** File name, e.g. "report.xlsx" or "logo.png". */
  name: string;
  /** MIME type, e.g. "image/png" or "application/pdf". */
  contentType?: string;
  /** File size in bytes. */
  size?: number;
  /**
   * Base-64 encoded file content.
   * Required when the attachment is an inline image referenced via `cid:` in the body.
   */
  contentBytes?: string;
  /**
   * Content-ID value used in `cid:` src attributes, e.g. "image001.png@01D…".
   * Surrounding angle-brackets are stripped automatically during resolution.
   */
  contentId?: string;
  /**
   * True when the attachment is embedded inside the HTML body (referenced via cid:)
   * rather than listed as a regular download attachment.
   */
  isInline?: boolean;
}
