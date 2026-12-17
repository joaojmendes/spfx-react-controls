/**
 * @module brandCenterFontCache
 *
 * **Internal module** — not exported from the package root. Shared caching
 * layer behind `useBrandCenterFonts`, implemented on top of `sessionStorage`:
 *
 * - **Page-refresh persistence (FOUT elimination)**: parsed font metadata is
 *   hydrated synchronously from `sessionStorage` so `@font-face` rules can be
 *   registered before the first paint of a refreshed page. Only metadata is
 *   cached — font binaries are downloaded lazily by the browser when a face
 *   is actually used.
 * - **Cross-instance dedupe**: concurrent `useBrandCenterFonts` mounts share
 *   one in-flight REST load per cache scope.
 * - **Scope isolation**: entries are keyed by tenant | site | user and the
 *   scope is embedded in the entry; a key/entry mismatch is treated as a
 *   corrupted entry, never served.
 * - **Stale-while-revalidate**: entries past their freshness TTL are still
 *   served (no FOUT flicker back to fallback fonts) while a background
 *   refresh runs; entries older than the absolute retention window are
 *   discarded.
 * - **Idempotent CSS registration**: `@font-face` rules are tracked per font
 *   family, so re-registration with unchanged metadata is a no-op and
 *   updated metadata replaces the previous rules instead of leaving stale
 *   `@font-face` declarations behind.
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

/**
 * Result of a cache-orchestrated Brand Center load.
 *
 * - `available`: brand fonts were fetched; the cache module persists them.
 * - `unavailable`: the tenant has Brand Center disabled or unconfigured; the
 *   cache stays empty (negative results are never cached).
 * - `error`: the load failed; the cache is left untouched and the caller
 *   applies its existing fallback/error behavior.
 */
export type IBrandCenterFontsLoadOutcome =
  | { status: 'available'; fonts: IBrandCenterFont[] }
  | { status: 'unavailable' }
  | { status: 'error'; error: Error };

export interface IBrandCenterFontsCachePeek {
  /** Parsed brand font metadata cached for the scope. */
  fonts: IBrandCenterFont[];
  /** Epoch milliseconds when the entry was written. */
  cachedAt: number;
  /** `true` when the entry passed the freshness TTL and should be revalidated in the background. */
  isStale: boolean;
}

// ── In-memory state ──────────────────────────────────────────────────────

let hydratedFromSession = false;
const memoryCache = new Map<string, IBrandCenterFontsCacheEntry>();
const inflightByKey = new Map<string, Promise<IBrandCenterFontsLoadOutcome>>();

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

// ── Entry validation ─────────────────────────────────────────────────────

const isFaceShape = (face: unknown): face is { url: string; fontWeight: number; fontStyle: 'normal' | 'italic' } => {
  if (typeof face !== 'object' || face === null) return false;
  const candidate = face as Record<string, unknown>;
  return (
    typeof candidate.url === 'string' &&
    candidate.url.length > 0 &&
    typeof candidate.fontWeight === 'number' &&
    Number.isFinite(candidate.fontWeight) &&
    (candidate.fontStyle === 'normal' || candidate.fontStyle === 'italic')
  );
};

const isFontShape = (font: unknown): font is IBrandCenterFont => {
  if (typeof font !== 'object' || font === null) return false;
  const candidate = font as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.isDefault === 'boolean' &&
    Array.isArray(candidate.fontFaces) &&
    candidate.fontFaces.every(isFaceShape)
  );
};

const entryMaxAge =
  BRAND_CENTER_FONT_MAX_AGE_MS + BRAND_CENTER_FONT_FRESH_TTL_MS;

/**
 * Validates a parsed storage value. Returns `undefined` for anything that is
 * not a well-formed, in-window entry for this exact cache scope.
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
  if (Date.now() - entry.cachedAt > entryMaxAge) {
    return undefined;
  }
  return entry as IBrandCenterFontsCacheEntry;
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
 * `pageContext.user.loginName` and `pageContext.aadInfo.tenantId` are read
 * defensively: hosts that omit them share one entry per site, while real
 * SPFx hosts get per-user and per-tenant isolation.
 */
export const resolveBrandCenterFontCacheKey = (
  context: BaseComponentContext,
  baseUrl: string,
): string => {
  const pageContext = context.pageContext as
    | {
        user?: { loginName?: string };
        aadInfo?: { tenantId?: { toString(): string } | string };
      }
    | undefined;

  const loginName = pageContext?.user?.loginName?.trim();
  const userKey = loginName && loginName.length > 0 ? loginName : IDENTITY_UNKNOWN;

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
 * on first call). Returns `undefined` on a miss, on corrupt data and once the
 * absolute retention window has passed. `isStale` marks entries past the
 * freshness TTL: they are safe to serve while a background revalidation runs.
 */
export const peekBrandCenterFonts = (cacheKey: string): IBrandCenterFontsCachePeek | undefined => {
  ensureHydrated();
  let entry = memoryCache.get(cacheKey);
  if (!entry) {
    entry = validateEntry(cacheKey, readRawEntry(cacheKey));
    if (entry) memoryCache.set(cacheKey, entry);
  }
  if (!entry) return undefined;

  if (Date.now() - entry.cachedAt > entryMaxAge) {
    memoryCache.delete(cacheKey);
    removeRawEntry(cacheKey);
    return undefined;
  }

  return {
    fonts: entry.fonts,
    cachedAt: entry.cachedAt,
    isStale: Date.now() >= entry.expiresAt,
  };
};

