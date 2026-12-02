/**
 * Generic license item. Use this to represent any kind of software license —
 * Microsoft 365, Adobe, GitHub, Atlassian, custom SaaS, on-premise, etc.
 */
export interface ILicense {
  /** Unique identifier for the license record. */
  id: string;

  /** Primary display name of the license or product. */
  name: string;

  /** Optional short description, edition, or plan tier (e.g. "Enterprise E3"). */
  description?: string;

  /** Current status label, e.g. "Active", "Expired", "Suspended", "Pending". */
  status?: string;

  /** URL (or data-URL) for the product or vendor icon (recommended: 24–48 px). */
  iconUrl?: string;

  /** Optional vendor or product category, e.g. "Microsoft 365", "Adobe", "JetBrains". */
  category?: string;

  /** Optional expiry or renewal date. */
  expiryDate?: string | Date;

  /** Total seat count for multi-seat licenses. */
  seats?: number;

  /** Number of seats currently assigned or consumed. */
  seatsUsed?: number;

  /** Any additional custom fields the consumer wants to carry through. */
  [key: string]: unknown;
}
