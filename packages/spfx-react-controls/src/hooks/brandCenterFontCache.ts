/**
 * @module brandCenterFontCache
 *
 * **Internal module** — not exported from the package root. Shared caching
 * layer behind `useBrandCenterFonts`, implemented on top of `sessionStorage`:
 *
 * - **Page-refresh persistence (FOUT reduction)**: parsed font metadata is
 *   hydrated synchronously from `sessionStorage` so `@font-face` rules can be
 *   registered before the first paint of a refreshed page. Only metadata is
 *   cached — font binaries are downloaded lazily by the browser when a face
 *   is actually used, so caching reduces the flash of fallback fonts but the
 *   availability of the cached font *files* still ultimately determines when
 *   the brand fonts render.
 * - **Cross-instance dedupe**: concurrent `useBrandCenterFonts` mounts share
 *   one in-flight REST load per cache scope. Scopes whose authenticated user
 *   identity cannot be resolved bypass the cache entirely rather than sharing
 *   an "unknown" entry.
 * - **Scope isolation**: entries are keyed by tenant | site | user and the
 *   scope is embedded in the entry; a key/entry mismatch is treated as a
 *   corrupted entry, never served.
 * - **Stale-while-revalidate**: entries past their freshness TTL are still
 *   served (no flicker back to fallback fonts) while a background refresh
 *   runs; entries older than the absolute retention window
 *   (`BRAND_CENTER_FONT_MAX_AGE_MS`) are discarded.
 * - **Idempotent, ownership-aware CSS registration**: `@font-face` rules are
 *   tracked per owner (brand-center scope, or `static` for host-supplied
 *   fonts). Re-registration with unchanged metadata is a no-op and updated
 *   metadata replaces the owner's previous rules. Pruning and invalidation
 *   are scope-aware: they only remove registrations owned by the affected
 *   scope, never host-supplied static fonts or registrations still owned by
 *   another active scope/consumer.
 *
 * Every storage access is guarded: unavailable or throwing storage (private
 * mode, quota, disabled cookies) degrades to a no-op cache.
 */
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IBrandCenterFont } from '../models/IBrandCenterFonts';
import type { IBrandCenterFontsCacheEntry } from '../models/IBrandCenterFontsCacheEntry';

/** Freshness TTL — after this the entry is stale (served + background revalidated). */
export const BRAND_CENTER_FONT_FRESH_TTL_MS = 10 * 60 * 1000;
/** Absolute retention window — entries older than this are dropped, even as stale data. */
export const BRAND_CENTER_FONT_MAX_AGE_MS = 12 * 60 * 60 * 1000;

/** Storage key prefix used for every Brand Center font metadata entry. */
const STORAGE_KEY_PREFIX = 'spteck-brand-fonts:v1:';

const IDENTITY_UNKNOWN = 'unknown';

/** Clock-skew tolerance for `cachedAt` timestamps in the future. */
const CACHED_AT_FUTURE_TOLERANCE_MS = 5 * 60 * 1000;

/**
 * Result of a cache-orchestrated Brand Center load.
 *
 * - `available`: brand fonts were fetched; the cache module persists them.
 * - `unavailable`: the tenant has Brand Center disabled or unconfigured; the
 *   cache stays empty (negative results are never cached).
 * - `error`: the load failed; the cache is left untouched and the caller
 *   applies its existing fallback/error behavior.
 * - `superseded`: the load's scope was invalidated mid-flight (HTTP 401/403
 *   or a disabled-tenant transition on another consumer). The outcome is
 *   hidden: it must never be surfaced as brand data, used to decide cache
 *   survival, or registered as CSS. Callers fall back silently.
 */
export type IBrandCenterFontsLoadOutcome =
  | { status: 'available'; fonts: IBrandCenterFont[] }
  | { status: 'unavailable' }
  | { status: 'error'; error: Error }
  | { status: 'superseded' };

export interface IBrandCenterFontsCachePeek {
  /** Parsed brand font metadata cached for the scope. */
  fonts: IBrandCenterFont[];
  /** Epoch milliseconds when the entry was written. */
  cachedAt: number;
  /** `true` when the entry passed the freshness TTL and should be revalidated in the background. */
  isStale: boolean;
  /**
   * Cache scope this entry belongs to. Callers that register/update CSS on
   * behalf of the served entry pass this as `scopeKey` — never their own
   * current scope (a scope change between seeding and reading would attach
   * the entry's rules to the wrong owner).
   */
  scopeKey: string;
}

