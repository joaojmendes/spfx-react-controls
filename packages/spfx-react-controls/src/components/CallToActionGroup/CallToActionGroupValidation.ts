import type {
  CallToActionAppearance,
  CallToActionSize,
  CallToActionType,
  ICallToActionItem,
} from './ICallToActionItem';

/** Maximum number of actions in one group (defensive limit against oversized JSON). */
export const CALL_TO_ACTION_GROUP_MAX_ITEMS = 12;

/** Maximum visible label length (characters after trim). */
export const CALL_TO_ACTION_GROUP_MAX_LABEL_LENGTH = 80;

/** Maximum URL length (characters). Items exceeding it are rejected, never truncated. */
export const CALL_TO_ACTION_GROUP_MAX_URL_LENGTH = 2048;

/** Maximum opaque action identifier length (characters). */
export const CALL_TO_ACTION_GROUP_MAX_ACTION_ID_LENGTH = 128;

/** Maximum stable item id length (characters). */
export const CALL_TO_ACTION_GROUP_MAX_ID_LENGTH = 128;

/** Container width below which items go full width, by default. */
export const CALL_TO_ACTION_GROUP_NARROW_THRESHOLD = 480;

/** Protocols allowed in item URLs (allowlist kept from A0). */
const ALLOWED_URL_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];

/** Item field values falling back to these defaults when absent or invalid. */
const DEFAULT_SIZE: CallToActionSize = 'medium';
const DEFAULT_TYPE: CallToActionType = 'button';
const DEFAULT_APPEARANCE: CallToActionAppearance = 'primary';

const SIZES: CallToActionSize[] = ['small', 'medium', 'large'];
const APPEARANCES: CallToActionAppearance[] = [
  'primary',
  'secondary',
  'outline',
  'subtle',
  'transparent',
];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === 'string';

const trimOrUndefined = (value: unknown): string | undefined => {
  if (!isString(value)) return undefined;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
};

/**
 * Whether a URL passes the protocol allowlist and length limit (rejects
 * `javascript:`, `data:`, unknown schemes and oversized strings). Editor
 * validation and runtime sanitization share this single implementation.
 */
export const isSafeCallToActionUrl = (url: string | undefined): boolean => {
  if (url === undefined) return false;
  const trimmed = url.trim();
  if (trimmed === '') return false;
  if (trimmed.length > CALL_TO_ACTION_GROUP_MAX_URL_LENGTH) return false;
  const parsed = parseUrl(trimmed);
  if (!parsed) return false;
  return ALLOWED_URL_PROTOCOLS.includes(parsed.protocol);
};

/** Parses with the WHATWG URL API, returning null for malformed input. */
const parseUrl = (value: string): URL | null => {
  try {
    return new URL(value);
  } catch {
    return null;
  }
};

/**
 * Sanitizes one item against the persisted contract. It is strict about
 * malformed input (null, wrong types, missing id/label/destination):
 *
 * - Oversized URLs are **rejected**, never truncated.
 * - An explicitly supplied but invalid or malformed `url` (unsafe
 *   protocol, unparseable, non-string, blank) rejects the item **even
 *   when a valid `actionId` exists** — navigation is never silently
 *   converted into a host action. An absent `url` (`undefined`/`null`)
 *   still falls back to a button's host `actionId`.
 * - Items must carry a destination: a safe (possibly protocol-only) `url`
 *   for any type, or a host-owned `actionId` for buttons.
 * - Button-only presentation (`size`, `appearance`) is cleared on links.
 * - `openInNewWindow` only survives on items that navigate.
 *
 * Returns the sanitized item, or `null` when the item is invalid and must
 * be dropped. Never throws — even for malformed persisted JSON — so hosts
 * stay consistent with editor validation.
 */
