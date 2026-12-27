// @vitest-environment happy-dom
import { describe, expect, it, afterEach } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { ThemePicker } from "./ThemePicker";
import type { IThemeSelection } from "../ThemeFoundation/IThemeSelection";
import {
  generateBrandRamp,
  THEME_MANAGER_PRESETS,
} from "../ThemeFoundation/themeRamp";
import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root | null = null;

const customTheme: IThemeDefinition = {
  id: "my-brand",
  name: "My Brand",
  brandRamp: generateBrandRamp("#B42318"),
  surfaces: { lightCanvas: "#FDF3F2", darkCanvas: "#2E120E" },
};

const flush = async (): Promise<void> => {
  for (let i = 0; i < 3; i += 1) {
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
};

const renderPicker = async (
  props: Partial<React.ComponentProps<typeof ThemePicker>> = {},
): Promise<void> => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await React.act(async () => {
    root?.render(
      React.createElement(
        FluentProvider,
        { theme: webLightTheme },
        React.createElement(ThemePicker, props),
      ),
    );
  });
  await flush();
};

/** Opens the picker dropdown the same way the ItemPicker tests do. */
const openDropdown = async (): Promise<void> => {
  const input = container.querySelector<HTMLInputElement>("input");
  expect(input).not.toBeNull();
  await React.act(async () => {
    input?.focus();
    input?.click();
  });
  await flush();
};

const optionByText = (text: string): HTMLElement | undefined =>
  [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
    (option) => option.textContent?.includes(text),
  );

/** Fluent renders the tag dismiss control as an icon span inside the tag button. */
const findTagDismiss = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[class*="Tag__dismissIcon"]');

/** Drives the debounced search input (ItemPicker debounce: 300ms). */
const typeSearch = async (term: string): Promise<void> => {
  const input = container.querySelector<HTMLInputElement>("input");
  expect(input).not.toBeNull();
  await React.act(async () => {
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, term);
    input?.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  });
  await flush();
};

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = null;
  container.remove();
  document.body.replaceChildren();
});