// ── In-memory state ──────────────────────────────────────────────────────

let hydratedFromSession = false;
const memoryCache = new Map<string, IBrandCenterFontsCacheEntry>();
const inflightByKey = new Map<string, Promise<IBrandCenterFontsLoadOutcome>>();
/**
 * Per-scope invalidation epochs: bumped on every invalidation so in-flight
 * loads that complete after an invalidation know their metadata is stale and
 * must not be persisted — and so their outcome is hidden from the shared
 * dedupe subscribers (they must not re-register CSS either).
 */
const invalidationEpochByKey = new Map<string, number>();

/**
 * Mounted hook instances subscribed per cache scope. Every mounted consumer
 * of a scope is notified when that scope is invalidated so none of them keeps
 * exposing the invalidated metadata.
 */
const mountedConsumersByKey = new Map<string, Set<() => void>>();

/** Invalidating notification signature used for scope subscribers. */
type IBrandCenterScopeInvalidationHandler = () => void;

// ── sessionStorage helpers (all guarded) ─────────────────────────────────

const getSessionStorage = (): Storage | undefined => {
  try {
    return typeof window !== 'undefined' && window.sessionStorage
      ? window.sessionStorage
      : undefined;
  } catch {
    // Accessing window.sessionStorage can throw when cookies are blocked.
    return undefined;
  }
};

const readRawEntry = (cacheKey: string): unknown => {
  const storage = getSessionStorage();
  if (!storage) return undefined;
  try {
    const raw = storage.getItem(STORAGE_KEY_PREFIX + cacheKey);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    // Corrupted JSON or storage failure — treat as a miss.
    return undefined;
  }
};

const writeRawEntry = (cacheKey: string, entry: IBrandCenterFontsCacheEntry): void => {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY_PREFIX + cacheKey, JSON.stringify(entry));
  } catch {
    // Quota or storage unavailability — the in-memory cache still serves this tab.
  }
};

const removeRawEntry = (cacheKey: string): void => {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY_PREFIX + cacheKey);
  } catch {
    // Best effort only.
  }
};

const clearStoredEntries = (): void => {
  const storage = getSessionStorage();
  if (!storage) return;
  try {
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const storageKey = storage.key(index);
      if (storageKey?.startsWith(STORAGE_KEY_PREFIX)) keys.push(storageKey);
    }
    keys.forEach((storageKey) => storage.removeItem(storageKey));
  } catch {
    // Best effort only.
  }
};

// ── Entry / metadata validation ──────────────────────────────────────────

// Rejects quote/backslash characters and ASCII control characters (C0/DEL)
// that could escape the quoted CSS contexts (`font-family: "…"`, `url("…")`)
// or the `data-brand-font` attribute the registry keys on. Names and URLs
// containing them are treated as corrupted entries so hostile storage can
// never inject CSS through the cache.
// The disable is deliberate: rejecting control characters is the whole point.
/* eslint-disable-next-line no-control-regex */
const UNSAFE_CSS_CONTENT = /["'\\\u0000-\u001F\u007F]/;

const isSafeCssIdentifier = (value: string): boolean =>
  value.trim().length > 0 && value.length <= 200 && !UNSAFE_CSS_CONTENT.test(value);

const isSafeFontUrl = (url: string): boolean =>
  /^https?:\/\//i.test(url) && !UNSAFE_CSS_CONTENT.test(url);

const isFaceShape = (face: unknown): face is { url: string; fontWeight: number; fontStyle: 'normal' | 'italic' } => {
  if (typeof face !== 'object' || face === null) return false;
  const candidate = face as Record<string, unknown>;
  return (
    typeof candidate.url === 'string' &&
    isSafeFontUrl(candidate.url) &&
    typeof candidate.fontWeight === 'number' &&
    Number.isFinite(candidate.fontWeight) &&
    candidate.fontWeight >= 1 &&
    candidate.fontWeight <= 1000 &&
    (candidate.fontStyle === 'normal' || candidate.fontStyle === 'italic')
  );
};

const isFontShape = (font: unknown): font is IBrandCenterFont => {
  if (typeof font !== 'object' || font === null) return false;
  const candidate = font as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    isSafeCssIdentifier(candidate.name) &&
    typeof candidate.isDefault === 'boolean' &&
    Array.isArray(candidate.fontFaces) &&
    candidate.fontFaces.every(isFaceShape)
  );
};

