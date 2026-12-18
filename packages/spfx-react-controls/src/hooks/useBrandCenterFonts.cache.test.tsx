// @vitest-environment happy-dom

// Regression tests for the shared sessionStorage-backed caching layer behind
// `useBrandCenterFonts`:
//
// - Cache hydration: a refreshed page (fresh hook mount, warm storage) serves
//   the cached metadata synchronously and registers @font-face rules with no
//   REST round-trip.
// - Concurrent request dedupe: two instances mounting simultaneously share a
//   single REST round-trip.
// - Scope isolation: entries never cross tenant (aadInfo), site (siteUrl) or
//   user (pageContext.user.loginName) boundaries.
// - Expiration: entries past the freshness TTL are served while a background
//   revalidation refreshes them; entries past the absolute retention window
//   are dropped and never served.
// - Refresh: `refresh()` bypasses a fresh cache entry.
// - Failures: corrupted entries and cold failures behave gracefully; cached
//   metadata is invalidated on HTTP 403 and on a disabled Brand Center.
// - CSS registration: metadata updates replace the @font-face rules instead
//   of leaving stale rules behind.

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBrandCenterFonts, type IUseBrandCenterFontsReturn } from "./useBrandCenterFonts";
import {
  resolveBrandCenterFontCacheKey,
  peekBrandCenterFonts,
  invalidateBrandCenterFonts,
  readBrandCenterFontsCacheEntryForTests,
  writeBrandCenterFontsCacheEntryForTests,
  resetBrandCenterFontsMemoryForTests,
  resetBrandCenterFontCssRegistry,
  resetBrandCenterFontCacheForTests,
  BRAND_CENTER_FONT_FRESH_TTL_MS,
} from "./brandCenterFontCache";
import { SPFxContext } from "../spfx/SPFxContext";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WEB = "https://contoso.sharepoint.com/sites/branding";

let openRoots: Root[] = [];

afterEach(async () => {
  for (const root of openRoots) {
    await React.act(async () => root.unmount());
  }
  openRoots = [];
  document.body.replaceChildren();
  document.head
    .querySelectorAll('style[data-brand-font]')
    .forEach((style) => style.remove());
  resetBrandCenterFontCacheForTests();
  vi.restoreAllMocks();
});

const response = (body: unknown, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: status === 200 ? "OK" : "Error",
  json: async () => body,
});

function brandCenterConfiguration(overrides: Record<string, unknown> = {}) {
  return {
    BrandFontLibraryId: "00000000-0000-0000-0000-000000000001",
    BrandFontLibraryUrl: `${WEB}/Brand%20Center/Fonts`,
    SiteUrl: WEB,
    IsBrandCenterSiteFeatureEnabled: true,
    ...overrides,
  };
}

/**
 * A gated context whose responses stay pending until `release()` is called —
 * the seam used to observe concurrent mounts sharing one in-flight load.
 */
interface IContextWithIdentity extends BaseComponentContext {
  urls: string[];
  release: () => void;
  calls: number;
}

