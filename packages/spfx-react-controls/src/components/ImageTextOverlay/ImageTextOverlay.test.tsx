// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  FluentProvider,
  webDarkTheme,
  webLightTheme,
} from "@fluentui/react-components";
import { afterEach, describe, expect, it } from "vitest";
import { ImageTextOverlay } from "./ImageTextOverlay";
import {
  IMAGE_TEXT_OVERLAY_CONTENT_POSITIONS,
  resolveImageTextOverlayPlacement,
} from "./ImageTextOverlayContentPosition";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const DEMO_IMAGE = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";

let container: HTMLDivElement;
let root: Root | undefined;

const render = async (element: React.ReactElement): Promise<void> => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await React.act(async () => {
    root!.render(element);
    // Let the TipTap editor initialize.
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const unmount = async (): Promise<void> => {
  if (!root) return;
  const currentRoot = root;
  root = undefined;
  await React.act(async () => {
    currentRoot.unmount();
  });
};

/**
 * Stack renders its styles through an Emotion class rather than inline styles.
 * Collect the cssText of every stylesheet rule matching the element's classes
 * so tests can assert the painted properties regardless of rendering mode.
 */
const appliedCssText = (element: HTMLElement): string => {
  const classTokens = element.className
    .split(/\s+/)
    .filter((token) => token.length > 0);
  const parts: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules)) {
      const selector = (rule as CSSStyleRule).selectorText ?? '';
      if (classTokens.some((token) => selector.includes(token)))
        parts.push((rule as CSSStyleRule).cssText ?? '');
    }
  }
  return parts.join(' ');
};

/** Stubs HTMLElement.clientWidth for measured-width tests. */
const stubClientWidth = (
  width: number | ((element: HTMLElement) => number),
): (() => void) => {
  const original = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "clientWidth",
  );
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get(this: HTMLElement) {
      return typeof width === "function" ? width(this) : width;
    },
  });
  return () => {
    if (original)
      Object.defineProperty(HTMLElement.prototype, "clientWidth", original);
    else
      delete (
        HTMLElement.prototype as unknown as Record<string, unknown>
      ).clientWidth;
  };
};

afterEach(async () => {
  await unmount().catch(() => undefined);
  document.body.replaceChildren();
});

describe("resolveImageTextOverlayPlacement", () => {
  it("maps all nine positions to flexbox alignment", () => {
    expect(resolveImageTextOverlayPlacement("top-left")).toEqual({
      horizontal: "flex-start",
      vertical: "flex-start",
    });
    expect(resolveImageTextOverlayPlacement("top-center")).toEqual({
      horizontal: "center",
      vertical: "flex-start",
    });
    expect(resolveImageTextOverlayPlacement("top-right")).toEqual({
      horizontal: "flex-end",
      vertical: "flex-start",
    });
    expect(resolveImageTextOverlayPlacement("center-left")).toEqual({
      horizontal: "flex-start",
      vertical: "center",
    });
    expect(resolveImageTextOverlayPlacement("center")).toEqual({
      horizontal: "center",
      vertical: "center",
    });
    expect(resolveImageTextOverlayPlacement("center-right")).toEqual({
      horizontal: "flex-end",
      vertical: "center",
    });
    expect(resolveImageTextOverlayPlacement("bottom-left")).toEqual({
      horizontal: "flex-start",
      vertical: "flex-end",
    });
    expect(resolveImageTextOverlayPlacement("bottom-center")).toEqual({
      horizontal: "center",
      vertical: "flex-end",
    });
    expect(resolveImageTextOverlayPlacement("bottom-right")).toEqual({
      horizontal: "flex-end",
      vertical: "flex-end",
    });
  });

  it("lists exactly nine unique positions", () => {
    expect(IMAGE_TEXT_OVERLAY_CONTENT_POSITIONS).toHaveLength(9);
    expect(new Set(IMAGE_TEXT_OVERLAY_CONTENT_POSITIONS).size).toBe(
      IMAGE_TEXT_OVERLAY_CONTENT_POSITIONS.length,
    );
  });
});