/**
 * Validates a parsed storage value. Returns `undefined` for anything that is
 * not a well-formed, in-window entry for this exact cache scope:
 *
 * - font family names and face URLs must be safe for CSS registration
 *   (no quote/backslash/control characters, URLs must be absolute http(s)),
 * - timestamps must be plausible (`cachedAt` not meaningfully in the future,
 *   `expiresAt` after `cachedAt`),
 * - the age must not exceed the documented absolute retention window
 *   (`BRAND_CENTER_FONT_MAX_AGE_MS`) — validated here so hostile metadata is
 *   rejected before it ever reaches `@font-face` registration, not only when
 *   it is served.
 */
const validateEntry = (cacheKey: string, raw: unknown): IBrandCenterFontsCacheEntry | undefined => {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const entry = raw as Partial<IBrandCenterFontsCacheEntry>;
  if (entry.version !== 1) return undefined;
  // Defense in depth: the embedded scope must match the key it was stored under.
  if (entry.cacheKey !== cacheKey) return undefined;
  if (
    typeof entry.cachedAt !== 'number' || !Number.isFinite(entry.cachedAt) ||
    typeof entry.expiresAt !== 'number' || !Number.isFinite(entry.expiresAt) ||
    !Array.isArray(entry.fonts) || !entry.fonts.every(isFontShape)
  ) {
    return undefined;
  }
  const now = Date.now();
  if (entry.cachedAt > now + CACHED_AT_FUTURE_TOLERANCE_MS) return undefined;
  if (entry.expiresAt <= entry.cachedAt) return undefined;
  if (now - entry.cachedAt > BRAND_CENTER_FONT_MAX_AGE_MS) {
    return undefined;
  }
  return entry as IBrandCenterFontsCacheEntry;
};

/**
 * Validates freshly parsed REST metadata before it is persisted or registered
 * as CSS — the same cache-grade checks used when hydrating sessionStorage,
 * applied on the write path too:
 *
 * - families with unsafe names or non-http(s)/unsafe face URLs are dropped
 *   individually;
 * - if every family fails validation the response is rejected outright
 *   (`undefined`) so callers treat a hostile/empty payload as unavailable
 *   instead of caching empty metadata or claiming brand availability.
 *
 * The input is never mutated; validation failures simply narrow the result.
 */
export const validateBrandCenterFontsMetadata = (
  fonts: IBrandCenterFont[],
): IBrandCenterFont[] | undefined => {
  if (!Array.isArray(fonts)) return undefined;
  const validated = fonts.filter(
    (font) => isFontShape(font) && font.fontFaces.length > 0,
  );
  if (validated.length !== fonts.length && validated.length === 0) {
    return undefined;
  }
  return validated;
};

/** Lazily hydrates the in-memory cache from sessionStorage once per module load. */
const ensureHydrated = (): void => {
  if (hydratedFromSession) return;
  hydratedFromSession = true;

  const storage = getSessionStorage();
  if (!storage) return;
  try {
    for (let index = 0; index < storage.length; index += 1) {
      const storageKey = storage.key(index);
      if (!storageKey?.startsWith(STORAGE_KEY_PREFIX)) continue;
      const cacheKey = storageKey.slice(STORAGE_KEY_PREFIX.length);
      const entry = validateEntry(cacheKey, readRawEntry(cacheKey));
      if (entry) memoryCache.set(cacheKey, entry);
    }
  } catch {
    // Iteration failure — fall back to network-only behavior.
  }
};

// ── Public API ───────────────────────────────────────────────────────────

/**
 * Builds the composite scope key (tenant | site | user) used to isolate and
 * dedupe Brand Center font metadata.
 *
 * The authenticated user identity is mandatory: when
 * `pageContext.user.loginName` is missing or blank the identity cannot be
 * resolved reliably and `undefined` is returned, so callers must bypass the
 * shared and persistent cache instead of all sharing one "unknown" entry.
 * `pageContext.aadInfo.tenantId` remains best-effort — hosts that omit it
 * share one per-tenant bucket of the "unknown" tenant.
 */