function mockContextWithIdentity(
  routes: {
    config?: { body: unknown; status?: number };
    items?: { body: unknown; status?: number } | (() => { body: unknown; status?: number });
  } = {},
  // The shared cache is only used when the user identity is resolvable
  // (anonymous contexts bypass it — see useBrandCenterFonts.regressions.test).
  // Cache tests therefore default every context to a real identity.
  identity: { loginName?: string; tenantId?: string } = {
    loginName: "alice@contoso.com",
    tenantId: "tenant-1",
  },
  options: { gated?: boolean } = {},
): IContextWithIdentity {
  const urls: string[] = [];
  let resolveGate!: () => void;
  const gate = options.gated
    ? new Promise<void>((resolve) => {
        resolveGate = resolve;
      })
    : Promise.resolve();
  const get = vi.fn(async (url: string) => {
    urls.push(url);
    await gate;
    if (url.includes("SP.BrandCenter/Configuration")) {
      const route = routes.config;
      return response(route?.body ?? brandCenterConfiguration(), route?.status);
    }
    const route = typeof routes.items === "function" ? routes.items() : routes.items;
    if (!route) return response({ value: [] });
    return response(route.body, route.status);
  });

  const context = {
    spHttpClient: { get },
    pageContext: {
      web: { absoluteUrl: WEB },
      ...(identity.loginName ? { user: { loginName: identity.loginName } } : {}),
      ...(identity.tenantId ? { aadInfo: { tenantId: identity.tenantId, toString: () => identity.tenantId } } : {}),
    },
  } as unknown as IContextWithIdentity;

  (context as IContextWithIdentity & { urls: string[] }).urls = urls;
  (context as IContextWithIdentity & { release: () => void }).release = () => resolveGate();
  Object.defineProperty(context, "calls", {
    get: () => urls.filter((u) => u.includes("SP.BrandCenter/Configuration")).length,
  });
  return context;
}

/** Items response with a single family named `familyName`. */
const itemsFor = (familyName: string) => ({
  value: [
    {
      Id: 1,
      FileLeafRef: `${familyName.replace(/\s/g, "")}-Regular.woff2`,
      FileRef: `${WEB}/Brand Center/Fonts/${familyName}.woff2`,
      OData__SPFontFamilyName: familyName,
      OData__SPFontFaces: ["Regular"],
      OData__SPFontVisible: true,
      File: {
        Name: `${familyName.replace(/\s/g, "")}-Regular.woff2`,
        ServerRelativeUrl: `/sites/branding/Brand Center/Fonts/${familyName}.woff2`,
      },
    },
  ],
});

interface IHarness {
  current: () => IUseBrandCenterFontsReturn;
  refresh: () => Promise<void>;
}

async function mountHook(
  context: BaseComponentContext,
  options: Parameters<typeof useBrandCenterFonts>[0] = {},
): Promise<IHarness> {
  let latest: IUseBrandCenterFontsReturn | undefined;
  const Probe: React.FunctionComponent = () => {
    latest = useBrandCenterFonts(options);
    return null;
  };

  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  openRoots.push(root);
  await React.act(async () => {
    root.render(
      <SPFxContext.Provider value={context}>
        <Probe />
      </SPFxContext.Provider>,
    );
  });
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  return {
    current: () => {
      if (!latest) throw new Error("Hook did not render");
      return latest;
    },
    refresh: async () => {
      await React.act(async () => {
        await latest?.refresh();
      });
    },
  };
}

const injectedFamilies = (): string[] =>
  Array.from(document.querySelectorAll("style[data-brand-font]")).map(
    (style) => style.getAttribute("data-brand-font") ?? "",
  );

