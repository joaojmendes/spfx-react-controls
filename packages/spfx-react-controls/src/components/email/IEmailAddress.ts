/** An e-mail address with optional display name and avatar image. */
export interface IEmailAddress {
  /** Display name of the sender / recipient, e.g. "Alice Johnson". */
  name?: string;
  /** Raw SMTP address, e.g. "alice@contoso.com". */
  address: string;
  /** URL for the person's profile picture / avatar thumbnail. */
  imageUrl?: string;
}