export const resolveBrandCenterFontCacheKey = (
  context: BaseComponentContext,
  baseUrl: string,
): string | undefined => {
  const pageContext = context.pageContext as
    | {
        user?: { loginName?: string };
        aadInfo?: { tenantId?: { toString(): string } | string };
      }
    | undefined;

  const loginName = pageContext?.user?.loginName?.trim();
  if (!loginName) return undefined;
  const userKey = loginName;

  const rawTenantId = pageContext?.aadInfo?.tenantId;
  const tenantKey =
    rawTenantId !== undefined && rawTenantId !== null && String(rawTenantId).length > 0
      ? String(rawTenantId)
      : IDENTITY_UNKNOWN;

  let siteKey = baseUrl.toLowerCase();
  try {
    // Normalize to origin + path (query/hash excluded) so different site
    // collections never share an entry while case/trailing-slash noise does.
    const url = new URL(baseUrl);
    siteKey = `${url.origin.toLowerCase()}${url.pathname.replace(/\/+$/, '').toLowerCase()}`;
  } catch {
    // Non-URL base — use it verbatim.
  }

  return `${tenantKey}|${siteKey}|${userKey}`;
};

/**
 * Synchronously reads the cached entry for a scope (hydrating sessionStorage
 * on first call). Returns `undefined` on a miss, on invalid or corrupt data
 * and once the documented absolute retention window
 * (`BRAND_CENTER_FONT_MAX_AGE_MS`) has passed. `isStale` marks entries past
 * the freshness TTL: they are safe to serve while a background revalidation
 * runs.
 */
export const peekBrandCenterFonts = (
  cacheKey: string | undefined,
): IBrandCenterFontsCachePeek | undefined => {
  if (cacheKey === undefined) return undefined;
  ensureHydrated();
  let entry = memoryCache.get(cacheKey);
  if (!entry) {
    entry = validateEntry(cacheKey, readRawEntry(cacheKey));
    if (entry) memoryCache.set(cacheKey, entry);
  }
  if (!entry) return undefined;

  if (Date.now() - entry.cachedAt > BRAND_CENTER_FONT_MAX_AGE_MS) {
    memoryCache.delete(cacheKey);
    removeRawEntry(cacheKey);
    return undefined;
  }

  return {
    fonts: entry.fonts,
    cachedAt: entry.cachedAt,
    isStale: Date.now() >= entry.expiresAt,
    scopeKey: cacheKey,
  };
};

/**
 * Removes the cached metadata for a scope from memory and sessionStorage AND
 * the `@font-face` registrations owned by that scope. Used when Brand Center
 * access is denied (HTTP 401/403) or the feature is disabled for the tenant —
 * cached metadata and its CSS must never survive those transitions.
 *
 * Registrations owned by other scopes (other users/sites on the same page)
 * and host-supplied static registrations are preserved; a family name that is
 * still registered by another scope keeps its rules. Passing no cache key
 * (identity could not be resolved) invalidates nothing.
 */
export const invalidateBrandCenterFonts = (cacheKey: string | undefined): void => {
  if (cacheKey === undefined) return;
  memoryCache.delete(cacheKey);
  removeRawEntry(cacheKey);
  invalidationEpochByKey.set(cacheKey, (invalidationEpochByKey.get(cacheKey) ?? 0) + 1);
  removeRegistrationsForOwner(brandCenterOwnerKey(cacheKey));
  // Release every mounted consumer of the scope: none may keep exposing the
  // invalidated metadata. (Intentionally NOT bumping any fetch generation —
  // consumers decide how to react via the notification callback.)
  const consumers = mountedConsumersByKey.get(cacheKey);
  if (consumers) {
    consumers.forEach((notify) => notify());
  }
};

/**
 * Current invalidation epoch of a scope (0 while never invalidated). The
 * epoch travels with every load result so consumers can detect an
 * invalidation that raced their own cache read or in-flight fetch.
 */
export const getBrandCenterCacheEpoch = (cacheKey: string | undefined): number =>
  cacheKey === undefined ? 0 : invalidationEpochByKey.get(cacheKey) ?? 0;

/**
 * Subscribes a mounted consumer to invalidations of `cacheKey`. The callback
 * runs on every invalidation of that scope — including invalidations
 * triggered indirectly through this instance's own cache-clearing path —
 * with the current epoch so the instance can distinguish an invalidation
 * that raced its own load from the steady state. Returns an unsubscribe
 * function (call on scope change/unmount). Invalidations delivered while the
 * consumer is unmounted are not replayed — a fresh mount reads the (already
 * invalidated) cache synchronously and observes its current epoch via
 * `getBrandCenterCacheEpoch`.
 */
