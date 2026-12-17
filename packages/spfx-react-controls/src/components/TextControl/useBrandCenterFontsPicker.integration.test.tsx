// @vitest-environment happy-dom

// Integration regression test: `useBrandCenterFonts` (real hook, real REST
// metadata parsing) feeding the real TextControl Font family picker.
//
// Covers the bug found by live tenant validation: the Brand Fonts library
// returns OData__SPFontFaces as an ARRAY of weight/style labels. The old
// implementation assumed a string and threw a TypeError, so the hook silently
// degraded to the Fluent UI fallback stack and the picker never listed the
// Brand Center fonts. The test also covers asynchronous font arrival: the
// picker must show only standard fonts while loading and pick up the Brand
// Center family once the REST responses resolve.

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TextControlToolbar } from "./TextControlToolbar";
import { useTextControlEditor } from "./useTextControlEditor";
import { useBrandCenterFonts } from "../../hooks/useBrandCenterFonts";
import { SPFxContext } from "../../spfx/SPFxContext";
import type { IUseBrandCenterFontsReturn } from "../../models/IUseBrandCenterFonts";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const WEB = "https://contoso.sharepoint.com/sites/branding";

const response = (body: unknown) => ({
  ok: true,
  status: 200,
  statusText: "OK",
  json: async () => body,
});

/**
 * SPFx context whose spHttpClient serves the live-tenant response shape:
 * OData__SPFontFaces as an array of weight/style labels (variable font).
 * Responses stay pending until the returned `release()` is called, so the
 * test controls the asynchronous arrival seam.
 */
const mockSpfxContext = (): BaseComponentContext & { release: () => void } => {
  let resolveGate!: () => void;
  const gate = new Promise<void>((resolve) => {
    resolveGate = resolve;
  });
  const get = vi.fn(async (url: string) => {
    await gate;
    if (url.includes("SP.BrandCenter/Configuration")) {
      return response({
        BrandFontLibraryId: "00000000-0000-0000-0000-000000000001",
        BrandFontLibraryUrl: `${WEB}/Brand%20Center/Fonts`,
        SiteUrl: WEB,
        IsBrandCenterSiteFeatureEnabled: true,
      });
    }
    return response({
      value: [
        {
          Id: 1,
          FileLeafRef: "InterVariable.woff2",
          FileRef: `${WEB}/Brand Center/Fonts/InterVariable.woff2`,
          OData__SPFontFamilyName: "Inter Variable",
          // Real live-tenant shape: an array of labels, not a string.
          OData__SPFontFaces: ["Thin", "Bold"],
          OData__SPFontVisible: true,
          File: {
            Name: "InterVariable.woff2",
            ServerRelativeUrl: "/sites/branding/Brand Center/Fonts/InterVariable.woff2",
          },
        },
      ],
    });
  });
  return {
    spHttpClient: { get },
    pageContext: { web: { absoluteUrl: WEB } },
    release: () => resolveGate(),
  } as unknown as BaseComponentContext & { release: () => void };
};

interface HostHarnessProps {
  context: BaseComponentContext;
  latest: { current: IUseBrandCenterFontsReturn | undefined };
}

/** Inner host: consumes the SPFx context via `useSPFxContext` through the hook. */
const HostInner: React.FC<{
  latest: HostHarnessProps["latest"];
}> = ({ latest }) => {
  const fonts = useBrandCenterFonts({ siteUrl: WEB });
  latest.current = fonts;
  const editor = useTextControlEditor({ editable: true, content: "<p>Brand text</p>" });

  return (
    <FluentProvider theme={webLightTheme}>
      {editor && (
        <span data-testid="picker-host">
          <TextControlToolbar editor={editor} editable fontFamilies={fonts.fonts} />
        </span>
      )}
    </FluentProvider>
  );
};