describe("ThemePicker (independent control)", () => {
  it("renders independently of ThemeManager without any SharePoint context", async () => {
    await renderPicker({ value: { source: "preset", themeId: "ocean", appearance: "light" } });
    // The control mounts, shows the selected theme tag and no ThemeManager
    // chrome exists in the tree.
    expect(document.querySelector("[data-theme-manager]")).toBeNull();
    expect(container.textContent).toContain("Ocean");
  });

  it("displays the Follow host and Fluent default source options", async () => {
    await renderPicker();
    await openDropdown();
    expect(optionByText("Follow SharePoint")).toBeDefined();
    expect(optionByText("Fluent default")).toBeDefined();
  });

  it("displays predefined themes from the 50-theme catalog", async () => {
    await renderPicker();
    await openDropdown();
    for (const preset of THEME_MANAGER_PRESETS.slice(0, 6)) {
      expect(optionByText(preset.name), `missing option for ${preset.id}`).toBeDefined();
    }
    expect(THEME_MANAGER_PRESETS).toHaveLength(50);
  });

  it("displays custom themes in their custom group with swatch media", async () => {
    await renderPicker({ customThemes: [customTheme] });
    await openDropdown();
    const option = optionByText("My Brand");
    expect(option).toBeDefined();
    // Swatch chips mark the option visually...
    expect(option?.querySelector('[style*="background"]')).not.toBeNull();
    // ...and the custom group header identifies them as custom.
    expect(document.body.textContent).toContain("Custom themes");
  });

  it("emits the typed selection exactly once when picking a theme", async () => {
    const emitted: (IThemeSelection | undefined)[] = [];
    await renderPicker({
      value: { source: "preset", themeId: "ocean", appearance: "light" },
      onChange: (selection) => emitted.push(selection),
    });
    await openDropdown();
    const forest = optionByText("Forest");
    expect(forest).toBeDefined();
    await React.act(async () => {
      forest?.click();
    });
    await flush();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toEqual({ source: "preset", themeId: "forest", appearance: "light" });
  });

  it("replaces the selection when picking another theme, keeping appearance", async () => {
    const emitted: (IThemeSelection | undefined)[] = [];
    await renderPicker({
      value: { source: "preset", themeId: "ocean", appearance: "dark" },
      onChange: (selection) => emitted.push(selection),
    });
    await openDropdown();
    const nordic = optionByText("Nordic");
    await React.act(async () => {
      nordic?.click();
    });
    await flush();
    expect(emitted.at(-1)).toEqual({ source: "preset", themeId: "nordic", appearance: "dark" });
  });

  it("never clears the selection by default (public contract)", async () => {
    const emitted: (IThemeSelection | undefined)[] = [];
    await renderPicker({
      value: { source: "preset", themeId: "ocean", appearance: "light" },
      onChange: (selection) => emitted.push(selection),
    });
    const removeButton = findTagDismiss();
    expect(removeButton).not.toBeNull();
    await React.act(async () => {
      removeButton?.click();
    });
    await flush();
    // The default contract keeps the selection: no clear is ever emitted.
    expect(emitted).toHaveLength(0);
    expect(container.textContent).toContain("Ocean");
  });

  it("clears to undefined when allowClear is enabled", async () => {
    const emitted: (IThemeSelection | undefined)[] = [];
    await renderPicker({
      value: { source: "preset", themeId: "ocean", appearance: "light" },
      allowClear: true,
      onChange: (selection) => emitted.push(selection),
    });
    const removeButton = findTagDismiss();
    expect(removeButton).not.toBeNull();
    await React.act(async () => {
      removeButton?.click();
    });
    await flush();
    expect(emitted).toEqual([undefined]);
  });

  it("searches by theme name and by identifier", async () => {
    await renderPicker({ customThemes: [customTheme] });
    await openDropdown();
    await typeSearch("forest");
    expect(optionByText("Forest")).toBeDefined();
    expect(optionByText("Ocean")).toBeUndefined();
    await typeSearch("my-brand");
    expect(optionByText("My Brand")).toBeDefined();
    await typeSearch("no-such-theme");
    // The dropdown list renders in a portal, so query the whole document.
    expect(document.body.textContent).toContain("No themes found");
  });

  it("prevents changes when disabled", async () => {
    const emitted: (IThemeSelection | undefined)[] = [];
    await renderPicker({
      value: { source: "preset", themeId: "ocean", appearance: "light" },
      disabled: true,
      onChange: (selection) => emitted.push(selection),
    });
    const input = container.querySelector<HTMLInputElement>("input");
    expect(input?.disabled).toBe(true);
    await React.act(async () => {
      input?.click();
    });
    await flush();
    expect(optionByText("Forest")).toBeUndefined();
    expect(emitted).toHaveLength(0);
  });

  it("exposes accessible labels", async () => {
    await renderPicker({ ariaLabel: "Pick a theme" });
    const search = container.querySelector("input");
    expect(search?.getAttribute("aria-label")).toBe("Pick a theme");
  });

  it("honors includeHostSource and includeDefaultSource flags", async () => {
    await renderPicker({ includeHostSource: false, includeDefaultSource: false });
    await openDropdown();
    expect(optionByText("Follow SharePoint")).toBeUndefined();
    expect(optionByText("Fluent default")).toBeUndefined();
  });

  it("lists consumer-provided themes in their own group", async () => {
    const provided: IThemeDefinition[] = [
      { id: "corp-blue", name: "Corporate Blue", brandRamp: generateBrandRamp("#1D4ED8") },
    ];
    await renderPicker({ providedThemes: provided });
    await openDropdown();
    expect(optionByText("Corporate Blue")).toBeDefined();
    // The consumer catalog replaces the predefined catalog for display.
    expect(optionByText("Ocean")).toBeUndefined();
  });

  it("keeps an active custom theme identifiable when disabled", async () => {
    await renderPicker({
      value: { source: "custom", themeId: "my-brand", appearance: "light" },
      customThemes: [customTheme],
      disabled: true,
    });
    expect(container.textContent).toContain("My Brand");
  });
});