export const subscribeBrandCenterScopeInvalidation = (
  cacheKey: string,
  onInvalidate: IBrandCenterScopeInvalidationHandler,
): (() => void) => {
  let consumers = mountedConsumersByKey.get(cacheKey);
  if (!consumers) {
    consumers = new Set();
    mountedConsumersByKey.set(cacheKey, consumers);
  }
  consumers.add(onInvalidate);
  let unsubscribed = false;
  return () => {
    if (unsubscribed) return;
    unsubscribed = true;
    const current = mountedConsumersByKey.get(cacheKey);
    if (!current) return;
    current.delete(onInvalidate);
    if (current.size === 0) mountedConsumersByKey.delete(cacheKey);
  };
};

/**
 * Applies the cache-grade REST metadata validation gate to an `available`
 * load outcome — used on every loading path, including the cache-bypassing
 * ones (unresolved identities) that persist nothing: hostile families/URLs
 * are dropped individually and an all-hostile payload becomes a negative
 * result, so invalid metadata can never reach CSS registration.
 */
const validateAvailableOutcome = async (
  loadResult: Promise<IBrandCenterFontsLoadOutcome>,
): Promise<IBrandCenterFontsLoadOutcome> => {
  const outcome = await loadResult;
  if (outcome.status !== 'available') return outcome;
  const validated = validateBrandCenterFontsMetadata(outcome.fonts);
  if (validated === undefined) {
    return { status: 'unavailable' };
  }
  return validated.length === outcome.fonts.length
    ? outcome
    : { status: 'available', fonts: validated };
};

/**
 * Loads `load`'d fonts bypassing all shared state: the user identity could
 * not be resolved reliably, so no entry is read, shared, persisted or
 * invalidated. Used when a mounted consumer transitions from a resolved to
 * an unresolvable identity — the load runs as a private request and its
 * result is returned to its caller only. Metadata validation still applies.
 */
export const loadBrandCenterFontsUnscoped = (
  load: () => Promise<IBrandCenterFontsLoadOutcome>,
): Promise<IBrandCenterFontsLoadOutcome> => validateAvailableOutcome(load());

/**
 * Runs `load` with cross-instance dedupe and persists successful metadata.
 *
 * Concurrent calls for the same scope share one in-flight promise, so two
 * `useBrandCenterFonts` instances mounting on the same page issue one REST
 * round-trip. `available` outcomes are persisted for this tab session;
 * `unavailable`/`error` outcomes leave the cache untouched (callers decide
 * whether to invalidate).
 *
 * When `cacheKey` is `undefined` the user identity could not be resolved:
 * both the dedupe map and the persistent cache are bypassed — the load runs
 * as a private, unshared request and nothing is persisted under a shared
 * "unknown" entry.
 */
export const loadBrandCenterFonts = (
  cacheKey: string | undefined,
  load: () => Promise<IBrandCenterFontsLoadOutcome>,
): Promise<IBrandCenterFontsLoadOutcome> => {
  // Unresolvable identity: nothing is shared or persisted, but the metadata
  // validation gate still applies before the result reaches any caller.
  if (cacheKey === undefined) return validateAvailableOutcome(load());

  const existing = inflightByKey.get(cacheKey);
  if (existing) return existing;

  // Bumped by invalidateBrandCenterFonts whenever this scope is reset, so a
  // load whose response arrives after an invalidation (e.g. a concurrent
  // 401/403 or a disabled-tenant transition on the same scope) is hidden:
  // never persisted, never returned as `available`, never CSS-registered.
  const epochAtStart = invalidationEpochByKey.get(cacheKey) ?? 0;

  const promise = (async (): Promise<IBrandCenterFontsLoadOutcome> => {
    const outcome = await load();
    // Only data-bearing outcomes are hidden by an invalidation epoch change:
    // an `available` response must never be exposed/persisted for a scope
    // that was invalidated mid-flight, and a negative outcome raced by an
    // invalidation must never claim "unavailable" over an error actually
    // observed (the invalidating load surfaces its own error). Real errors
    // pass through — their application is guarded by cache survival.
    const invalidatedMidFlight =
      (invalidationEpochByKey.get(cacheKey) ?? 0) !== epochAtStart;
    if (invalidatedMidFlight && outcome.status !== 'error') {
      return { status: 'superseded' };
    }
    if (outcome.status === 'available') {
      // Cache-grade validation on the WRITE path: hostile names/URLs are
      // dropped before storage, and a payload whose metadata fails
      // validation outright becomes a negative result instead of being
      // cached or registered.
      const validated = validateBrandCenterFontsMetadata(outcome.fonts);
      if (validated === undefined) {
        return { status: 'unavailable' };
      }
      const resolved: IBrandCenterFontsLoadOutcome =
        validated.length === outcome.fonts.length
          ? outcome
          : { status: 'available', fonts: validated };
      const now = Date.now();
      const entry: IBrandCenterFontsCacheEntry = {
        version: 1,
        cacheKey,
        cachedAt: now,
        expiresAt: now + BRAND_CENTER_FONT_FRESH_TTL_MS,
        fonts: validated,
      };
      memoryCache.set(cacheKey, entry);
      writeRawEntry(cacheKey, entry);
      return resolved;
    }
    return outcome;
  })();

  inflightByKey.set(cacheKey, promise);
  void promise.finally(() => {
    inflightByKey.delete(cacheKey);
  });

  return promise;
};

