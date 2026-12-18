// @vitest-environment happy-dom

// Regression tests for the independent review of the Brand Center cache:
//
// 1. CSS registration ownership — static (host-supplied) font registrations
//    must never be pruned by Brand Center loads, and scope-aware pruning must
//    not remove families owned by other active scopes/consumers.
// 2. Unresolvable user identity — the shared/persistent cache must be
//    bypassed instead of reading/writing/invalidating a shared "unknown"
//    user entry.
// 3. Invalidation — cached metadata, the scope's owned CSS registrations and
//    mounted consumers must not retain results on HTTP 401/403 or a disabled
//    Brand Center, while unrelated registrations survive.
// 4. Background revalidation — usable cached data must not signal blocking
//    loading (no consumer flicker), and stale asynchronous responses must
//    not overwrite data after the hook's scope changes.
//    Cache entry validation — hostile metadata (unsafe names/URLs,
//    out-of-window timestamps) is rejected before it reaches CSS
//    registration; the documented retention window is enforced exactly.

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBrandCenterFonts, type IUseBrandCenterFontsReturn } from "./useBrandCenterFonts";
import type { IBrandCenterFont } from "../models/IBrandCenterFonts";
import {
  resolveBrandCenterFontCacheKey,
  peekBrandCenterFonts,
  readBrandCenterFontsCacheEntryForTests,
  writeBrandCenterFontsCacheEntryForTests,
  invalidateBrandCenterFonts,
  getBrandCenterCacheEpoch,
  resetBrandCenterFontsMemoryForTests,
  resetBrandCenterFontCacheForTests,
  BRAND_CENTER_FONT_FRESH_TTL_MS,
  BRAND_CENTER_FONT_MAX_AGE_MS,
} from "./brandCenterFontCache";
import { SPFxContext } from "../spfx/SPFxContext";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WEB = "https://contoso.sharepoint.com/sites/branding";
const OTHER = "https://contoso.sharepoint.com/sites/other";

let openRoots: Root[] = [];

afterEach(async () => {
  for (const root of openRoots) {
    await React.act(async () => root.unmount());
  }
  openRoots = [];
  document.body.replaceChildren();
  resetBrandCenterFontCacheForTests();
  vi.restoreAllMocks();
});

const response = (body: unknown, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  statusText: status === 200 ? "OK" : "Error",
  json: async () => body,
});

function brandCenterConfiguration(siteUrl: string, overrides: Record<string, unknown> = {}) {
  return {
    BrandFontLibraryId: "00000000-0000-0000-0000-000000000001",
    BrandFontLibraryUrl: `${siteUrl}/Brand%20Center/Fonts`,
    SiteUrl: siteUrl,
    IsBrandCenterSiteFeatureEnabled: true,
    ...overrides,
  };
}

interface IContextHarness extends BaseComponentContext {
  urls: string[];
  release: () => void;
  calls: (fragment: string) => number;
}

function mockContext(
  routes: {
    config?: { body: unknown; status?: number };
    items?: { body: unknown; status?: number };
  } = {},
  // Pass `identity: null` for an anonymous context (no loginName); the
  // default is a fully resolvable identity.
  identity: { loginName?: string; tenantId?: string } | null = {
    loginName: "alice@contoso.com",
    tenantId: "tenant-1",
  },
  options: { gated?: boolean; gateFilter?: (url: string) => boolean } = {},
): IContextHarness {
  const resolvedIdentity = identity;
  const urls: string[] = [];
  let resolveGate!: () => void;
  const gate = options.gated
    ? new Promise<void>((resolve) => {
        resolveGate = resolve;
      })
    : Promise.resolve();
  const get = vi.fn(async (url: string) => {
    urls.push(url);
    if (!options.gateFilter || options.gateFilter(url)) {
      await gate;
    }
    if (url.includes("SP.BrandCenter/Configuration")) {
      const route = routes.config;
      return response(route?.body ?? brandCenterConfiguration(WEB), route?.status);
    }
    const route = routes.items;
    if (!route) return response({ value: [] });
    return response(route.body, route.status);
  });

  const context = {
    spHttpClient: { get },
    pageContext: {
      web: { absoluteUrl: WEB },
      ...(resolvedIdentity?.loginName ? { user: { loginName: resolvedIdentity.loginName } } : {}),
      ...(resolvedIdentity?.tenantId
        ? { aadInfo: { tenantId: resolvedIdentity.tenantId, toString: () => resolvedIdentity.tenantId } }
        : {}),
    },
  } as unknown as IContextHarness;

  (context as IContextHarness).urls = urls;
  (context as IContextHarness).release = () => resolveGate();
  (context as IContextHarness & { calls: (f: string) => number }).calls = (fragment: string) =>
    urls.filter((u) => u.includes(fragment)).length;
  return context;
}

/** Anonymous context — no `pageContext.user.loginName`. */
const mockAnonymousContext = (
  routes: Parameters<typeof mockContext>[0] = {},
  options: { gated?: boolean; gateFilter?: (url: string) => boolean } = {},
): IContextHarness => mockContext(routes, null, options);

