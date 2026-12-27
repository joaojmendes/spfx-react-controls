/**
 * Typed failure categories of theme storage operations (doc §9). Providers
 * never throw raw transport errors; they map every failure onto one of
 * these codes so the UI can react predictably (preserve draft, offer
 * retry, hide edit chrome).
 */
export type IThemeStorageErrorCode =
  /** Confirmed absent — never used for permission/network/parse failures. */
  | "notFound"
  /** The user lacks effective rights for the operation. */
  | "forbidden"
  /** The expected revision is stale; someone else saved first. */
  | "conflict"
  /** The stored/pending document failed validation. */
  | "invalidDocument"
  /** Throttled; a bounded retry may succeed. */
  | "throttled"
  /** Transport or service failure; outcome of a write may be ambiguous. */
  | "unavailable"
  /** The provider cannot support the operation (e.g. no create). */
  | "unsupportedVersion";