// ── Idempotent, ownership-aware @font-face registration ──────────────────

/** Owner key for host-supplied (static) font registrations. */
const STATIC_OWNER = 'static';

/** Owner key builder for Brand Center registrations of a cache scope. */
const brandCenterOwnerKey = (cacheKey: string | undefined): string =>
  `brand-center:${cacheKey ?? ''}`;

interface IRegisteredFontFamily {
  /** Signature of the currently registered faces for the family. */
  signature: string;
  element: HTMLStyleElement;
}

/**
 * Registry of injected `@font-face` style elements, keyed by
 * `${ownerKey}\u0000${familyName}`. Ownership (Brand Center scope or
 * `static`) is part of the key so pruning and invalidation are scope-aware:
 * they can only ever remove registrations of their own owner, never
 * host-supplied static fonts or registrations owned by another active scope.
 */
const registeredFamilies = new Map<string, IRegisteredFontFamily>();

/** Test-only reset of the CSS registry (removes injected style elements). */
export const resetBrandCenterFontCssRegistry = (): void => {
  registeredFamilies.forEach((registered) => registered.element.remove());
  registeredFamilies.clear();
};

/** Removes every registration owned by `ownerKey` (and its style element). */
const removeRegistrationsForOwner = (ownerKey: string): void => {
  registeredFamilies.forEach((registered, registryKey) => {
    if (registryKey.startsWith(`${ownerKey}\u0000`)) {
      registered.element.remove();
      registeredFamilies.delete(registryKey);
    }
  });
};

const buildFaceCss = (font: IBrandCenterFont): string[] =>
  font.fontFaces.map((face) => {
    const ext = face.url.split('.').pop()?.split('?')[0]?.toLowerCase() ?? '';
    const formatMap: Record<string, string> = {
      woff2: 'woff2',
      woff: 'woff',
      ttf: 'truetype',
      otf: 'opentype',
      eot: 'embedded-opentype',
    };
    const format = formatMap[ext] ?? 'woff2';
    return `@font-face {
  font-family: "${font.name}";
  src: url("${face.url}") format("${format}");
  font-weight: ${face.fontWeight};
  font-style: ${face.fontStyle};
  font-display: swap;
}`;
  });

export interface IRegisterBrandCenterFontFacesOptions {
  /**
   * Registration owner. `'static'` marks host-supplied fonts that are never
   * pruned or invalidated by Brand Center loads; `'brand-center'` (the
   * default) registers the rules as owned by `scopeKey`.
   */
  source?: 'static' | 'brand-center';
  /** Cache scope owning the registration — required for `'brand-center'`. */
  scopeKey?: string;
}

/**
 * Registers (or updates) `@font-face` rules for the given fonts on behalf of
 * an owner. Idempotent: a family whose faces are unchanged is left untouched;
 * a family with changed metadata gets its single style element replaced, so
 * no stale rules survive a metadata update.
 *
 * Ownership is scoped: a `'brand-center'` registration never overwrites (or
 * claims ownership of) a `'static'` registration of the same family name,
 * and each Brand Center scope owns its registrations independently.
 */