/** Items response with a single family named `familyName`. */
const itemsFor = (familyName: string, siteUrl = WEB) => ({
  value: [
    {
      Id: 1,
      FileLeafRef: `${familyName.replace(/\s/g, "")}-Regular.woff2`,
      FileRef: `${siteUrl}/Brand Center/Fonts/${familyName}.woff2`,
      OData__SPFontFamilyName: familyName,
      OData__SPFontFaces: ["Regular"],
      OData__SPFontVisible: true,
      File: {
        Name: `${familyName.replace(/\s/g, "")}-Regular.woff2`,
        ServerRelativeUrl: `/Brand Center/Fonts/${familyName}.woff2`,
      },
    },
  ],
});

const safeFont = (name: string): IBrandCenterFont => ({
  id: name,
  name,
  isDefault: true,
  fontFaces: [
    {
      url: `https://contoso.sharepoint.com/Brand Center/Fonts/${name.replace(/\s/g, "")}.woff2`,
      fontWeight: 400,
      fontStyle: "normal",
    },
  ],
});

const STATIC_FONTS: IBrandCenterFont[] = [
  {
    id: "contoso-static",
    name: "Contoso Static",
    isDefault: true,
    fontFaces: [
      {
        url: "https://static.contoso.test/fonts/contoso-static.woff2",
        fontWeight: 400,
        fontStyle: "normal",
      },
    ],
  },
];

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

const seedStaleEntry = (cacheKey: string, familyName: string): void => {
  const now = Date.now();
  writeBrandCenterFontsCacheEntryForTests({
    version: 1,
    cacheKey,
    cachedAt: now - BRAND_CENTER_FONT_FRESH_TTL_MS - 1000,
    expiresAt: now - 1000,
    fonts: [safeFont(familyName)],
  });
};

const rawStoredEntry = (cacheKey: string): Record<string, unknown> | undefined => {
  const raw = window.sessionStorage.getItem(`spteck-brand-fonts:v1:${cacheKey}`);
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : undefined;
};