export const sanitizeCallToActionItem = (
  item: ICallToActionItem | null | undefined,
): ICallToActionItem | null => {
  if (!isRecord(item as unknown)) return null;
  const source = item as ICallToActionItem;

  const id = trimOrUndefined(source.id);
  if (!id || id.length > CALL_TO_ACTION_GROUP_MAX_ID_LENGTH) return null;

  const label = trimOrUndefined(source.label);
  if (!label || label.length > CALL_TO_ACTION_GROUP_MAX_LABEL_LENGTH) return null;

  const type: CallToActionType = source.type === 'link' ? 'link' : DEFAULT_TYPE;

  // A URL is either absent (undefined/null) or an explicitly supplied
  // destination. An explicitly supplied but invalid or malformed URL
  // (unsafe protocol, unparseable, non-string, blank, oversized) rejects
  // the item — even when a valid actionId exists — so navigation is never
  // silently converted into a host action. Oversized URLs are rejected,
  // never truncated.
  const rawUrl = source.url;
  const url =
    rawUrl === undefined || rawUrl === null
      ? undefined
      : trimOrUndefined(rawUrl);
  if (rawUrl !== undefined && rawUrl !== null) {
    if (!isString(rawUrl)) return null;
    if (url === undefined) return null; // blank / whitespace-only
    if (url.length > CALL_TO_ACTION_GROUP_MAX_URL_LENGTH) return null;
    if (!isSafeCallToActionUrl(url)) return null;
  }

  const icon = trimOrUndefined(source.icon);
  if (icon && icon.length > CALL_TO_ACTION_GROUP_MAX_ACTION_ID_LENGTH) return null;

  const actionId =
    type === 'button' ? trimOrUndefined(source.actionId) : undefined;
  if (
    actionId &&
    actionId.length > CALL_TO_ACTION_GROUP_MAX_ACTION_ID_LENGTH
  ) {
    return null;
  }

  // A destination is mandatory: a safe URL for any type, or a host-owned
  // actionId for buttons. Items with neither are dropped.
  if (!url && !(type === 'button' && actionId)) return null;

  const sanitized: ICallToActionItem = {
    id,
    type,
    label,
  };

  if (icon) sanitized.icon = icon;
  if (url) {
    sanitized.url = url;
    sanitized.openInNewWindow = source.openInNewWindow === true;
  } else {
    sanitized.openInNewWindow = false;
    if (actionId) sanitized.actionId = actionId;
  }

  // Button-only presentation survives on buttons whether they navigate or
  // dispatch; links carry none of it.
  if (type === 'button') {
    sanitized.size = SIZES.includes(source.size as CallToActionSize)
      ? (source.size as CallToActionSize)
      : DEFAULT_SIZE;
    sanitized.appearance = APPEARANCES.includes(
      source.appearance as CallToActionAppearance,
    )
      ? (source.appearance as CallToActionAppearance)
      : DEFAULT_APPEARANCE;
  }

  return sanitized;
};

/**
 * Sanitizes a whole group: drops invalid items, enforces the collection
 * limit, preserves order and stable IDs, deduplicates ids, and never
 * throws on malformed persisted JSON (non-arrays, null entries, wrong
 * field types are tolerated by dropping the offending item).
 */
export const sanitizeCallToActionItems = (
  items: ICallToActionItem[] | null | undefined,
): ICallToActionItem[] => {
  if (!Array.isArray(items)) return [];
  const sanitized: ICallToActionItem[] = [];
  const seenIds = new Set<string>();
  for (const item of items) {
    if (sanitized.length >= CALL_TO_ACTION_GROUP_MAX_ITEMS) break;
    if (!item || typeof item !== 'object') continue;
    const clean = sanitizeCallToActionItem(item);
    if (!clean) continue;
    if (seenIds.has(clean.id)) continue;
    seenIds.add(clean.id);
    sanitized.push(clean);
  }
  return sanitized;
};

/**
 * Generates a fresh stable identifier for newly created items in edit mode.
 * Uses `crypto.randomUUID` when available with a collision-safe fallback.
 */
export const createCallToActionItemId = (): string => {
  const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return `cta-${cryptoApi.randomUUID()}`;
  }
  return `cta-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};
