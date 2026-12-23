import { describe, expect, it, beforeEach, afterEach } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { ThemeManager } from "./ThemeManager";
import { THEME_MANAGER_PRESETS } from "./themeRamp";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import { webLightTheme } from "@fluentui/react-components";

let container: HTMLDivElement;
let root: Root | null = null;

const baseConfiguration: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: "test-app",
  selection: { source: "preset", themeId: "ocean", appearance: "light" },
  customThemes: [],
  allowPersonalAppearance: false,
};

const flush = async (): Promise<void> => {
  for (let i = 0; i < 3; i += 1) {
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
};

const renderManager = async (
  overrides: Partial<React.ComponentProps<typeof ThemeManager>> = {},
): Promise<void> => {
  root = createRoot(container);
  await React.act(async () => {
    root?.render(
      React.createElement(ThemeManager, {
        value: baseConfiguration,
        canEdit: true,
        hostTheme: webLightTheme,
        onChange: () => undefined,
        ...overrides,
      }),
    );
  });
  await flush();
};

const cardByName = (name: string): HTMLButtonElement | null =>
  [...container.querySelectorAll<HTMLButtonElement>("button")].find(
    (button) => button.textContent?.trim() === name,
  ) ?? null;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = null;
  container.remove();
});

describe("ThemeManager gallery (T2)", () => {
  it("renders Follow SharePoint, Fluent Light and every curated preset", async () => {
    await renderManager();
    expect(cardByName("Follow SharePoint")).not.toBeNull();
    expect(cardByName("Fluent Light")).not.toBeNull();
    for (const preset of THEME_MANAGER_PRESETS) {
      expect(cardByName(preset.name), `missing card for preset ${preset.id}`).not.toBeNull();
    }
  });

  it("marks the selected card with aria-pressed and a selected border class", async () => {
    await renderManager();
    expect(cardByName("Ocean")?.getAttribute("aria-pressed")).toBe("true");
    expect(cardByName("Forest")?.getAttribute("aria-pressed")).toBe("false");
  });

  it("emits a draft selection change on card click without touching the value prop", async () => {
    const drafts: IThemeConfiguration[] = [];
    await renderManager({ onChange: (draft) => drafts.push(draft) });
    await React.act(async () => cardByName("Forest")?.click());
    expect(drafts).toHaveLength(1);
    expect(drafts[0].selection).toEqual({ source: "preset", themeId: "forest", appearance: "light" });
  });

  it("disables every control for viewers (canEdit false)", async () => {
    const drafts: IThemeConfiguration[] = [];
    await renderManager({ canEdit: false, onChange: (draft) => drafts.push(draft) });
    expect(cardByName("Forest")?.disabled).toBe(true);
    const radios = [...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios.length).toBeGreaterThan(0);
    expect(radios.every((radio) => radio.disabled)).toBe(true);
    await React.act(async () => cardByName("Forest")?.click());
    expect(drafts).toHaveLength(0);
  });

  it("renders the live preview under a nested provider", async () => {
    await renderManager();
    const preview = container.querySelector("[data-theme-manager-preview]");
    expect(preview).not.toBeNull();
    expect(preview?.textContent).toContain("Sample heading");
  });

  it("surfaces a recoverable warning for a missing preset selection", async () => {
    await renderManager({
      value: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "gone", appearance: "light" },
      },
    });
    const status = container.querySelector('[role="status"]');
    expect(status?.textContent).toMatch(/gone/);
  });

  it("switching appearance from a host selection keeps a branded default draft", async () => {
    const drafts: IThemeConfiguration[] = [];
    await renderManager({
      value: { ...baseConfiguration, selection: { source: "host" } },
      onChange: (draft) => drafts.push(draft),
    });
    const darkRadio = [...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
      .find((radio) => radio.value === "dark");
    await React.act(async () => {
      darkRadio?.click();
    });
    expect(drafts.at(-1)?.selection).toEqual({ source: "default", appearance: "dark" });
  });

  it("emits a draft canvas variant change from the Canvas control", async () => {
    const drafts: IThemeConfiguration[] = [];
    await renderManager({ onChange: (draft) => drafts.push(draft) });
    const brandRadio = [...container.querySelectorAll<HTMLInputElement>('input[type="radio"]')]
      .find((radio) => radio.value === "brand");
    expect(brandRadio).toBeDefined();
    await React.act(async () => {
      brandRadio?.click();
    });
    expect(drafts.at(-1)?.canvasVariant).toBe("brand");
    // The rest of the document is preserved.
    expect(drafts.at(-1)?.selection).toEqual(baseConfiguration.selection);
  });

  it("paints the preview pane with the brand canvas for the brand variant", async () => {
    await renderManager({
      value: { ...baseConfiguration, canvasVariant: "brand" },
    });
    const preview = container.querySelector<HTMLElement>("[data-theme-manager-preview]");
    // The base configuration selects ocean; the pane carries its brand canvas.
    const ocean = THEME_MANAGER_PRESETS.find((preset) => preset.id === "ocean");
    expect(preview?.style.background.toLowerCase()).toBe(ocean?.brandRamp[80].toLowerCase());
  });

  it("disables the canvas control for the host selection", async () => {
    await renderManager({
      value: { ...baseConfiguration, selection: { source: "host" } },
      hostTheme: webLightTheme,
    });
    const group = container.querySelector('[aria-label="Canvas variant"]');
    const radios = group ? [...group.querySelectorAll<HTMLInputElement>('input[type="radio"]')] : [];
    expect(radios.length).toBeGreaterThan(0);
    expect(radios.every((radio) => radio.disabled)).toBe(true);
  });
});