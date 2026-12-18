// @vitest-environment happy-dom

// Regression tests for the SharePoint REST field mapping used by
// `useBrandCenterFonts` against the Brand Center Fonts library.
//
// Background: the library columns have internal names starting with an
// underscore ('_SPFontFamilyName', '_SPFontFaces', '_SPFontVisible'). The
// REST API requires the 'OData__' prefix in both $select and the response
// JSON; the raw names fail with HTTP 400 ("The field or property
// '_SPFontFamilyName' does not exist"). The fixtures below mirror a real
// tenant response (odata=nometadata, top-level properties, `value` array).

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBrandCenterFonts, type IUseBrandCenterFontsReturn } from "./useBrandCenterFonts";
import { resetBrandCenterFontCacheForTests } from "./brandCenterFontCache";
import { SPFxContext } from "../spfx/SPFxContext";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WEB = "https://contoso.sharepoint.com/sites/branding";
const CONFIG_URL = `${WEB}/_api/SP.BrandCenter/Configuration`;

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  document.head
    .querySelectorAll('style[data-brand-font]')
    .forEach((style) => style.remove());
  // The hook now shares a sessionStorage-backed metadata cache and an
  // in-flight request map across instances — start every test cold.
  resetBrandCenterFontCacheForTests();
  vi.restoreAllMocks();
});

/** Real-shape `SP.BrandCenter/Configuration` response (odata=nometadata). */
function brandCenterConfiguration(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    BrandFontLibraryId: "00000000-0000-0000-0000-000000000001",
    BrandFontLibraryUrl: `${WEB}/Brand%20Center/Fonts`,
    SiteUrl: WEB,
    IsPublicCdnEnabled: false,
    IsBrandCenterSiteFeatureEnabled: true,
    ...overrides,
  };
}

/**
 * Real-shape Brand Fonts library item (odata=nometadata). Field names carry
 * the 'OData__' prefix exactly as the live tenant returns them, including
 * casing ('SP' and 'F'/'V' capitalized).
 *
 * `faces` mirrors the live column: the tenant returns a string array
 * (`["Medium"]`, or the full label set for variable fonts). A single string
 * is the legacy shape and is retained for backward-compatibility tests.
 */
function fontItem(
  id: number,
  fileName: string,
  values: {
    family?: string;
    // The live column shape (string or string[]), plus malformed values to
    // exercise the defensive normalization paths.
    faces?: unknown;
    visible?: boolean;
  } = {},
): Record<string, unknown> {
  return {
    Id: id,
    FSObjType: 0,
    BaseName: fileName,
    FileLeafRef: fileName,
    // In odata=nometadata responses FileRef is an absolute URL; File/
    // ServerRelativeUrl stays server-relative (this is the combination the
    // real Brand Center library returns).
    FileRef: `${WEB}/Brand Center/Fonts/${fileName}`,
    OData__SPFontFamilyName: values.family,
    OData__SPFontFaces: values.faces,
    OData__SPFontVisible: values.visible ?? true,
    File: {
      Name: fileName,
      ServerRelativeUrl: `/sites/branding/Brand Center/Fonts/${fileName}`,
    },
  };
}

function response(body: unknown, status = 200): Record<string, unknown> {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Error",
    json: async () => body,
  };
}

interface IRoute {
  config?: { body: unknown; status?: number };
  items?: { body: unknown; status?: number };
}

/**
 * Mocks the SPFx context with a `spHttpClient` that serves the Brand Center
 * configuration endpoint and the font library items endpoint. Returns the
 * recorded request URLs for exact assertion.
 */
function mockContext(routes: IRoute): {
  context: BaseComponentContext;
  urls: string[];
  get: ReturnType<typeof vi.fn>;
} {
  const urls: string[] = [];
  const get = vi.fn(async (url: string) => {
    urls.push(url);
    if (url.includes("SP.BrandCenter/Configuration")) {
      const route = routes.config;
      return response(route?.body, route?.status);
    }
    const route = routes.items;
    if (!route) return response({ value: [] });
    return response(route.body, route.status);
  });

  // Mirrors a real BaseComponentContext: the page context shares the same
  // absolute web URL as the branding site used in the fixtures.
  const context = {
    spHttpClient: { get },
    pageContext: {
      web: { absoluteUrl: WEB },
    },
  } as unknown as BaseComponentContext;

  return { context, urls, get };
}