/**
 * Removes the cached entry for a scope from memory and sessionStorage. Used
 * when Brand Center access is denied or the feature is disabled for the
 * tenant — cached metadata must never survive those transitions.
 */
export const invalidateBrandCenterFonts = (cacheKey: string): void => {
  memoryCache.delete(cacheKey);
  removeRawEntry(cacheKey);
};

/**
 * Runs `load` with cross-instance dedupe and persists successful metadata.
 *
 * Concurrent calls for the same scope share one in-flight promise, so two
 * `useBrandCenterFonts` instances mounting on the same page issue one REST
 * round-trip. `available` outcomes are persisted for this tab session;
 * `unavailable`/`error` outcomes leave the cache untouched (callers decide
 * whether to invalidate).
 */
export const loadBrandCenterFonts = (
  cacheKey: string,
  load: () => Promise<IBrandCenterFontsLoadOutcome>,
): Promise<IBrandCenterFontsLoadOutcome> => {
  const existing = inflightByKey.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<IBrandCenterFontsLoadOutcome> => {
    const outcome = await load();
    if (outcome.status === 'available') {
      const now = Date.now();
      const entry: IBrandCenterFontsCacheEntry = {
        version: 1,
        cacheKey,
        cachedAt: now,
        expiresAt: now + BRAND_CENTER_FONT_FRESH_TTL_MS,
        fonts: outcome.fonts,
      };
      memoryCache.set(cacheKey, entry);
      writeRawEntry(cacheKey, entry);
    }
    return outcome;
  })();

  inflightByKey.set(cacheKey, promise);
  void promise.finally(() => {
    inflightByKey.delete(cacheKey);
  });

  return promise;
};

// ── Idempotent @font-face registration ───────────────────────────────────

interface IRegisteredFontFamily {
  /** Signature of the currently registered faces for the family. */
  signature: string;
  /** `true` for rules injected by `registerBrandCenterFontFaces` (prunable). */
  isBrandCenterSource: boolean;
  element: HTMLStyleElement;
}

const registeredFamilies = new Map<string, IRegisteredFontFamily>();

/** Test-only reset of the CSS registry (removes injected style elements). */
export const resetBrandCenterFontCssRegistry = (): void => {
  registeredFamilies.forEach((registered) => registered.element.remove());
  registeredFamilies.clear();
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

/**
 * Registers (or updates) `@font-face` rules for the given fonts. Idempotent:
 * a family whose faces are unchanged is left untouched; a family with
 * changed metadata gets its single style element replaced, so no stale rules
 * survive an metadata update.
 */
export const registerBrandCenterFontFaces = (fonts: IBrandCenterFont[]): void => {
  if (typeof document === 'undefined') return;

  fonts.forEach((font) => {
    if (!font.fontFaces || font.fontFaces.length === 0) return;

    const signature = JSON.stringify(
      font.fontFaces.map((face) => [face.url, face.fontWeight, face.fontStyle]),
    );
    const existing = registeredFamilies.get(font.name);
    if (existing?.signature === signature) {
      // Unchanged registration — keep the existing element as-is.
      existing.isBrandCenterSource = true;
      return;
    }

    const css = buildFaceCss(font).join('\n');
    if (existing) {
      existing.element.textContent = css;
      existing.signature = signature;
      existing.isBrandCenterSource = true;
      return;
    }

    const style = document.createElement('style');
    style.setAttribute('data-brand-font', font.name);
    style.textContent = css;
    document.head.appendChild(style);
    registeredFamilies.set(font.name, { signature, isBrandCenterSource: true, element: style });
  });
};

/**
 * Removes Brand Center sourced `@font-face` rules for families that are not
 * part of `fonts` (or all of them when `fonts` is empty), so metadata updates
 * that drop a family do not leave stale `@font-face` rules behind. Entries
 * registered through other paths (e.g. statically supplied fonts) are kept.
 */
export const pruneBrandCenterFontFaces = (fonts: IBrandCenterFont[]): void => {
  if (typeof document === 'undefined') return;
  const allowed = new Set(fonts.map((font) => font.name));
  registeredFamilies.forEach((registered, family) => {
    if (registered.isBrandCenterSource && !allowed.has(family)) {
      registered.element.remove();
      registeredFamilies.delete(family);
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
};

/**
 * Test-only: clears every in-memory/sessionStorage cache state so each test
 * starts cold. Removes all `@font-face` style elements as well.
 */
export const resetBrandCenterFontCacheForTests = (): void => {
  hydratedFromSession = false;
  memoryCache.clear();
  inflightByKey.clear();
  resetBrandCenterFontCssRegistry();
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

/** Seed helper for regression tests: writes an entry straight into storage. */
export const writeBrandCenterFontsCacheEntryForTests = (
  entry: IBrandCenterFontsCacheEntry,
): void => {
  memoryCache.delete(entry.cacheKey);
  hydratedFromSession = true;
  writeRawEntry(entry.cacheKey, entry);
};

/** Test-only read of the stored entry (validated against its scope). */
export const readBrandCenterFontsCacheEntryForTests = (
  cacheKey: string,
): IBrandCenterFontsCacheEntry | undefined => {
  ensureHydrated();
  return validateEntry(cacheKey, readRawEntry(cacheKey));
};