/**
 * Mirrors the production host wiring: the hook result is passed straight to
 * `TextControlToolbar.fontFamilies` (no static fixtures in between). The
 * hook runs inside the `SPFxContext.Provider`, exactly like an SPFx
 * web part wrapped by `SPFxControlsProvider`.
 */
const HostHarness: React.FC<HostHarnessProps> = ({ context, latest }) => (
  <SPFxContext.Provider value={context}>
    <HostInner latest={latest} />
  </SPFxContext.Provider>
);

const mountedRoots: Root[] = [];

afterEach(async () => {
  await React.act(async () => {
    mountedRoots.splice(0).forEach((root) => root.unmount());
  });
  document.body.replaceChildren();
  document.head
    .querySelectorAll('style[data-brand-font]')
    .forEach((style) => style.remove());
  vi.restoreAllMocks();
});

const flush = async (ms = 50): Promise<void> => {
  await new Promise((resolve) => window.setTimeout(resolve, ms));
};

const openPicker = async (): Promise<void> => {
  const button = document.querySelector<HTMLButtonElement>(
    'button[aria-label="Font family"]',
  );
  expect(button, "Font family picker not rendered").not.toBeNull();
  await React.act(async () => {
    button?.click();
    await flush();
  });
};

const pickerOptionNames = (): string[] =>
  Array.from(document.querySelectorAll('[role="option"]')).map(
    (option) => option.textContent ?? "",
  );

describe("useBrandCenterFonts → TextControl font picker integration", () => {
  it("loads Brand Center fonts asynchronously into the Font family picker (array-shaped REST metadata)", async () => {
    const context = mockSpfxContext();
    const latest: { current: IUseBrandCenterFontsReturn | undefined } = { current: undefined };
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    mountedRoots.push(root);

    // Mount: the hook starts loading — no Brand Center fonts yet. The mock
    // REST responses are still pending behind the gate.
    await React.act(async () => {
      root.render(<HostHarness context={context} latest={latest} />);
      await flush();
    });

    expect(latest.current?.loading).toBe(true);
    expect(latest.current?.fonts.some((font) => !font.isFallback)).toBe(false);

    // While loading, the picker lists only standard fonts.
    await openPicker();
    expect(pickerOptionNames()).not.toContain("Inter Variable");

    // The REST responses arrive asynchronously — release the gate inside
    // act, the exact seam the array-shaped metadata fix addresses.
    await React.act(async () => {
      context.release();
      await flush();
    });

    expect(latest.current?.loading).toBe(false);
    expect(latest.current?.isBrandCenterAvailable).toBe(true);
    expect(latest.current?.error).toBeUndefined();
    // The parser maps EVERY array label — not just the first element.
    const brandFont = latest.current?.fonts.find((font) => font.name === "Inter Variable");
    expect(brandFont?.fontFaces).toEqual([
      {
        url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`,
        fontWeight: 100,
        fontStyle: "normal",
      },
      {
        url: `${WEB}/Brand Center/Fonts/InterVariable.woff2`,
        fontWeight: 700,
        fontStyle: "normal",
      },
    ]);
    // @font-face rules were injected for the parsed faces (one style element
    // per face, tagged with the family name).
    const injected = Array.from(
      document.querySelectorAll('style[data-brand-font="Inter Variable"]'),
    )
      .map((style) => style.textContent ?? "")
      .join("\n");
    expect(injected).toContain("font-family: \"Inter Variable\"");
    expect(injected).toContain("font-weight: 100");
    expect(injected).toContain("font-weight: 700");

    // The picker — fed straight from the hook result — now lists the Brand
    // Center family in the already-open listbox.
    await expect
      .poll(() => pickerOptionNames())
      .toContain("Inter Variable");
    // Brand Center fonts render before the standard list.
    const optionNames = pickerOptionNames();
    expect(optionNames.indexOf("Inter Variable")).toBeLessThan(
      optionNames.indexOf("Segoe UI"),
    );
  });
});