interface IHarness {
  current: () => IUseBrandCenterFontsReturn;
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
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <SPFxContext.Provider value={context}>
        <Probe />
      </SPFxContext.Provider>,
    );
  });
  // Flush the async fetch triggered by the mount effect.
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  return {
    current: () => {
      if (!latest) throw new Error("Hook did not render");
      return latest;
    },
  };
}

function selectFields(url: string): string[] {
  const match = /\$select=([^&]*)/.exec(url);
  return match ? match[1].split(",") : [];
}

describe("useBrandCenterFonts — REST field mapping", () => {
  it("requests the OData__-prefixed field names with exact casing in $select", async () => {
    const { context, urls } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "ContosoSans-Regular.woff2", {
              family: "Contoso Sans",
              faces: "Regular",
            }),
          ],
        },
      },
    });

    await mountHook(context);

    expect(urls[0]).toBe(CONFIG_URL);
    const itemsUrl = urls.find((url) => url.includes("/items"))!;
    expect(itemsUrl).toBeDefined();
    // Exact field names and casing as verified against the live tenant.
    const fields = selectFields(itemsUrl);
    expect(fields).toContain("OData__SPFontFamilyName");
    expect(fields).toContain("OData__SPFontFaces");
    expect(fields).toContain("OData__SPFontVisible");
    // No unprefixed internal names may leak into the request — they cause
    // HTTP 400 on real tenants.
    expect(itemsUrl).not.toMatch(/(^|[=&,])_sp/i);
  });

  it("reads font metadata from the OData__-prefixed response fields", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            // The filename prefix intentionally differs from the expected
            // family name: the hook's fallback derives the family from the
            // filename (part before the first hyphen), so this test can only
            // pass if OData__SPFontFamilyName is actually read from the
            // response — a filename-fallback regression must fail here.
            fontItem(1, "LegacyPrefix-Regular.woff2", {
              family: "Fabrikam",
              faces: "Regular",
              visible: true,
            }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.error).toBeUndefined();
    expect(result.isBrandCenterAvailable).toBe(true);
    const font = result.fonts.find((entry) => entry.name === "Fabrikam");
    expect(font).toBeDefined();
    expect(font?.fontFaces).toHaveLength(1);
    expect(font?.fontFaces[0]).toEqual({
      url: `${WEB}/Brand Center/Fonts/LegacyPrefix-Regular.woff2`,
      fontWeight: 400,
      fontStyle: "normal",
    });
  });

  it("groups library items by OData__SPFontFamilyName into one font with multiple faces", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Liteworks-Regular.woff2", {
              family: "Liteworks",
              faces: "Regular",
            }),
            fontItem(2, "Liteworks-Italic.woff2", {
              family: "Liteworks",
              faces: "Italic",
            }),
            fontItem(3, "Liteworks-Bold.woff2", {
              family: "Liteworks",
              faces: "Bold",
            }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    const liteworks = result.fonts.filter((font) => font.name === "Liteworks");
    expect(liteworks).toHaveLength(1);
    expect(liteworks[0].fontFaces).toHaveLength(3);
  });

  it("maps OData__SPFontFaces weight/style labels to numeric weights and italic style", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Light.woff2", { family: "Fabrikam", faces: "Light" }),
            fontItem(2, "Fabrikam-SemiBold.woff2", { family: "Fabrikam", faces: "SemiBold" }),
            fontItem(3, "Fabrikam-ExtraBold.woff2", { family: "Fabrikam", faces: "ExtraBold" }),
            fontItem(4, "Fabrikam-BoldIt.woff2", { family: "Fabrikam", faces: "Bold Italic" }),
            fontItem(5, "Fabrikam-ThinItalic.woff2", { family: "Fabrikam", faces: "Thin Italic" }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const faces = hook.current().fonts.find((font) => font.name === "Fabrikam")
      ?.fontFaces;

    expect(faces).toHaveLength(5);
    expect(faces?.[0]).toMatchObject({ fontWeight: 300, fontStyle: "normal" });
    expect(faces?.[1]).toMatchObject({ fontWeight: 600, fontStyle: "normal" });
    expect(faces?.[2]).toMatchObject({ fontWeight: 800, fontStyle: "normal" });
    expect(faces?.[3]).toMatchObject({ fontWeight: 700, fontStyle: "italic" });
    expect(faces?.[4]).toMatchObject({ fontWeight: 100, fontStyle: "italic" });
  });

  it("parses the real array-shape OData__SPFontFaces value (live tenant: [\"Medium\"])", async () => {
    // Regression: the live Brand Center tenant returns OData__SPFontFaces as
    // an array of weight/style labels (275/276 font files observed live).
    // Treating the value as a string (e.g. calling .trim()) threw a TypeError
    // and replaced every Brand Center font with the Fluent UI fallbacks.
    // The filenames deliberately describe DIFFERENT weights than the
    // metadata, so the assertions can only pass if the parser reads the
    // OData__SPFontFaces field instead of deriving weight from the filename.
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Inter-Heavy.woff2", { family: "Inter", faces: ["Medium"] }),
            fontItem(2, "Inter-BlackItalic.woff2", { family: "Inter", faces: ["Regular"] }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.isBrandCenterAvailable).toBe(true);
    expect(result.error).toBeUndefined();
    const inter = result.fonts.find((font) => font.name === "Inter");
    expect(inter).toBeDefined();
    expect(inter?.isFallback).toBeFalsy();
    // "Heavy" in the filename must NOT win: metadata says Medium (500).
    // "BlackItalic" must NOT win either: metadata says Regular (400, normal).
    expect(inter?.fontFaces).toEqual([
      {
        url: `${WEB}/Brand Center/Fonts/Inter-Heavy.woff2`,
        fontWeight: 500,
        fontStyle: "normal",
      },
      {
        url: `${WEB}/Brand Center/Fonts/Inter-BlackItalic.woff2`,
        fontWeight: 400,
        fontStyle: "normal",
      },
    ]);
  });

  it("maps every label of a multi-valued variable-font OData__SPFontFaces array", async () => {
    const labels = [
      "Thin", "ExtraLight", "Light", "Regular",
      "Medium", "SemiBold", "Bold", "ExtraBold", "Black",
    ];
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "InterVariable.woff2", {
              family: "Inter Variable",
              faces: labels,
            }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    // One file whose metadata lists all nine weights still yields all nine
    // faces — not just the first array element.
    const variable = hook.current().fonts.find((font) => font.name === "Inter Variable");
    expect(variable?.fontFaces).toHaveLength(9);
    expect(variable?.fontFaces).toEqual([
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 100, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 200, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 300, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 400, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 500, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 600, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 700, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 800, fontStyle: "normal" },
      { url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`, fontWeight: 900, fontStyle: "normal" },
    ]);
  });

  it("retains the valid font families when one item has null faces metadata and another has no faces field", async () => {
    // Live tenant observation: one of the 276 font files returns null for
    // OData__SPFontFaces. That single null item must not drop the family nor
    // poison the response for the other 275 array-shaped items.
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Medium.woff2", { family: "Fabrikam", faces: ["Medium"] }),
            { ...fontItem(2, "Fabrikam-NullFaces.woff2", { family: "Fabrikam" }), OData__SPFontFaces: null },
            (() => {
              const item: Record<string, unknown> = fontItem(3, "Orphan-Regular.woff2", {
                family: "Orphan",
              });
              delete item.OData__SPFontFaces;
              return item;
            })(),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.isBrandCenterAvailable).toBe(true);
    expect(result.error).toBeUndefined();
    expect(result.fonts.map((font) => font.name).sort()).toEqual(["Fabrikam", "Orphan"]);

    const fabrikam = result.fonts.find((font) => font.name === "Fabrikam");
    // The null item's family is preserved with filename-derived faces:
    // "Medium" → 500, "...NullFaces" → default 400.
    expect(fabrikam?.fontFaces).toEqual([
      {
        url: `${WEB}/Brand Center/Fonts/Fabrikam-Medium.woff2`,
        fontWeight: 500,
        fontStyle: "normal",
      },
      {
        url: `${WEB}/Brand Center/Fonts/Fabrikam-NullFaces.woff2`,
        fontWeight: 400,
        fontStyle: "normal",
      },
    ]);
    // The missing field falls back to filename parsing ("Regular" → 400).
    const orphan = result.fonts.find((font) => font.name === "Orphan");
    expect(orphan?.fontFaces).toHaveLength(1);
    expect(orphan?.fontFaces[0]).toMatchObject({ fontWeight: 400, fontStyle: "normal" });
  });

  it("treats empty and whitespace-only arrays as absent and falls back to filename parsing", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Bold.woff2", { family: "Fabrikam", faces: [] }),
            fontItem(2, "Fabrikam-Italic.woff2", { family: "Fabrikam", faces: ["   ", ""] }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    // The empty-array items do not throw and do not disappear: filename
    // parsing yields Bold → 700 and Italic → 400/italic.
    const faces = hook.current().fonts.find((font) => font.name === "Fabrikam")?.fontFaces;
    expect(faces).toEqual([
      {
        url: `${WEB}/Brand Center/Fonts/Fabrikam-Bold.woff2`,
        fontWeight: 700,
        fontStyle: "normal",
      },
      {
        url: `${WEB}/Brand Center/Fonts/Fabrikam-Italic.woff2`,
        fontWeight: 400,
        fontStyle: "italic",
      },
    ]);
  });

  it("ignores non-string and unrecognized array entries without losing the rest", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-SemiBoldItalic.woff2", {
              family: "Fabrikam",
              // Mixed junk: non-string labels are skipped, "Bold Italic"
              // still maps, and the token that matches no weight keyword
              // ("extra" alone → no keyword) falls back to 400 without
              // discarding the family.
              faces: [42, null, { weight: 700 }, "Bold Italic", "Fabrikam Extra"],
            }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.error).toBeUndefined();
    const faces = result.fonts.find((font) => font.name === "Fabrikam")?.fontFaces;
    expect(faces).toEqual([
      {
        url: `${WEB}/Brand Center/Fonts/Fabrikam-SemiBoldItalic.woff2`,
        fontWeight: 700,
        fontStyle: "italic",
      },
      {
        url: `${WEB}/Brand Center/Fonts/Fabrikam-SemiBoldItalic.woff2`,
        fontWeight: 400,
        fontStyle: "normal",
      },
    ]);
  });

  it("matches the most specific weight token: 'bold' must not win inside 'extrabold'", async () => {
    // Regression: the keyword scan iterated WEIGHT_MAP in insertion order,
    // so "bold" (700) matched before "extrabold" (800) in labels like
    // "Condensed ExtraBold" and filenames like "InterDisplay-ExtraBold".
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Contoso-CondBold.woff2", { family: "Contoso", faces: "Condensed ExtraBold" }),
            fontItem(2, "Contoso-CondBoldIt.woff2", { family: "Contoso", faces: "Condensed ExtraBold Italic" }),
            fontItem(3, "Condensed UltraBold.woff2", { family: "Contoso", faces: "Condensed UltraBold" }),
            fontItem(4, "InterDisplay-ExtraBold.woff2", { family: "Contoso" }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const faces = hook.current().fonts.find((font) => font.name === "Contoso")?.fontFaces;

    expect(faces).toHaveLength(4);
    expect(faces?.[0]).toMatchObject({ fontWeight: 800, fontStyle: "normal" });
    expect(faces?.[1]).toMatchObject({ fontWeight: 800, fontStyle: "italic" });
    expect(faces?.[2]).toMatchObject({ fontWeight: 800, fontStyle: "normal" });
    // Filename fallback goes through the same precedence rules:
    // "InterDisplay-ExtraBold" → extrabold (800), not bold (700).
    expect(faces?.[3]).toMatchObject({ fontWeight: 800, fontStyle: "normal" });
  });

  it("keeps plain 'Bold', 'Thin' and 'Light' filenames unaffected by token precedence", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Bold.woff2", { family: "Fabrikam" }),
            fontItem(2, "Fabrikam-Thin.woff2", { family: "Fabrikam" }),
            fontItem(3, "Fabrikam-LightItalic.woff2", { family: "Fabrikam" }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const faces = hook.current().fonts.find((font) => font.name === "Fabrikam")?.fontFaces;

    expect(faces?.[0]).toMatchObject({ fontWeight: 700, fontStyle: "normal" });
    expect(faces?.[1]).toMatchObject({ fontWeight: 100, fontStyle: "normal" });
    expect(faces?.[2]).toMatchObject({ fontWeight: 300, fontStyle: "italic" });
  });

  it("excludes items whose OData__SPFontVisible flag is false", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Regular.woff2", {
              family: "Fabrikam",
              faces: "Regular",
              visible: true,
            }),
            fontItem(2, "Fabrikam-Deprecated.woff2", {
              family: "Fabrikam Hidden",
              faces: "Regular",
              visible: false,
            }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.fonts.map((font) => font.name)).toEqual(["Fabrikam"]);
  });

  it("marks the first brand font as default when none is explicitly set", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Regular.woff2", { family: "Fabrikam", faces: "Regular" }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.defaultFont?.name).toBe("Fabrikam");
    expect(result.fontFamilyNames).toEqual(["Fabrikam"]);
  });

  it("falls back to Fluent UI defaults when Brand Center is not enabled", async () => {
    const { context, urls } = mockContext({
      config: {
        body: brandCenterConfiguration({ IsBrandCenterSiteFeatureEnabled: false }),
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.error).toBeUndefined();
    expect(result.isBrandCenterAvailable).toBe(false);
    expect(result.loading).toBe(false);
    expect(result.fonts.length).toBeGreaterThan(0);
    expect(result.fonts.every((font) => font.isFallback)).toBe(true);
    expect(result.defaultFont).toBeDefined();
    // No items query is made when Brand Center is not configured.
    expect(urls.some((url) => url.includes("/items"))).toBe(false);
  });

  it("falls back to Fluent UI defaults on HTTP 403 and surfaces the error", async () => {
    const { context } = mockContext({
      config: { body: { "odata.error": "Access denied" }, status: 403 },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.isBrandCenterAvailable).toBe(false);
    expect(result.error).toContain("403");
    expect(result.fonts.length).toBeGreaterThan(0);
    expect(result.fonts.every((font) => font.isFallback)).toBe(true);
    expect(result.loading).toBe(false);
  });

  it("falls back to Fluent UI defaults on HTTP 400 from the items endpoint", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          error: {
            message: {
              value:
                "The field or property '_SPFontFamilyName' does not exist.",
            },
          },
        },
        status: 400,
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.isBrandCenterAvailable).toBe(false);
    expect(result.error).toContain("400");
    expect(result.fonts.every((font) => font.isFallback)).toBe(true);
  });

  it("preserves the public hook contract", async () => {
    const { context } = mockContext({
      config: { body: brandCenterConfiguration() },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Regular.woff2", { family: "Fabrikam", faces: "Regular" }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(Object.keys(result).sort()).toEqual(
      [
        "defaultFont",
        "error",
        "fonts",
        "fontFamilyNames",
        "isBrandCenterAvailable",
        "loading",
        "refresh",
      ].sort(),
    );
    expect(typeof result.refresh).toBe("function");
  });

  it("prevents HTTP requests when disabled: true is set", async () => {
    const { context, get } = mockContext({});
    let latest: IUseBrandCenterFontsReturn | undefined;
    const Probe: React.FunctionComponent = () => {
      latest = useBrandCenterFonts({ disabled: true });
      return null;
    };

    const host = document.createElement("div");
    document.body.append(host);
    const disabledRoot = createRoot(host);
    try {
      await React.act(async () => {
        disabledRoot.render(
          <SPFxContext.Provider value={context}>
            <Probe />
          </SPFxContext.Provider>,
        );
      });
      await React.act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
    } finally {
      await React.act(async () => disabledRoot.unmount());
    }

    expect(get).not.toHaveBeenCalled();
    expect(latest?.loading).toBe(false);
    expect(latest?.error).toBeUndefined();
    expect(latest?.isBrandCenterAvailable).toBe(false);
  });

  it("supports static fonts and the disabled option without any HTTP call", async () => {
    const { context, get } = mockContext({});

    const staticFonts = [
      {
        id: "static-1",
        name: "Static Sans",
        isDefault: true,
        fontFaces: [],
      },
    ];

    const hook = await mountHook(context, { fonts: staticFonts });
    const result = hook.current();

    expect(get).not.toHaveBeenCalled();
    expect(result.fonts).toEqual(staticFonts);
    expect(result.defaultFont?.name).toBe("Static Sans");
    expect(result.loading).toBe(false);
    expect(result.error).toBeUndefined();
  });

  it("handles SP.ResourcePath-shaped configuration URLs", async () => {
    const { context } = mockContext({
      config: {
        body: brandCenterConfiguration({
          BrandFontLibraryUrl: {
            DecodedUrl: `${WEB}/Brand Center/Fonts`,
          },
          SiteUrl: { DecodedUrl: WEB },
        }),
      },
      items: {
        body: {
          value: [
            fontItem(1, "Fabrikam-Regular.woff2", { family: "Fabrikam", faces: "Regular" }),
          ],
        },
      },
    });

    const hook = await mountHook(context, { siteUrl: WEB });
    const result = hook.current();

    expect(result.isBrandCenterAvailable).toBe(true);
    expect(result.error).toBeUndefined();
  });
});