describe("ImageTextOverlay", () => {
  it("renders the editable toolbar above the image frame in normal flow", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>Overlay text</p>" />
      </FluentProvider>,
    );

    const frame = container.querySelector(
      "[data-image-text-overlay-frame]",
    ) as HTMLElement;
    const toolbar = container.querySelector(
      '[aria-label="Text formatting"]',
    ) as HTMLElement;
    expect(frame).toBeTruthy();
    expect(toolbar).toBeTruthy();
    // The toolbar precedes the frame in DOM order (normal flow above the image).
    expect(
      frame.compareDocumentPosition(toolbar) &
        Node.DOCUMENT_POSITION_PRECEDING,
    ).toBeTruthy();
    expect(toolbar.style.position ?? "").not.toBe("absolute");
    expect(toolbar.style.position ?? "").not.toBe("fixed");
  });

  it("renders the optional footer inside the content block, below the text surface", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>Body text</p>"
          footer={<button type="button">Open guide</button>}
        />
      </FluentProvider>,
    );

    const footer = container.querySelector(
      "[data-image-text-overlay-content-footer]",
    ) as HTMLElement;
    const surface = container.querySelector(
      "[data-text-control-appearance]",
    ) as HTMLElement;
    expect(footer).toBeTruthy();
    expect(footer.textContent).toContain("Open guide");
    // The footer sits directly below the text surface within the same
    // content layer (DOM order: surface first, footer after).
    expect(
      surface.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const contentLayer = container.querySelector(
      "[data-image-text-overlay-content-layer]",
    ) as HTMLElement;
    expect(contentLayer.contains(footer)).toBe(true);
  });

  it("keeps the footer out of the serialized document and renders it read-only", async () => {
    let lastHtml = "";
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>Body text</p>"
          editable={false}
          onChange={(change) => {
            lastHtml = change.html;
          }}
          footer={<span data-test="cta-footer">Docs</span>}
        />
      </FluentProvider>,
    );

    const footer = container.querySelector(
      '[data-image-text-overlay-content-footer] [data-test="cta-footer"]',
    ) as HTMLElement;
    expect(footer).toBeTruthy();
    // The footer is never part of the ProseMirror document.
    expect(
      container.querySelector(".ProseMirror")?.textContent,
    ).not.toContain("Docs");
    // No editor interaction happened, so nothing was persisted.
    expect(lastHtml).toBe("");
  });

  it("shares background and padding across text and footer via the IC6 content surface", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>Body text</p>"
          contentBackground="rgba(20, 20, 20, 0.6)"
          contentPadding={24}
          footer={<button type="button">View more</button>}
        />
      </FluentProvider>,
    );

    const surfaceWrapper = container.querySelector(
      "[data-image-text-overlay-content-surface]",
    ) as HTMLElement;
    expect(surfaceWrapper).toBeTruthy();
    // The wrapper owns the shared background and padding.
    expect(surfaceWrapper.style.backgroundColor).toBe("rgba(20, 20, 20, 0.6)");
    expect(surfaceWrapper.style.padding).toBe("24px");
    // Both the text surface and the footer live inside the shared wrapper.
    const textSurface = surfaceWrapper.querySelector(
      "[data-text-control-appearance]",
    ) as HTMLElement;
    const footer = surfaceWrapper.querySelector(
      "[data-image-text-overlay-content-footer]",
    ) as HTMLElement;
    expect(textSurface).toBeTruthy();
    expect(footer).toBeTruthy();
    // DOM order inside the shared surface: text surface first, footer after.
    expect(
      textSurface.compareDocumentPosition(footer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("keeps the legacy direct surface when no footer is present", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>Body text</p>"
          contentBackground="rgba(20, 20, 20, 0.6)"
          contentPadding="2rem"
        />
      </FluentProvider>,
    );

    // Legacy path: no shared wrapper — the text surface renders directly
    // inside the content layer exactly as before IC6.
    expect(
      container.querySelector("[data-image-text-overlay-content-surface]"),
    ).toBeFalsy();
    const contentLayer = container.querySelector(
      "[data-image-text-overlay-content-layer]",
    ) as HTMLElement;
    const textSurface = container.querySelector(
      "[data-text-control-appearance]",
    ) as HTMLElement;
    expect(contentLayer.contains(textSurface)).toBe(true);
  });

  it("renders no footer wrapper when the footer prop is omitted", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>Hi</p>" />
      </FluentProvider>,
    );

    expect(
      container.querySelector("[data-image-text-overlay-content-footer]"),
    ).toBeFalsy();
  });

  it("hides the toolbar in read-only mode but keeps the content visible", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>Published content</p>"
          editable={false}
        />
      </FluentProvider>,
    );

    expect(
      container.querySelector('[aria-label="Text formatting"]'),
    ).toBeFalsy();
    expect(container.querySelector(".ProseMirror")?.textContent).toContain(
      "Published content",
    );
  });

  it("marks the content surface with the overlay appearance and textbox role", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>Hi</p>" />
      </FluentProvider>,
    );
    const surface = container.querySelector(
      "[data-text-control-appearance]",
    ) as HTMLElement;
    expect(surface.dataset.textControlAppearance).toBe("overlay");
    expect(surface.getAttribute("role")).toBe("textbox");
    expect(surface.getAttribute("aria-multiline")).toBe("true");
  });

  it("forwards responsive image props to the BackgroundImage layer", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src="https://example.test/photo.jpg"
          srcSet="https://example.test/photo-2x.jpg 2x"
          sizes="(max-width: 600px) 100vw, 50vw"
          alt="A photo"
          imageOpacity={0.4}
        />
      </FluentProvider>,
    );
    const img = container.querySelector(
      "[data-image-text-overlay-image-layer] img",
    ) as HTMLImageElement;
    expect(img).toBeTruthy();
    expect(img.getAttribute("src")).toBe("https://example.test/photo.jpg");
    expect(img.getAttribute("srcset")).toBe("https://example.test/photo-2x.jpg 2x");
    expect(img.getAttribute("alt")).toBe("A photo");
    // BackgroundImage paints opacity through its Emotion class.
    expect(appliedCssText(img)).toContain("opacity: 0.4");
  });

  it("reflects the selected content position on the frame", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          contentPosition="top-center"
        />
      </FluentProvider>,
    );
    const frame = container.querySelector(
      "[data-image-text-overlay-frame]",
    ) as HTMLElement;
    expect(frame.dataset.imageTextOverlayPosition).toBe("top-center");
    expect(frame.style.justifyContent).toBe("flex-start");
    expect(frame.style.alignItems).toBe("center");
  });

  it("paints a single dedicated scrim layer from scrimColor + scrimOpacity", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          scrimColor="#112233"
          scrimOpacity={0.5}
        />
      </FluentProvider>,
    );
    const scrims = container.querySelectorAll(
      "[data-image-text-overlay-scrim]",
    );
    expect(scrims).toHaveLength(1);
    const scrim = scrims[0] as HTMLElement;
    // The raw CSS color is passed through untouched; the browser composites
    // backgroundColor and opacity (alpha colors combine naturally).
    expect(scrim.style.backgroundColor).toBe("#112233");
    expect(scrim.style.opacity).toBe("0.5");
    expect(scrim.style.pointerEvents).toBe("none");
    expect(scrim.getAttribute("aria-hidden")).toBe("true");
  });

  it("keeps the scrim layer for any CSS color syntax with partial opacity", async () => {
    const colors = [
      "navy",
      "#fff",
      "rgb(10, 20, 30)",
      "rgba(10, 20, 30, 0.4)",
      "hsl(210, 40%, 50%)",
      "var(--brand-scrim)",
    ];
    for (const color of colors) {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            scrimColor={color}
            scrimOpacity={0.6}
          />
        </FluentProvider>,
      );
      const scrim = container.querySelector(
        "[data-image-text-overlay-scrim]",
      ) as HTMLElement;
      expect(scrim.style.backgroundColor).toBe(color);
      expect(scrim.style.opacity).toBe("0.6");
      await unmount();
    }
  });

  it("never suppresses the scrim when scrimColor matches contentBackground", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          scrimColor="#335577"
          scrimOpacity={0.5}
          contentBackground="#335577"
        />
      </FluentProvider>,
    );
    const scrim = container.querySelector(
      "[data-image-text-overlay-scrim]",
    ) as HTMLElement;
    expect(scrim).toBeTruthy();
    expect(scrim.style.backgroundColor).toBe("#335577");
    expect(scrim.style.opacity).toBe("0.5");
  });

  it("clamps the scrim opacity to [0, 1]", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          scrimOpacity={-0.5}
        />
      </FluentProvider>,
    );
    expect(
      (container.querySelector(
        "[data-image-text-overlay-scrim]",
      ) as HTMLElement).style.opacity,
    ).toBe("0");
  });

  it("preserves the data-text-control-root marker for the table toolbar positioning hook", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p><table><tbody><tr><td>x</td></tr></tbody></table></p>" />
      </FluentProvider>,
    );
    const root = container.querySelector("[data-text-control-root]") as HTMLElement;
    expect(root).toBeTruthy();
    // The editor DOM must be inside the marked root so closest() resolves.
    const editorDom = container.querySelector(".ProseMirror") as HTMLElement;
    expect(editorDom.closest("[data-text-control-root]")).toBe(root);
  });

  it("applies contentBackground, contentColor and contentPadding once", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          contentBackground="rgba(0, 0, 0, 0.35)"
          contentColor="#ffdd00"
          contentPadding="8px 12px"
        />
      </FluentProvider>,
    );
    const surface = container.querySelector(
      "[data-text-control-appearance='overlay']",
    ) as HTMLElement;
    const declaredInline =
      surface.style.backgroundColor +
      surface.style.color +
      surface.style.padding;
    const cssText = appliedCssText(surface);
    expect(cssText + declaredInline).toContain("rgba(0, 0, 0, 0.35)");
    expect(cssText + declaredInline).toContain("#ffdd00");
    expect(cssText + declaredInline).toContain("8px 12px");
  });

  it("defaults the content surface to an explicit transparent background", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>x</p>" />
      </FluentProvider>,
    );
    const surface = container.querySelector(
      "[data-text-control-appearance='overlay']",
    ) as HTMLElement;
    // The overlay class ships a transparent background and no border, and the
    // default contentBackground paints transparent exactly once.
    const cssText = appliedCssText(surface);
    expect(cssText).toContain("background-color: transparent");
    // No opaque default surface border in overlay mode (the default content
    // border is painted with the neutral stroke token).
    expect(cssText).not.toContain("border: 1px solid var(--colorNeutralStroke2)");
  });

  it("defaults to 65% width on wide frames and clamps with maxWidth", async () => {
    const restore = stubClientWidth(800);
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>x</p>" />
        </FluentProvider>,
      );
      const layer = container.querySelector(
        "[data-image-text-overlay-content-layer]",
      ) as HTMLElement;
      expect(layer.style.width).toBe("65%");
      expect(layer.style.maxWidth).toBe("100%");
    } finally {
      restore();
    }
  });

  it("spans 100% width on narrow frames", async () => {
    const restore = stubClientWidth(320);
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>x</p>" />
        </FluentProvider>,
      );
      const layer = container.querySelector(
        "[data-image-text-overlay-content-layer]",
      ) as HTMLElement;
      expect(layer.style.width).toBe("100%");
      expect(layer.style.maxWidth).toBe("100%");
    } finally {
      restore();
    }
  });

  it("honors an explicit contentWidth", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          contentWidth="24rem"
        />
      </FluentProvider>,
    );
    const layer = container.querySelector(
      "[data-image-text-overlay-content-layer]",
    ) as HTMLElement;
    expect(layer.style.width).toBe("24rem");
    expect(layer.style.maxWidth).toBe("100%");
  });

  it("synchronizes a controlled value into the editor", async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} value="<p>initial</p>" />
      </FluentProvider>,
    );
    expect(container.querySelector(".ProseMirror")?.textContent).toContain(
      "initial",
    );

    // Simulate an external controlled update and verify sync into the editor.
    await React.act(async () => {
      root!.render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay src={DEMO_IMAGE} value="<p>external</p>" />
        </FluentProvider>,
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(container.querySelector(".ProseMirror")?.textContent).toContain(
      "external",
    );
  });

  it("keeps the free-layout handles fully visible at rest while editing", async () => {
    // Regression: the handles used to fade in only on hover/focus, so
    // authors could not discover the move/resize grips. In editable free
    // mode they must sit at opacity 1 at rest.
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>free</p>"
          freeLayout={{ x: 0, y: 0, width: 0.5 }}
        />
      </FluentProvider>,
    );
    const handles = container.querySelectorAll<HTMLElement>(
      "[data-image-text-overlay-free-handle]",
    );
    expect(handles).toHaveLength(3);
    for (const handle of Array.from(handles)) {
      expect(appliedCssText(handle)).toContain("opacity: 1");
    }
  });

  it("keeps the preset-mode handles invisible until hover", async () => {
    // Preset mode has no free-layout handles at all, so nothing renders;
    // the restrained fade only applies within the free-layout styles hook.
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>preset</p>" />
      </FluentProvider>,
    );
    expect(
      container.querySelectorAll("[data-image-text-overlay-free-handle]"),
    ).toHaveLength(0);
  });

  it("renders under dark and light Fluent themes", async () => {
    for (const theme of [webLightTheme, webDarkTheme]) {
      await render(
        <FluentProvider theme={theme}>
          <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>theme</p>" />
        </FluentProvider>,
      );
      expect(
        container.querySelector("[data-image-text-overlay-frame]"),
      ).toBeTruthy();
      await unmount();
    }
  });
});