describe("CSS registration ownership", () => {
  it("never prunes host-supplied static fonts when Brand Center metadata refreshes", async () => {
    let generation = 0;
    const changingContext = mockContext();
    // Route items by generation through a mutable response.
    const get = (changingContext.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get;
    get.mockImplementation(async (url: string) => {
      if (url.includes("SP.BrandCenter/Configuration")) {
        return response(brandCenterConfiguration(WEB));
      }
      return response(itemsFor(generation === 0 ? "Fabrikam" : "Fabrikam Next"));
    });

    // Static consumer.
    await mountHook(mockContext(), { fonts: STATIC_FONTS });
    expect(injectedFamilies()).toContain("Contoso Static");

    // Brand Center consumer that refreshes to a completely different family.
    const hook = await mountHook(changingContext);
    expect(hook.current().defaultFont?.name).toBe("Fabrikam");

    generation = 1;
    await hook.refresh();

    expect(hook.current().defaultFont?.name).toBe("Fabrikam Next");
    // The static registration survives every Brand Center prune.
    expect(injectedFamilies()).toContain("Contoso Static");
  });

  it("invalidating one scope removes only that scope's CSS registrations", async () => {
    // Two users (scopes) share the same family name.
    const aliceWarm = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(aliceWarm);
    const aliceKey = resolveBrandCenterFontCacheKey(aliceWarm, WEB);

    const bobWarm = mockContext(
      { items: { body: itemsFor("Fabrikam") } },
      { loginName: "bob@contoso.com", tenantId: "tenant-1" },
    );
    await mountHook(bobWarm);
    const bobKey = resolveBrandCenterFontCacheKey(bobWarm, WEB);
    expect(aliceKey).not.toBe(bobKey);

    // A static consumer shares the page too.
    await mountHook(mockContext(), { fonts: STATIC_FONTS });

    // Age Alice's entry and let a denied revalidation for Alice's scope run.
    seedStaleEntry(aliceKey!, "Fabrikam");
    const denied = mockContext(
      { config: { body: { "odata.error": "Access denied" }, status: 403 } },
      { loginName: "alice@contoso.com", tenantId: "tenant-1" },
    );
    const deniedHook = await mountHook(denied);
    expect(deniedHook.current().isBrandCenterAvailable).toBe(false);

    // Alice's entry AND Alice's owned CSS registration are gone ...
    expect(peekBrandCenterFonts(aliceKey!)).toBeUndefined();
    // ... while Bob's entry and Bob's registration (same family) survive ...
    expect(peekBrandCenterFonts(bobKey!)).toBeDefined();
    expect(injectedFamilies().filter((name) => name === "Fabrikam")).toHaveLength(1);
    // ... and unrelated static registrations survive.
    expect(injectedFamilies()).toContain("Contoso Static");
  });

  it("dropping a Brand Center scope's registrations when the feature is disabled keeps unrelated ones", async () => {
    const okContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(okContext);
    const okKey = resolveBrandCenterFontCacheKey(okContext, WEB)!;

    // A second scope keeping the same family registered.
    const bobContext = mockContext(
      { items: { body: itemsFor("Fabrikam") } },
      { loginName: "bob@contoso.com", tenantId: "tenant-1" },
    );
    await mountHook(bobContext);

    seedStaleEntry(okKey, "Fabrikam");
    const disabledContext = mockContext({
      config: { body: brandCenterConfiguration(WEB, { IsBrandCenterSiteFeatureEnabled: false }) },
    });
    const hook = await mountHook(disabledContext);
    expect(hook.current().isBrandCenterAvailable).toBe(false);
    expect(peekBrandCenterFonts(okKey)).toBeUndefined();
    // The other scope's registration of the same family is untouched.
    expect(injectedFamilies().filter((name) => name === "Fabrikam")).toHaveLength(1);
  });
});

describe("unresolvable user identity", () => {
  it("bypasses the shared cache instead of using a shared unknown-user entry", async () => {
    // A resolvable user warmed a cache entry for this site.
    const warmContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmContext);
    const key = resolveBrandCenterFontCacheKey(warmContext, WEB)!;

    // An anonymous context must NOT be served from (or write) alice's entry.
    const anonymous = mockAnonymousContext({ items: { body: itemsFor("Fabrikam Anonymous") } });
    const hook = await mountHook(anonymous);

    // It performs its own network load ...
    expect(anonymous.calls("SP.BrandCenter/Configuration")).toBe(1);
    expect(hook.current().defaultFont?.name).toBe("Fabrikam Anonymous");
    // ... and alice's stored entry is untouched (no overwrite under a
    // shared "unknown" key, and no anonymous entry is created).
    const stored = readBrandCenterFontsCacheEntryForTests(key);
    expect(stored?.fonts.map((font) => font.name)).toEqual(["Fabrikam"]);
    const rawKeys = Object.keys(window.sessionStorage).filter((k) =>
      k.startsWith("spteck-brand-fonts:v1:"),
    );
    expect(rawKeys).toEqual([`spteck-brand-fonts:v1:${key}`]);
  });

  it("does not invalidate the cache for the site when an anonymous load is denied", async () => {
    const warmContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmContext);
    const key = resolveBrandCenterFontCacheKey(warmContext, WEB)!;

    // Anonymous context hitting 403 — the shared entry for the site (owned by
    // the identified user) must survive; there is no anonymous scope to drop.
    const denied = mockAnonymousContext({
      config: { body: { "odata.error": "Access denied" }, status: 403 },
    });
    const hook = await mountHook(denied);
    expect(hook.current().error).toContain("403");
    expect(peekBrandCenterFonts(key)).toBeDefined();
    expect(rawStoredEntry(key)).toBeDefined();
  });

  it("bypasses a stale shared entry when the identity becomes unresolvable", async () => {
    const warmContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmContext);
    const identifiedKey = resolveBrandCenterFontCacheKey(warmContext, WEB)!;
    seedStaleEntry(identifiedKey, "Fabrikam");

    // An anonymous mount with a gated endpoint: it must wait for the network
    // (NOT serve the stale identified entry synchronously) and end up with
    // the fresh network result.
    const anonymous = mockAnonymousContext(
      { items: { body: itemsFor("Fresh Anonymous") } },
      { gated: true },
    );
    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      latest = useBrandCenterFonts();
      return null;
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={anonymous}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    // Still pending behind the gate — nothing was served from the shared entry.
    expect(anonymous.calls("SP.BrandCenter/Configuration")).toBe(1);
    await React.act(async () => {
      anonymous.release();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fresh Anonymous");
  });
});

describe("scoped invalidation", () => {
  it("invalidates and releases the consumer on HTTP 401 (items endpoint)", async () => {
    const warmContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmContext);
    const key = resolveBrandCenterFontCacheKey(warmContext, WEB)!;
    seedStaleEntry(key, "Fabrikam");

    // Revalidation observes HTTP 401 on the items endpoint.
    const deniedContext = mockContext({
      items: { body: { "odata.error": "Unauthorized" }, status: 401 },
    });
    const hook = await mountHook(deniedContext);
    expect(hook.current().isBrandCenterAvailable).toBe(false);
    expect(hook.current().error).toContain("401");
    expect(hook.current().fonts.every((font) => font.isFallback)).toBe(true);
    expect(peekBrandCenterFonts(key)).toBeUndefined();
    // The scope's CSS registration is gone too.
    expect(injectedFamilies()).not.toContain("Fabrikam");
    // The hook must not retain the invalidated brand result.
    expect(hook.current().defaultFont?.isFallback).toBe(true);
  });

  it("a mounted consumer's refresh hitting 403 drops invalidated results", async () => {
    const warmContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    const hook = await mountHook(warmContext);
    expect(hook.current().defaultFont?.name).toBe("Fabrikam");
    const key = resolveBrandCenterFontCacheKey(warmContext, WEB)!;

    // Swap the transport underneath the mounted consumer so its refresh is
    // denied; the invalidated brand fonts must not be retained.
    const get = (warmContext.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get;
    get.mockImplementation(async (url: string) => {
      if (url.includes("SP.BrandCenter/Configuration")) {
        return response({ "odata.error": "Access denied" }, 403);
      }
      return response(itemsFor("Fabrikam"));
    });

    await hook.refresh();
    expect(hook.current().isBrandCenterAvailable).toBe(false);
    expect(hook.current().error).toContain("403");
    expect(peekBrandCenterFonts(key)).toBeUndefined();
    expect(injectedFamilies()).not.toContain("Fabrikam");
    expect(hook.current().fonts.every((font) => font.isFallback)).toBe(true);
  });
});