export const registerBrandCenterFontFaces = (
  fonts: IBrandCenterFont[],
  options: IRegisterBrandCenterFontFacesOptions = {},
): void => {
  if (typeof document === 'undefined') return;

  const ownerKey =
    options.source === 'static' ? STATIC_OWNER : brandCenterOwnerKey(options.scopeKey);

  fonts.forEach((font) => {
    if (!font.fontFaces || font.fontFaces.length === 0) return;

    const signature = JSON.stringify(
      font.fontFaces.map((face) => [face.url, face.fontWeight, face.fontStyle]),
    );
    const registryKey = `${ownerKey}\u0000${font.name}`;
    const existing = registeredFamilies.get(registryKey);
    if (existing?.signature === signature) {
      // Unchanged registration — keep the existing element as-is.
      return;
    }

    const css = buildFaceCss(font).join('\n');
    if (existing) {
      existing.element.textContent = css;
      existing.signature = signature;
      return;
    }

    const style = document.createElement('style');
    style.setAttribute('data-brand-font', font.name);
    style.textContent = css;
    document.head.appendChild(style);
    registeredFamilies.set(registryKey, { signature, element: style });
  });
};

/**
 * Removes `@font-face` rules owned by `options.scopeKey` for families that
 * are not part of `fonts` (or all of them when `fonts` is empty), so metadata
 * updates that drop a family do not leave stale `@font-face` rules behind.
 *
 * Pruning is strictly ownership-scoped: registrations owned by other Brand
 * Center scopes (other users/sites consuming the same page) and host-supplied
 * static registrations of the same family name are never removed.
 */
export const pruneBrandCenterFontFaces = (
  fonts: IBrandCenterFont[],
  options: { scopeKey?: string } = {},
): void => {
  if (typeof document === 'undefined') return;
  const ownerKey = brandCenterOwnerKey(options.scopeKey);
  const allowed = new Set(fonts.map((font) => font.name));
  registeredFamilies.forEach((registered, registryKey) => {
    if (!registryKey.startsWith(`${ownerKey}\u0000`)) return;
    const family = registryKey.slice(ownerKey.length + 1);
    if (!allowed.has(family)) {
      registered.element.remove();
      registeredFamilies.delete(registryKey);
    }
  });
};

/**
 * Test-only: clears the in-memory cache and the in-flight map WITHOUT
 * touching sessionStorage — simulates a fresh document in the same tab, so
 * the next access re-hydrates from storage.
 */
export const resetBrandCenterFontsMemoryForTests = (): void => {
  hydratedFromSession = false;
  memoryCache.clear();
  inflightByKey.clear();
  invalidationEpochByKey.clear();
  mountedConsumersByKey.clear();
};

/**
 * Test-only: clears every in-memory/sessionStorage cache state so each test
 * starts cold. Removes all `@font-face` style elements as well.
 */
export const resetBrandCenterFontCacheForTests = (): void => {
  hydratedFromSession = false;
  memoryCache.clear();
  inflightByKey.clear();
  invalidationEpochByKey.clear();
  mountedConsumersByKey.clear();
  resetBrandCenterFontCssRegistry();
  clearStoredEntries();
};

/**
 * Seed helper for regression tests: writes an entry straight into storage,
 * going through the SAME validation as the real write path (corrupt or
 * out-of-scope seeds must behave exactly like corrupted storage — missed
 * AND never present in the in-memory cache).
 */
export const writeBrandCenterFontsCacheEntryForTests = (
  entry: IBrandCenterFontsCacheEntry,
): void => {
  hydratedFromSession = true;
  const validated = validateEntry(entry.cacheKey, entry);
  if (validated) {
    // Keep the hydrated in-memory cache in sync with storage so a peek right
    // after seeding observes the entry (mirrors the production write path).
    memoryCache.set(entry.cacheKey, validated);
  } else {
    memoryCache.delete(entry.cacheKey);
  }
  writeRawEntry(entry.cacheKey, entry);
};

/** Test-only read of the stored entry (validated against its scope). */
export const readBrandCenterFontsCacheEntryForTests = (
  cacheKey: string,
): IBrandCenterFontsCacheEntry | undefined => {
  ensureHydrated();
  return validateEntry(cacheKey, readRawEntry(cacheKey));
};