describe("useBrandCenterFonts — shared caching behavior", () => {
  it("persists metadata in sessionStorage and hydrates a fresh mount without any REST call", async () => {
    const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });

    const first = await mountHook(context);
    expect(first.current().isBrandCenterAvailable).toBe(true);
    expect(first.current().defaultFont?.name).toBe("Fabrikam");

    // Metadata (names + @font-face descriptors only) is now in sessionStorage.
    const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;
    const peeked = peekBrandCenterFonts(cacheKey);
    expect(peeked).toBeDefined();
    expect(peeked?.fonts.map((font) => font.name)).toContain("Fabrikam");
    expect(peeked?.isStale).toBe(false);
    const stored = window.sessionStorage.getItem(
      `spteck-brand-fonts:v1:${cacheKey}`,
    );
    expect(stored).toBeTruthy();

    // "Page refresh": unmount everything, then mount again with a cold
    // in-memory cache — the cached entry must serve synchronously with zero
    // new REST requests and the @font-face rules must be registered.
    const configCallsAfterFirstMount = context.calls;
    for (const root of openRoots) await React.act(async () => root.unmount());
    openRoots = [];
    resetBrandCenterFontsMemoryForTests(); // fresh document, same tab (storage stays)
    resetBrandCenterFontCssRegistry();
    document.head
      .querySelectorAll('style[data-brand-font]')
      .forEach((style) => style.remove());

    const second = await mountHook(context);
    expect(second.current().isBrandCenterAvailable).toBe(true);
    expect(second.current().fonts.map((font) => font.name)).toContain("Fabrikam");
    expect(second.current().loading).toBe(false);
    expect(second.current().error).toBeUndefined();
    expect(context.calls).toBe(configCallsAfterFirstMount);
    expect(injectedFamilies()).toContain("Fabrikam");
  });

  it("deduplicates concurrent REST requests across hook instances", async () => {
    const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } }, undefined, {
      gated: true,
    });

    // Mount both instances while the responses are still gated behind
    // `release()` — both would otherwise issue their own REST round-trips.
    const probeHost = document.createElement("div");
    document.body.append(probeHost);
    const firstRoot = createRoot(probeHost);
    const secondHost = document.createElement("div");
    document.body.append(secondHost);
    const secondRoot = createRoot(secondHost);
    openRoots.push(firstRoot, secondRoot);

    const Probe: React.FunctionComponent = () => {
      useBrandCenterFonts();
      return null;
    };

    await React.act(async () => {
      firstRoot.render(
        <SPFxContext.Provider value={context}>
          <Probe />
        </SPFxContext.Provider>,
      );
      secondRoot.render(
        <SPFxContext.Provider value={context}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });

    // Release the gate — only one pair of REST requests may have been made.
    await React.act(async () => {
      context.release();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(context.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(1);
    expect(context.urls.filter((u) => u.includes("/items"))).toHaveLength(1);

    // The deduped load also populates the cache for later mounts.
    const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;
    expect(peekBrandCenterFonts(cacheKey)?.fonts.map((f) => f.name)).toContain("Fabrikam");
  });

  it("isolates cache entries by user login name", async () => {
    const userA = mockContextWithIdentity(
      { items: { body: itemsFor("Fabrikam") } },
      { loginName: "alice@contoso.com", tenantId: "tenant-1" },
    );
    const userB = mockContextWithIdentity(
      { items: { body: itemsFor("Fabrikam") } },
      { loginName: "bob@contoso.com", tenantId: "tenant-1" },
    );

    const keyA = resolveBrandCenterFontCacheKey(userA, WEB);
    const keyB = resolveBrandCenterFontCacheKey(userB, WEB);
    expect(keyA).not.toBe(keyB);
    expect(keyA).toContain("alice@contoso.com");

    await mountHook(userA);
    // User B must not be served from user A's entry — it issues its own load
    // and then has its own cached entry.
    const hookB = await mountHook(userB);
    expect(hookB.current().isBrandCenterAvailable).toBe(true);
    expect(userB.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(1);
    expect(userA.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(1);
    expect(peekBrandCenterFonts(keyB)).toBeDefined();

    // Invalidating user A's entry must leave user B's entry untouched.
    invalidateBrandCenterFonts(keyA);
    expect(peekBrandCenterFonts(keyA)).toBeUndefined();
    expect(peekBrandCenterFonts(keyB)).toBeDefined();
  });

  it("isolates cache entries by site URL", async () => {
    const otherSite = "https://contoso.sharepoint.com/sites/other";
    const contextA = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    const contextB = mockContextWithIdentity({
      config: {
        body: brandCenterConfiguration({
          BrandFontLibraryUrl: `${otherSite}/Brand%20Center/Fonts`,
          SiteUrl: otherSite,
        }),
      },
      items: { body: itemsFor("Fabrikam") },
    });

    const keyA = resolveBrandCenterFontCacheKey(contextA, WEB)!;
    const keyB = resolveBrandCenterFontCacheKey(contextB, otherSite)!;
    expect(keyA).not.toBe(keyB);

    await mountHook(contextA);
    const hookB = await mountHook(contextB, { siteUrl: otherSite });
    expect(hookB.current().isBrandCenterAvailable).toBe(true);
    expect(contextB.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(1);
    expect(peekBrandCenterFonts(keyB)).toBeDefined();
  });

  it("serves a stale entry while revalidating in the background", async () => {
    const route = vi
      .fn()
      .mockReturnValueOnce({ body: itemsFor("Fabrikam") })
      .mockReturnValue({ body: itemsFor("Fabrikam Refreshed") });

    // Warm the cache with a family name, then age the entry past the
    // freshness TTL so the next mount must revalidate in the background.
    const warmContext = mockContextWithIdentity({ items: route });
    const warm = await mountHook(warmContext);
    expect(warm.current().defaultFont?.name).toBe("Fabrikam");

    const cacheKey = resolveBrandCenterFontCacheKey(warmContext, WEB)!;
    const warmFonts = readBrandCenterFontsCacheEntryForTests(cacheKey)?.fonts ?? [];
    const now = Date.now();
    writeBrandCenterFontsCacheEntryForTests({
      version: 1,
      cacheKey,
      cachedAt: now - BRAND_CENTER_FONT_FRESH_TTL_MS - 1000,
      expiresAt: now - 1000,
      fonts: warmFonts,
    });

    // Fresh mount against a *changed* tenant response: the stale entry is
    // served immediately, then the background revalidation replaces it.
    const staleContext = mockContextWithIdentity({ items: route });
    const hook = await mountHook(staleContext);
    expect(hook.current().isBrandCenterAvailable).toBe(true);

    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(hook.current().defaultFont?.name).toBe("Fabrikam Refreshed");
    expect(hook.current().loading).toBe(false);
    expect(staleContext.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(1);
    const refreshed = peekBrandCenterFonts(cacheKey);
    expect(refreshed?.fonts.map((font) => font.name)).toContain("Fabrikam Refreshed");
    expect(refreshed?.isStale).toBe(false);
  });

 it("keeps cached fonts visible when a transient revalidation failure occurs", async () => {
   const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
   const warm = await mountHook(context);
   expect(warm.current().defaultFont?.name).toBe("Fabrikam");

   const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;
   const warmFonts = readBrandCenterFontsCacheEntryForTests(cacheKey)?.fonts ?? [];
   const now = Date.now();
   writeBrandCenterFontsCacheEntryForTests({
     version: 1,
     cacheKey,
     cachedAt: now - BRAND_CENTER_FONT_FRESH_TTL_MS - 1000,
     expiresAt: now - 1000,
     fonts: warmFonts,
   });

   // Transient items-endpoint failure (not an invalidating status): the
   // stale entry survives, the cached fonts stay visible, the cache stays.
   const flakyContext = mockContextWithIdentity({
     items: { status: 500, body: { error: "server error" } },
   });
   const hook = await mountHook(flakyContext);
   expect(hook.current().isBrandCenterAvailable).toBe(true);
   expect(hook.current().defaultFont?.name).toBe("Fabrikam");
   expect(hook.current().loading).toBe(false);
   expect(peekBrandCenterFonts(cacheKey)).toBeDefined();
 });

 it("never serves an entry older than the absolute retention window", async () => {
    const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(context);

    const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;
    const cachedFonts = readBrandCenterFontsCacheEntryForTests(cacheKey)?.fonts ?? [];
    const now = Date.now();
    writeBrandCenterFontsCacheEntryForTests({
      version: 1,
      cacheKey,
      cachedAt: now - 24 * 60 * 60 * 1000, // 24h — beyond the 12h window
      expiresAt: now - 23 * 60 * 60 * 1000,
      fonts: cachedFonts,
    });

    const hook = await mountHook(context);
    // The over-age entry was dropped: a fresh load ran instead.
    expect(context.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(2);
    expect(hook.current().defaultFont?.name).toBe("Fabrikam");
  });

  it("refresh() bypasses a fresh cache entry and updates the cache", async () => {
    const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    const hook = await mountHook(context);
    expect(context.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(1);

    await hook.refresh();
    // The fresh entry was bypassed — a second REST round-trip ran.
    expect(context.urls.filter((u) => u.includes("SP.BrandCenter/Configuration"))).toHaveLength(2);
    expect(hook.current().isBrandCenterAvailable).toBe(true);

    const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;
    expect(peekBrandCenterFonts(cacheKey)?.fonts.map((f) => f.name)).toContain("Fabrikam");
  });

  it("ignores corrupted cache entries and reloads from REST", async () => {
    const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;

    window.sessionStorage.setItem(`spteck-brand-fonts:v1:${cacheKey}`, "{not json");
    expect(peekBrandCenterFonts(cacheKey)).toBeUndefined();

    const hook = await mountHook(context);
    expect(hook.current().defaultFont?.name).toBe("Fabrikam");
    expect(hook.current().error).toBeUndefined();
    expect(peekBrandCenterFonts(cacheKey)?.isStale).toBe(false);
  });

  it("ignores an entry written for a different scope", async () => {
    const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;

    // Structurally invalid entry for this scope — never served.
    writeBrandCenterFontsCacheEntryForTests({
      version: 1,
      cacheKey,
      cachedAt: Date.now(),
      expiresAt: Date.now() + BRAND_CENTER_FONT_FRESH_TTL_MS,
      fonts: [{ invalid: true }],
    } as never);
    expect(peekBrandCenterFonts(cacheKey)).toBeUndefined();

    const hook = await mountHook(context);
    expect(hook.current().defaultFont?.name).toBe("Fabrikam");
  });

  it("invalidates cached metadata on HTTP 403 and serves nothing on the next mount", async () => {
    // Access denied on the configuration endpoint, cold cache: the hook must
    // surface the classic 403 fallback behavior and store nothing.
    const deniedContext = mockContextWithIdentity({
      config: { body: { "odata.error": "Access denied" }, status: 403 },
    });
    const denied = await mountHook(deniedContext);
    expect(denied.current().isBrandCenterAvailable).toBe(false);
    expect(denied.current().error).toContain("403");
    expect(denied.current().fonts.every((font) => font.isFallback)).toBe(true);

    // A cached entry cannot survive the transition to a denied state: once
    // revalidation observes the 403, the entry is dropped. (Access is only
    // observable on revalidation — a *fresh* entry is served until its TTL.)
    const okContext = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(okContext);
    const cacheKey = resolveBrandCenterFontCacheKey(okContext, WEB)!;
    expect(peekBrandCenterFonts(cacheKey)).toBeDefined();

    const warmFonts = readBrandCenterFontsCacheEntryForTests(cacheKey)?.fonts ?? [];
    const now = Date.now();
    writeBrandCenterFontsCacheEntryForTests({
      version: 1,
      cacheKey,
      cachedAt: now - BRAND_CENTER_FONT_FRESH_TTL_MS - 1000,
      expiresAt: now - 1000,
      fonts: warmFonts,
    });

    // Same scope, different context object that now reports 403.
    const deniedSameScope = mockContextWithIdentity({
      config: { body: { "odata.error": "Access denied" }, status: 403 },
    });
    const second = await mountHook(deniedSameScope);
    expect(second.current().isBrandCenterAvailable).toBe(false);
    expect(second.current().error).toContain("403");
    expect(peekBrandCenterFonts(cacheKey)).toBeUndefined();

    // The invalidated entry is not re-creatable while access is denied.
    const deniedAgain = mockContextWithIdentity({
      config: { body: { "odata.error": "Access denied" }, status: 403 },
    });
    const retry = await mountHook(deniedAgain);
    expect(retry.current().error).toContain("403");
    expect(retry.current().fonts.every((font) => font.isFallback)).toBe(true);
    expect(peekBrandCenterFonts(cacheKey)).toBeUndefined();
  });

  it("invalidates cached metadata when Brand Center is disabled", async () => {
    const okContext = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(okContext);
    const cacheKey = resolveBrandCenterFontCacheKey(okContext, WEB)!;
    expect(peekBrandCenterFonts(cacheKey)).toBeDefined();

    // Age the entry past expiration so the disabled state is observed during
    // revalidation (a *fresh* entry is served without a REST round-trip).
    const warmFonts = readBrandCenterFontsCacheEntryForTests(cacheKey)?.fonts ?? [];
    const now = Date.now();
    writeBrandCenterFontsCacheEntryForTests({
      version: 1,
      cacheKey,
      cachedAt: now - BRAND_CENTER_FONT_FRESH_TTL_MS - 1000,
      expiresAt: now - 1000,
      fonts: warmFonts,
    });

    const disabledContext = mockContextWithIdentity({
      config: { body: brandCenterConfiguration({ IsBrandCenterSiteFeatureEnabled: false }) },
    });
    const hook = await mountHook(disabledContext);
    expect(hook.current().isBrandCenterAvailable).toBe(false);
    expect(hook.current().error).toBeUndefined();
    expect(hook.current().fonts.every((font) => font.isFallback)).toBe(true);
    // Negative results are never cached, and the previous entry was dropped.
    expect(peekBrandCenterFonts(cacheKey)).toBeUndefined();
  });

  it("invalidates a stale entry and denies service when revalidation hits HTTP 403", async () => {
    const context = mockContextWithIdentity({ items: { body: itemsFor("Fabrikam") } });
    const warm = await mountHook(context);
    expect(warm.current().defaultFont?.name).toBe("Fabrikam");

    const cacheKey = resolveBrandCenterFontCacheKey(context, WEB)!;
    const warmFonts = readBrandCenterFontsCacheEntryForTests(cacheKey)?.fonts ?? [];
    const now = Date.now();
    writeBrandCenterFontsCacheEntryForTests({
      version: 1,
      cacheKey,
      cachedAt: now - BRAND_CENTER_FONT_FRESH_TTL_MS - 1000,
      expiresAt: now - 1000,
      fonts: warmFonts,
    });

    const failingContext = mockContextWithIdentity({
      config: { body: { "odata.error": "Access denied" }, status: 403 },
    });
    // Mount while storage holds a STALE entry... but 403 invalidates it.
    const hook = await mountHook(failingContext);
    expect(hook.current().isBrandCenterAvailable).toBe(false);
    expect(hook.current().error).toContain("403");
    expect(peekBrandCenterFonts(cacheKey)).toBeUndefined();
  });

  it("replaces stale @font-face rules when refreshed metadata drops a family", async () => {
    let generation = 0;
    const context = mockContextWithIdentity({
      items: () => ({ body: generation === 0 ? itemsFor("Fabrikam") : itemsFor("Fabrikam Next") }),
    });

    const hook = await mountHook(context);
    expect(hook.current().defaultFont?.name).toBe("Fabrikam");
    expect(injectedFamilies()).toContain("Fabrikam");

    generation = 1;
    await hook.refresh();

    expect(hook.current().defaultFont?.name).toBe("Fabrikam Next");
    expect(injectedFamilies()).toContain("Fabrikam Next");
    // The dropped family's rule must not linger.
    expect(injectedFamilies()).not.toContain("Fabrikam");
    const styleCount = document.querySelectorAll("style[data-brand-font]").length;
    expect(styleCount).toBe(1);

    // Re-registering identical metadata is a no-op: no duplicate style
    // elements appear for the same family.
    await hook.refresh();
    expect(document.querySelectorAll('style[data-brand-font="Fabrikam Next"]')).toHaveLength(1);
  });
});