describe("background revalidation without blocking or flicker", () => {
  it("serves a stale entry without signalling blocking loading while revalidating", async () => {
    const warmContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmContext);
    const key = resolveBrandCenterFontCacheKey(warmContext, WEB)!;
    seedStaleEntry(key, "Fabrikam");

    // Gated revalidation: the network response stays pending.
    const gatedContext = mockContext(
      { items: { body: itemsFor("Fabrikam Refreshed") } },
      { loginName: "alice@contoso.com", tenantId: "tenant-1" },
      { gated: true },
    );

    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      latest = useBrandCenterFonts();
      return null;
    };
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={gatedContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // While the revalidation is still in flight the cached fonts stay
    // visible and loading must NOT block the consumer.
    expect(latest?.isBrandCenterAvailable).toBe(true);
    expect(latest?.defaultFont?.name).toBe("Fabrikam");
    expect(latest?.loading).toBe(false);

    // Releasing the gate completes the revalidation without any flicker.
    await React.act(async () => {
      gatedContext.release();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam Refreshed");
    expect(latest?.loading).toBe(false);
  });

  it("discards a stale background response after the hook's scope changes", async () => {
    // Seed a stale entry for the WEB scope with a family that the (gated)
    // revalidation below will rename.
    const seedContext = mockContext();
    const webKey = resolveBrandCenterFontCacheKey(seedContext, WEB)!;
    seedStaleEntry(webKey, "Fabrikam A");

    // Routed mock: WEB responses stay pending behind a manual gate, OTHER
    // responses resolve immediately.
    const routedContext = mockContext();
    const get = (routedContext.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get;
    let releaseWebGate!: () => void;
    const webGate = new Promise<void>((resolve) => {
      releaseWebGate = resolve;
    });
    get.mockImplementation(async (url: string) => {
      const isOther = url.startsWith(OTHER);
      if (!isOther) await webGate;
      const siteUrl = isOther ? OTHER : WEB;
      if (url.includes("SP.BrandCenter/Configuration")) {
        return response(brandCenterConfiguration(siteUrl));
      }
      return response(itemsFor(isOther ? "Fabrikam B" : "Fabrikam A Refreshed"));
    });

    // Probe whose site scope can change after mount.
    let setScope!: (url: string) => void;
    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      const [siteUrl, setState] = React.useState(WEB);
      setScope = setState;
      latest = useBrandCenterFonts({ siteUrl });
      return null;
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={routedContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // Stale entry served, non-blocking, background revalidation pending.
    expect(latest?.defaultFont?.name).toBe("Fabrikam A");
    expect(latest?.loading).toBe(false);

    // Scope change: the probe now loads the OTHER site's fonts.
    await React.act(async () => {
      setScope(OTHER);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam B");
    expect(injectedFamilies()).toContain("Fabrikam B");

    // Release the WEB gate: the stale WEB response must NOT overwrite the
    // new scope's data nor re-register its CSS.
    await React.act(async () => {
      releaseWebGate();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam B");
    expect(injectedFamilies()).not.toContain("Fabrikam A Refreshed");
  });
});

describe("cache entry validation", () => {
  const storeRawEntry = (cacheKey: string, entry: unknown): void => {
    resetBrandCenterFontsMemoryForTests();
    window.sessionStorage.setItem(
      `spteck-brand-fonts:v1:${cacheKey}`,
      JSON.stringify(entry),
    );
  };

  const baseEntry = (cacheKey: string, overrides: Record<string, unknown> = {}) => ({
    version: 1,
    cacheKey,
    cachedAt: Date.now(),
    expiresAt: Date.now() + BRAND_CENTER_FONT_FRESH_TTL_MS,
    fonts: [safeFont("Fabrikam")],
    ...overrides,
  });

  const key = "tenant-1|https://contoso.sharepoint.com/sites/branding|alice@contoso.com";

  it("rejects entries whose font family name is unsafe for CSS", () => {
    for (const name of ['Bad"family', "Bad\\family", "Bad\nfamily"]) {
      storeRawEntry(key, baseEntry(key, { fonts: [{ ...safeFont("x"), name }] }));
      expect(peekBrandCenterFonts(key)).toBeUndefined();
    }
  });

  it("rejects entries whose font face URL is not a safe http(s) URL", () => {
    for (const url of [
      "javascript:alert(1)",
      'https://x.test/a.woff2"; } body { display:none } @font-face { x:"',
      "https://x.test/a\\\\.woff2",
      "data:text/html;base64,PHNjcmlwdD4=",
    ]) {
      storeRawEntry(
        key,
        baseEntry(key, {
          fonts: [{ ...safeFont("x"), fontFaces: [{ ...safeFont("x").fontFaces[0], url }] }],
        }),
      );
      expect(peekBrandCenterFonts(key)).toBeUndefined();
    }
  });

  it("rejects entries with implausible timestamps", () => {
    // cachedAt in the future (beyond clock-skew tolerance).
    const future = Date.now() + 10 * 60 * 1000;
    storeRawEntry(key, baseEntry(key, { cachedAt: future, expiresAt: future + BRAND_CENTER_FONT_FRESH_TTL_MS }));
    expect(peekBrandCenterFonts(key)).toBeUndefined();

    // expiresAt not after cachedAt.
    const now = Date.now();
    storeRawEntry(key, baseEntry(key, { cachedAt: now, expiresAt: now }));
    expect(peekBrandCenterFonts(key)).toBeUndefined();
  });

  it("enforces the documented absolute retention window exactly", () => {
    const now = Date.now();
    // Just inside the window: still served.
    storeRawEntry(key, baseEntry(key, { cachedAt: now - BRAND_CENTER_FONT_MAX_AGE_MS + 60_000 }));
    expect(peekBrandCenterFonts(key)).toBeDefined();

    // Just outside the documented 12h window: dropped even though the old
    // implementation's extra retention grace (12h + fresh TTL) would allow it.
    storeRawEntry(
      key,
      baseEntry(key, {
        cachedAt: now - BRAND_CENTER_FONT_MAX_AGE_MS - 1000,
        expiresAt: now - BRAND_CENTER_FONT_MAX_AGE_MS,
      }),
    );
    expect(peekBrandCenterFonts(key)).toBeUndefined();
  });
});

describe("invalidated scopes never retain metadata", () => {
  it("stops every other mounted consumer of the scope from exposing invalidated metadata", async () => {
    // Three consumers of the SAME scope (same identity/site).
    const contextA = mockContext({ items: { body: itemsFor("Fabrikam") } });
    const hookA = await mountHook(contextA);
    const contextB = mockContext({ items: { body: itemsFor("Fabrikam") } });
    const hookB = await mountHook(contextB);
    const key = resolveBrandCenterFontCacheKey(contextA, WEB)!;
    expect(hookA.current().defaultFont?.name).toBe("Fabrikam");
    expect(hookB.current().defaultFont?.name).toBe("Fabrikam");

    // The scope is invalidated through the library's invalidation API (the
    // same transition a denied revalidation performs on HTTP 401/403 — the
    // entry is dropped and its CSS registrations removed). Note: a third
    // mounted CONSUMER cannot observe the denial via its own REST call by
    // design: while A/B's load populated the scope, concurrent same-scope
    // loads are deduped, and a fresh cache entry is served without a
    // round-trip — the invalidation notification is what releases it.
    expect(getBrandCenterCacheEpoch(key)).toBe(0);
    await React.act(async () => {
      invalidateBrandCenterFonts(key);
    });
    expect(getBrandCenterCacheEpoch(key)).toBe(1);
    expect(peekBrandCenterFonts(key)).toBeUndefined();
    expect(injectedFamilies()).not.toContain("Fabrikam");

    // Consumers A and B, mounted throughout, must stop exposing the
    // invalidated metadata (fonts fall back and availability is released).
    expect(hookA.current().isBrandCenterAvailable).toBe(false);
    expect(hookA.current().fonts.every((font) => font.isFallback)).toBe(true);
    expect(hookB.current().isBrandCenterAvailable).toBe(false);
    expect(hookB.current().fonts.every((font) => font.isFallback)).toBe(true);

    // ... and they must not resurrect it: a later refresh while denied
    // cannot re-expose the brand fonts.
    const get = (contextA.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get;
    get.mockImplementation(async (url: string) => {
      if (url.includes("SP.BrandCenter/Configuration")) {
        return response({ "odata.error": "Access denied" }, 403);
      }
      return response(itemsFor("Fabrikam"));
    });
    await hookA.refresh();
    expect(hookA.current().isBrandCenterAvailable).toBe(false);
    expect(hookA.current().fonts.every((font) => font.isFallback)).toBe(true);
    expect(peekBrandCenterFonts(key)).toBeUndefined();
    expect(injectedFamilies()).not.toContain("Fabrikam");
  });
});

describe("responses superseded by an invalidation epoch", () => {
  it("does not expose or CSS-register a load whose scope was invalidated mid-flight", async () => {
    // Warm the cache so the entry can be aged for a background revalidation.
    const warmContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmContext);
    const warmKey = resolveBrandCenterFontCacheKey(warmContext, WEB)!;
    seedStaleEntry(warmKey, "Fabrikam");

    // The background revalidation below is gated. Mid-flight, the scope is
    // invalidated through the library's invalidation API (the same epoch bump
    // and metadata drop a denied refresh on HTTP 401/403 performs; the
    // concurrent-mount seam cannot observe a denial via its own REST call —
    // same-scope loads are deduped and a fresh entry is served without a
    // round-trip). The in-flight revalidation's response then arrives as
    // "available" but must be hidden: not exposed as brand data, not
    // persisted, not CSS-registered.
    let releaseGate!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseGate = resolve;
    });
    const gatedContext = mockContext();
    const get = (gatedContext.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get;
    get.mockImplementation(async (url: string) => {
      await gate;
      if (url.includes("SP.BrandCenter/Configuration")) {
        return response(brandCenterConfiguration(WEB));
      }
      return response(itemsFor("Fabrikam Next"));
    });

    let latest: IUseBrandCenterFontsReturn | undefined;
    let refreshNow: (() => Promise<void>) | undefined;
    const Probe: React.FunctionComponent = () => {
      latest = useBrandCenterFonts();
      refreshNow = latest.refresh;
      return null;
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={gatedContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    // Stale "Fabrikam" served, revalidation pending behind the gate.
    expect(latest?.defaultFont?.name).toBe("Fabrikam");

    // The scope is invalidated mid-flight.
    await React.act(async () => {
      invalidateBrandCenterFonts(warmKey);
    });
    expect(peekBrandCenterFonts(warmKey)).toBeUndefined();

    // Release the gate: the superseded "available" response arrives.
    await React.act(async () => {
      releaseGate();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // Not exposed, not persisted, not CSS-registered.
    expect(latest?.isBrandCenterAvailable).toBe(false);
    expect(latest?.fonts.every((font) => font.isFallback)).toBe(true);
    expect(peekBrandCenterFonts(warmKey)).toBeUndefined();
    const stored = rawStoredEntry(warmKey);
    expect(stored?.fonts).toBeUndefined();
    expect(injectedFamilies()).not.toContain("Fabrikam Next");
    expect(injectedFamilies()).not.toContain("Fabrikam");
    void refreshNow;
  });
});

describe("identity resolution changes on a mounted hook", () => {
  it("clears previous scoped data and bypasses the cache when the identity becomes unresolvable", async () => {
    const identifiedContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    const anonymousContext = mockAnonymousContext({
      items: { body: itemsFor("Fabrikam Anonymous") },
    });
    const warmKey = resolveBrandCenterFontCacheKey(identifiedContext, WEB)!;
    // Another consumer keeps a registered family for the site scope.
    const otherConsumer = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(otherConsumer);

    // Provider swaps under a mounted hook: identified -> anonymous. The
    // swap re-renders the same mounted `Probe` with a different provider
    // value — `useContext` observes the new context (the hook reads it via
    // `useSPFxContext`, not through component state).
    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      latest = useBrandCenterFonts();
      return null;
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={identifiedContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam");

    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={anonymousContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // Previous scoped data is no longer exposed.
    expect(latest?.isBrandCenterAvailable).toBe(false);
    expect(latest?.defaultFont?.isFallback).toBe(true);
    // The anonymous context loaded from the network on its own.
    expect(anonymousContext.calls("SP.BrandCenter/Configuration")).toBe(1);
    // ... and does not read/write the shared cache: the identified scope's
    // entry and registrations are untouched.
    expect(peekBrandCenterFonts(warmKey)).toBeDefined();
    expect(injectedFamilies()).toContain("Fabrikam");
  });
});

describe("REST metadata validation before persistence and registration", () => {
  it("skips brand fonts with hostile metadata instead of storing or registering them", async () => {
    const hostileItems = {
      value: [
        {
          Id: 1,
          FileLeafRef: "Good-Regular.woff2",
          FileRef: `${WEB}/Brand Center/Fonts/Good.woff2`,
          OData__SPFontFamilyName: "Good Font",
          OData__SPFontFaces: ["Regular"],
          OData__SPFontVisible: true,
          File: {
            Name: "Good-Regular.woff2",
            ServerRelativeUrl: "/Brand Center/Fonts/Good.woff2",
          },
        },
        {
          Id: 2,
          FileLeafRef: "Bad-Name.woff2",
          FileRef: `${WEB}/Brand Center/Fonts/Bad-Name.woff2`,
          OData__SPFontFamilyName: 'Bad"Name',
          OData__SPFontFaces: ["Regular"],
          OData__SPFontVisible: true,
          File: {
            Name: "Bad-Name.woff2",
            ServerRelativeUrl: "/Brand Center/Fonts/Bad-Name.woff2",
          },
        },
      ],
    };
    const context = mockContext({ items: { body: hostileItems } });
    const hook = await mountHook(context);
    const key = resolveBrandCenterFontCacheKey(context, WEB)!;

    // Only the safe family survives — the hostile one is never served.
    expect(hook.current().fonts.map((font) => font.name)).toEqual(["Good Font"]);
    expect(injectedFamilies()).toContain("Good Font");
    expect(injectedFamilies()).not.toContain('Bad"Name');
    // Hostile metadata is not persisted either.
    const stored = readBrandCenterFontsCacheEntryForTests(key);
    expect(stored?.fonts.map((font) => font.name)).toEqual(["Good Font"]);
  });

  it("drops a whole response whose only metadata fails validation (no store, no registration)", async () => {
    const hostileItems = {
      value: [
        {
          Id: 1,
          FileLeafRef: "Evil.woff2",
          FileRef: `${WEB}/Brand Center/Fonts/Evil.woff2`,
          OData__SPFontFamilyName: "Evil Font",
          OData__SPFontFaces: ["Regular"],
          OData__SPFontVisible: true,
          File: {
            Name: "Evil.woff2",
            // javascript: URLs cannot break out of a quoted url("..."), but
            // they are not safe font sources — the whole family must drop.
            ServerRelativeUrl: 'javascript:alert(1)"',
          },
        },
      ],
    };
    const context = mockContext({ items: { body: hostileItems } });
    const hook = await mountHook(context);
    const key = resolveBrandCenterFontCacheKey(context, WEB)!;

    // Empty brand metadata is a negative result: nothing stored, nothing
    // registered, and no brand availability claimed.
    expect(hook.current().isBrandCenterAvailable).toBe(false);
    expect(hook.current().fonts.every((font) => font.isFallback)).toBe(true);
    expect(peekBrandCenterFonts(key)).toBeUndefined();
    expect(injectedFamilies()).not.toContain("Evil Font");
  });
});
describe("validation and late-response guards on every loading path", () => {
  it("validates REST metadata on the cache-bypassing (unresolved identity) path too", async () => {
    // Anonymous identity: the shared cache is bypassed entirely, but freshly
    // parsed REST metadata must go through the same validation gate before
    // CSS registration.
    const hostileItems = {
      value: [
        {
          Id: 1,
          FileLeafRef: "Good-Regular.woff2",
          FileRef: `${WEB}/Brand Center/Fonts/Good.woff2`,
          OData__SPFontFamilyName: "Good Font",
          OData__SPFontFaces: ["Regular"],
          OData__SPFontVisible: true,
          File: {
            Name: "Good-Regular.woff2",
            ServerRelativeUrl: "/Brand Center/Fonts/Good.woff2",
          },
        },
        {
          Id: 2,
          FileLeafRef: "Bad-Name.woff2",
          FileRef: `${WEB}/Brand Center/Fonts/Bad-Name.woff2`,
          OData__SPFontFamilyName: 'Bad"Name',
          OData__SPFontFaces: ["Regular"],
          OData__SPFontVisible: true,
          File: {
            Name: "Bad-Name.woff2",
            ServerRelativeUrl: "/Brand Center/Fonts/Bad-Name.woff2",
          },
        },
      ],
    };
    const anonymous = mockAnonymousContext({ items: { body: hostileItems } });
    await mountHook(anonymous);

    // Hostile family never reaches @font-face registration; safe one does.
    expect(injectedFamilies()).toContain("Good Font");
    expect(injectedFamilies()).not.toContain('Bad"Name');
    // Nothing was persisted under any shared "unknown" scope.
    expect(window.sessionStorage.length).toBe(0);
  });

  it("validates metadata on the identity-transition unscoped load path", async () => {
    // Mounted hook whose provider identity becomes unresolvable: the private
    // (unshared) load's metadata must also pass validation before exposure.
    const identifiedContext = mockContext({ items: { body: itemsFor("Fabrikam") } });
    const hostileItems = {
      value: [
        {
          Id: 1,
          FileLeafRef: "Evil.woff2",
          FileRef: `${WEB}/Brand Center/Fonts/Evil.woff2`,
          OData__SPFontFamilyName: "Evil Font",
          OData__SPFontFaces: ["Regular"],
          OData__SPFontVisible: true,
          File: {
            Name: "Evil.woff2",
            ServerRelativeUrl: 'javascript:alert(1)"',
          },
        },
      ],
    };
    const anonymousContext = mockAnonymousContext({ items: { body: hostileItems } });

    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      latest = useBrandCenterFonts();
      return null;
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={identifiedContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam");

    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={anonymousContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // The all-hostile transition response registers nothing and is never
    // exposed; the transition's cleared fallback state remains.
    expect(injectedFamilies()).not.toContain("Evil Font");
    expect(latest?.defaultFont?.isFallback).toBe(true);
    expect(latest?.isBrandCenterAvailable).toBe(false);
  });

  it("a late error from a superseded scope never overwrites the current state", async () => {
    // Scope A's background revalidation is gated behind the request; the
    // hook then transitions to site B (different cache scope) and resolves
    // successfully. B's data is current when A's error finally arrives —
    // the late error must not overwrite it.
    const siteA = "https://contoso.sharepoint.com/sites/branding";
    const siteB = "https://contoso.sharepoint.com/sites/other";

    const warmA = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmA);
    const keyA = resolveBrandCenterFontCacheKey(warmA, siteA)!;
    seedStaleEntry(keyA, "Fabrikam");

    // The stale revalidation for site A stays pending. One spy is shared by
    // both scopes: the FIRST configuration request is A's gated revalidation
    // (it throws once released), every later request (site B's load and its
    // items query) serves the default routes.
    let releaseGate!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseGate = resolve;
    });
    const gatedA = mockContext();
    const getA = (gatedA.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get;
    let configCalls = 0;
    getA.mockImplementation(async (url: string) => {
      if (url.includes("SP.BrandCenter/Configuration")) {
        configCalls += 1;
        if (configCalls === 1) {
          await gate;
          throw new Error("late A network failure");
        }
        return response(brandCenterConfiguration(WEB));
      }
      if (url.includes("/items")) {
        return response(itemsFor("Fabrikam Next"));
      }
      return response({ value: [] });
    });

    let setSiteUrl: ((url: string) => void) | undefined;
    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      const [siteUrl, setState] = React.useState<string | undefined>(undefined);
      setSiteUrl = setState;
      latest = useBrandCenterFonts(siteUrl === undefined ? {} : { siteUrl });
      return null;
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    // Initial mount resolves scope A — served from the stale cache entry
    // while the gated revalidation below stays pending.
    const initialContext = {
      ...(warmA as unknown as Record<string, unknown>),
      spHttpClient: {
        get: (gatedA.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get,
      },
    } as unknown as BaseComponentContext;
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={initialContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam");

    // Transition to site B (different scope), which resolves successfully.
    const contextB = mockContext({ items: { body: itemsFor("Fabrikam Next") } });
    (contextB.pageContext as unknown as { web: { absoluteUrl: string } }).web.absoluteUrl = siteB;
    await React.act(async () => {
      setSiteUrl!(siteB);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam Next");
    expect(latest?.isBrandCenterAvailable).toBe(true);

    // The late error from superseded scope A arrives now.
    await React.act(async () => {
      releaseGate();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam Next");
    expect(latest?.isBrandCenterAvailable).toBe(true);
    expect(latest?.error).toBeUndefined();
  });

  it("still surfaces a genuine 403 for the load observing the denied state", async () => {
    // The epoch-guard exemption must not regress: the invalidating load's
    // own 403 error is still reported for its consumer.
    const deniedContext = mockContext(
      { config: { body: { "odata.error": "Access denied" }, status: 403 } },
      { loginName: "alice@contoso.com", tenantId: "tenant-1" },
    );
    const hook = await mountHook(deniedContext);
    expect(hook.current().isBrandCenterAvailable).toBe(false);
    expect(hook.current().error).toContain("403");
    expect(hook.current().fonts.every((font) => font.isFallback)).toBe(true);
  });

  it("a late HTTP 403 from superseded scope A cannot overwrite scope B's state", async () => {
    // Scope A's revalidation is pending; the hook switches to scope B and
    // loads its fonts successfully. THEN scope A answers HTTP 403 — its own
    // load bumps A's invalidation epoch, but A is no longer the scope this
    // instance serves and its request is no longer the current one for A:
    // its authorization error must not overwrite B's fonts, availability,
    // loading or error.
    const siteB = "https://contoso.sharepoint.com/sites/other";

    const warmA = mockContext({ items: { body: itemsFor("Fabrikam") } });
    await mountHook(warmA);
    const keyA = resolveBrandCenterFontCacheKey(warmA, WEB)!;
    seedStaleEntry(keyA, "Fabrikam");

    // One spy shared by both scopes: scope A's revalidation stays pending
    // behind the gate and answers 403 once released; every later request
    // (scope B's load and its items query) serves the default routes.
    let gate403!: (res: ReturnType<typeof response>) => void;
    const gate = new Promise<ReturnType<typeof response>>((resolve) => {
      gate403 = resolve;
    });
    const deniedA = mockContext();
    const getA = (deniedA.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get;
    let configCalls = 0;
    getA.mockImplementation(async (url: string) => {
      if (url.includes("SP.BrandCenter/Configuration")) {
        configCalls += 1;
        if (configCalls === 1) {
          return gate;
        }
        return response(brandCenterConfiguration(WEB));
      }
      if (url.includes("/items")) {
        return response(itemsFor("Fabrikam Next"));
      }
      return response({ value: [] });
    });

    let setSiteUrl: ((url: string) => void) | undefined;
    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      const [siteUrl, setState] = React.useState<string | undefined>(undefined);
      setSiteUrl = setState;
      latest = useBrandCenterFonts(siteUrl === undefined ? {} : { siteUrl });
      return null;
    };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    openRoots.push(root);
    // Initial mount serves scope A from the stale entry while its gated
    // revalidation stays pending.
    const initialContext = {
      ...(warmA as unknown as Record<string, unknown>),
      spHttpClient: {
        get: (deniedA.spHttpClient as unknown as { get: ReturnType<typeof vi.fn> }).get,
      },
    } as unknown as BaseComponentContext;
    await React.act(async () => {
      root.render(
        <SPFxContext.Provider value={initialContext}>
          <Probe />
        </SPFxContext.Provider>,
      );
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam");

    // Switch to scope B (different cache scope); its fonts load successfully.
    await React.act(async () => {
      setSiteUrl!(siteB);
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(latest?.defaultFont?.name).toBe("Fabrikam Next");
    expect(latest?.isBrandCenterAvailable).toBe(true);
    const nameAt403 = latest?.defaultFont?.name;
    const errBefore403 = latest?.error;
    const loadingBefore403 = latest?.loading;

    // Scope A finally answers HTTP 403.
    await React.act(async () => {
      gate403(response({ "odata.error": "Access denied" }, 403));
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    // Scope B's state is completely untouched.
    expect(latest?.defaultFont?.name).toBe(nameAt403);
    expect(latest?.isBrandCenterAvailable).toBe(true);
    expect(latest?.loading).toBe(loadingBefore403);
    expect(latest?.error).toBe(errBefore403);
    expect(latest?.error).toBeUndefined();
  });
});
