/**
 * @module IBrandCenterFontsCacheEntry
 *
 * Internal sessionStorage-backed cache entry for parsed Brand Center font
 * metadata. Written by `useBrandCenterFonts` through the internal cache
 * module and validated on hydration: entries that fail validation, exceed
 * the absolute retention window or were written for a different tenant/site/
 * user scope are discarded and never served.
 *
 * This interface is intentionally **not** re-exported from the package root.
 */
import type { IBrandCenterFont } from './IBrandCenterFonts';

export interface IBrandCenterFontsCacheEntry {
  /**
   * Storage schema version. Bumping the version invalidates every entry
   * written by an older schema instead of attempting forward migration.
   */
  version: 1;
  /**
   * Cache scope key the entry belongs to (tenant | site | user composite).
   * Redundant with the storage key on purpose: a mismatch between the key
   * and the embedded scope is treated as a corrupted entry.
   */
  cacheKey: string;
  /** Epoch milliseconds when the entry was written. */
  cachedAt: number;
  /** Epoch milliseconds after which the entry is stale (served with background revalidation). */
  expiresAt: number;
  /** Parsed brand font metadata (family names and @font-face descriptors only — no font binaries). */
  fonts: IBrandCenterFont[];
}