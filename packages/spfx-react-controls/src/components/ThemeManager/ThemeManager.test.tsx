// @vitest-environment happy-dom
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { ThemeManager } from "./ThemeManager";
import type { IThemeConfiguration } from "../ThemeFoundation/IThemeConfiguration";
import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";
import { generateBrandRamp, THEME_MANAGER_PRESETS } from "../ThemeFoundation/themeRamp";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root | null = null;

const baseConfiguration: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: "test-app",
  selection: { source: "preset", themeId: "ocean", appearance: "light" },
  customThemes: [],
  allowPersonalAppearance: false,
};

const customTheme: IThemeDefinition = {
  id: "my-brand",
  name: "My Brand",
  brandRamp: generateBrandRamp("#B42318"),
};

const flush = async (): Promise<void> => {
  for (let i = 0; i < 3; i += 1) {
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
};

let lastDraft: IThemeConfiguration | undefined;

const renderManager = async (
  overrides: Partial<React.ComponentProps<typeof ThemeManager>> = {},
): Promise<void> => {
  root = createRoot(container);
  await React.act(async () => {
    root?.render(
      React.createElement(
        FluentProvider,
        { theme: webLightTheme },
        React.createElement(ThemeManager, {
          value: baseConfiguration,
          canEdit: true,
          hostTheme: webLightTheme,
          onChange: (draft) => {
            lastDraft = draft;
          },
          ...overrides,
        }),
      ),
    );
  });
  await flush();
};

// Fluent Radio renders the input outside the <label>, so target it by value.
const radioByValue = (value: string): HTMLInputElement | null =>
  container.querySelector<HTMLInputElement>(`input[type="radio"][value="${value}"]`);

// The picker's text input is the first non-radio/checkbox/file input.
const pickerInput = (): HTMLInputElement | null =>
  container.querySelector<HTMLInputElement>(
    'input:not([type="radio"]):not([type="checkbox"]):not([type="file"])',
  );

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  lastDraft = undefined;
});

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = null;
  container.remove();
  document.body.replaceChildren();
});

describe("ThemeManager (composed orchestration)", () => {
  it("composes the independent ThemePicker for selection", async () => {
    await renderManager();
    // The picker input and the selected tag are rendered by ThemePicker.
    expect(container.querySelector("input")).not.toBeNull();
    expect(container.textContent).toContain("Ocean");
    // And no legacy gallery chrome remains.
    expect(container.querySelector("[data-palette-picker]")).toBeNull();
  });

  it("emits a draft when the theme selection changes via the picker", async () => {
    await renderManager();
    const input = pickerInput();
    await React.act(async () => {
      input?.focus();
      input?.click();
    });
    await flush();
    const forest = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
      (option) => option.textContent?.includes("Forest"),
    );
    expect(forest).toBeDefined();
    await React.act(async () => forest?.click());
    await flush();
    expect(lastDraft?.selection).toEqual({ source: "preset", themeId: "forest", appearance: "light" });
    expect(lastDraft?.applicationId).toBe("test-app");
  });

  it("keeps appearance and canvas as independent draft fields", async () => {
    // The component is fully controlled: feed each draft back as the new
    // value so the second interaction builds on the first one.
    let current: IThemeConfiguration = baseConfiguration;
    const update = (draft: IThemeConfiguration): void => {
      lastDraft = draft;
      current = draft;
    };
    await renderManager({ onChange: update });
    const dark = radioByValue("dark");
    expect(dark).not.toBeNull();
    await React.act(async () => {
      dark?.click();
    });
    await flush();
    expect(current.selection).toEqual({ source: "preset", themeId: "ocean", appearance: "dark" });

    await renderManager({ value: current, onChange: update });
    const brand = radioByValue("brand");
    expect(brand).not.toBeNull();
    await React.act(async () => {
      brand?.click();
    });
    await flush();
    expect(current.canvasVariant).toBe("brand");
    // Appearance survived the canvas change (independent fields).
    expect(current.selection.source === "preset" && current.selection.appearance).toBe("dark");
  });

  it("previewAppearance never commits: it shows the banner and keeps the draft untouched", async () => {
    await renderManager({ previewAppearance: "dark" });
    expect(document.body.textContent).toContain("Previewing a non-committed appearance");
    expect(lastDraft).toBeUndefined();
  });

  it("read-only mode disables the picker but keeps a custom theme identifiable", async () => {
    await renderManager({
      canEdit: false,
      value: {
        ...baseConfiguration,
        selection: { source: "custom", themeId: "my-brand", appearance: "light" },
        customThemes: [customTheme],
      },
    });
    expect(document.body.textContent).toContain("Read-only");
    // The custom theme name stays visible (defect 5.6).
    expect(document.body.textContent).toContain("My Brand");
    const input = pickerInput();
    expect(input?.disabled).toBe(true);
  });

  it("read-only mode hides all mutation UI", async () => {
    await renderManager({ canEdit: false });
    expect(buttonByTextOrNull("New theme")).toBeNull();
    expect(buttonByTextOrNull("Import")).toBeNull();
    expect(buttonByTextOrNull("Export")).toBeNull();
  });

  it("resolves consumer-provided themes through providedThemes", async () => {
    const provided: IThemeDefinition[] = [
      { id: "corp-blue", name: "Corporate Blue", brandRamp: generateBrandRamp("#1D4ED8") },
    ];
    await renderManager({
      providedThemes: provided,
      value: {
        ...baseConfiguration,
        selection: { source: "preset", themeId: "corp-blue", appearance: "light" },
      },
    });
    // Resolves without a warning even though the curated catalog lacks it.
    expect(document.body.textContent).toContain("Corporate Blue");
    expect(document.body.textContent).not.toContain("could not be resolved");
  });

  it("keeps the curated 50-theme catalog by default", () => {
    expect(THEME_MANAGER_PRESETS).toHaveLength(50);
  });
});

function buttonByTextOrNull(text: string): HTMLElement | null {
  return (
    [...document.body.querySelectorAll<HTMLElement>("button")].find(
      (element) => element.textContent?.trim() === text,
    ) ?? null
  );
}