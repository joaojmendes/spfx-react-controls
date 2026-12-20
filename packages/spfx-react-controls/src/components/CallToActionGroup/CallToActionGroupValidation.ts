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

/** Maximum URL length (characters). */
export const CALL_TO_ACTION_GROUP_MAX_URL_LENGTH = 2048;

/** Maximum opaque action identifier length (characters). */
export const CALL_TO_ACTION_GROUP_MAX_ACTION_ID_LENGTH = 128;

/** Container width below which items go full width, by default. */
export const CALL_TO_ACTION_GROUP_NARROW_THRESHOLD = 480;

/** Protocols allowed in item URLs. Internal-only routes are the host's choice via actionId. */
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

/** Whether a URL passes the protocol allowlist (rejects javascript:, data:, etc.). */
export const isSafeCallToActionUrl = (url: string | undefined): boolean => {
  if (url === undefined) return true; // Links without URL render disabled.
  const trimmed = url.trim();
  if (trimmed === '') return false;
  if (trimmed.length > CALL_TO_ACTION_GROUP_MAX_URL_LENGTH) return false;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  return ALLOWED_URL_PROTOCOLS.includes(parsed.protocol);
};

const trimTo = (value: string | undefined, max: number): string | undefined => {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  if (trimmed === '') return undefined;
  return trimmed.length > max ? trimmed.slice(0, max) : trimmed;
};

/**
 * Sanitizes one item: trims strings, clamps limits, enforces the protocol
 * allowlist, and falls back to documented defaults for invalid option values.
 * Invalid items (empty label, unsafe URL) are dropped by `sanitizeCallToActionItems`.
 */
export const sanitizeCallToActionItem = (
  item: ICallToActionItem,
): ICallToActionItem | null => {
  const label = trimTo(item.label, CALL_TO_ACTION_GROUP_MAX_LABEL_LENGTH);
  if (!label) return null;

  const type: CallToActionType = item.type === 'link' ? 'link' : DEFAULT_TYPE;

  const size: CallToActionSize = SIZES.includes(item.size as CallToActionSize)
    ? (item.size as CallToActionSize)
    : DEFAULT_SIZE;

  const appearance: CallToActionAppearance = APPEARANCES.includes(
    item.appearance as CallToActionAppearance,
  )
    ? (item.appearance as CallToActionAppearance)
    : DEFAULT_APPEARANCE;

  const url = trimTo(item.url, CALL_TO_ACTION_GROUP_MAX_URL_LENGTH);
  if (type === 'link' && !isSafeCallToActionUrl(url ?? '')) return null;

  const sanitized: ICallToActionItem = {
    id: trimTo(item.id, 128) ?? item.id,
    type,
    label,
    size,
    appearance,
    openInNewWindow: type === 'link' && item.openInNewWindow === true,
  };

  const icon = trimTo(item.icon, CALL_TO_ACTION_GROUP_MAX_ACTION_ID_LENGTH);
  if (icon) sanitized.icon = icon;

  const actionId = trimTo(item.actionId, CALL_TO_ACTION_GROUP_MAX_ACTION_ID_LENGTH);
  if (actionId) sanitized.actionId = actionId;

  if (type === 'link' && url) sanitized.url = url;

  return sanitized;
};

/**
 * Sanitizes a whole group: drops invalid items, enforces the collection
 * limit, preserves order and stable IDs, and never mutates the input.
 */
export const sanitizeCallToActionItems = (
  items: ICallToActionItem[] | undefined,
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