// @vitest-environment happy-dom
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { CustomThemeSection } from "./CustomThemeSection";
import type { IThemeConfiguration } from "./IThemeConfiguration";
import type { IThemeDefinition } from "./IThemeDefinition";

let container: HTMLDivElement;
let root: Root | null = null;

const baseConfiguration: IThemeConfiguration = {
  schemaVersion: 1,
  applicationId: "test-app",
  selection: { source: "preset", themeId: "ocean", appearance: "light" },
  customThemes: [],
  allowPersonalAppearance: false,
};

const mine: IThemeDefinition = {
  id: "mine",
  name: "Mine",
  brandRamp: {
    10: "#000000", 20: "#0a0a0a", 30: "#141414", 40: "#1e1e1e",
    50: "#282828", 60: "#323232", 70: "#3c3c3c", 80: "#464646",
    90: "#8a8a8a", 100: "#a0a0a0", 110: "#b5b5b5", 120: "#c9c9c9",
    130: "#d7d7d7", 140: "#e0e0e0", 150: "#ebebeb", 160: "#f5f5f5",
  } as never,
};

const withMine: IThemeConfiguration = { ...baseConfiguration, customThemes: [mine] };

const flush = async (): Promise<void> => {
  for (let i = 0; i < 3; i += 1) {
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
};

let lastDraft: IThemeConfiguration | undefined;

const renderSection = async (
  value: IThemeConfiguration = baseConfiguration,
): Promise<void> => {
  root = createRoot(container);
  await React.act(async () => {
    root?.render(
      React.createElement(CustomThemeSection, {
        value,
        onChange: (draft) => {
          lastDraft = draft;
        },
      }),
    );
  });
  await flush();
};

const buttonByText = (text: string): HTMLElement | null =>
  [...document.body.querySelectorAll<HTMLElement>("button, a")].find(
    (element) => element.textContent?.trim() === text,
  ) ?? null;

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  lastDraft = undefined;
});

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = null;
  container.remove();
});

describe("CustomThemeSection", () => {
  it("opens the Fluent Theme Designer when New theme is clicked", async () => {
    await renderSection();
    const newTheme = buttonByText("New theme");
    expect(newTheme).not.toBeNull();
    expect(newTheme?.tagName).toBe("A");
    expect(newTheme?.getAttribute("href")).toBe(
      "https://storybooks.fluentui.dev/react/?path=/docs/theme-theme-designer--docs",
    );
    expect(newTheme?.getAttribute("target")).toBe("_blank");
    expect(newTheme?.getAttribute("rel")).toContain("noopener");
  });

  it("selects a custom theme and emits a custom selection", async () => {
    await renderSection(withMine);
    const rowButton = [...container.querySelectorAll<HTMLButtonElement>("button")].find(
      (button) => button.textContent?.includes("Mine"),
    );
    expect(rowButton).toBeDefined();
    await React.act(async () => rowButton?.click());
    await flush();
    expect(lastDraft?.selection).toEqual({ source: "custom", themeId: "mine", appearance: "light" });
  });

  it("duplicates a custom theme with a fresh unique id", async () => {
    await renderSection(withMine);
    await React.act(async () =>
      container.querySelector<HTMLButtonElement>('button[aria-label="Duplicate Mine"]')?.click(),
    );
    await flush();
    expect(lastDraft?.customThemes).toHaveLength(2);
    const copy = lastDraft?.customThemes.find((item) => item.id !== "mine");
    expect(copy?.id).toBe("mine-copy");
    expect(copy?.name).toBe("Mine copy");
  });

  it("deletes a custom theme with confirmation and falls back to the default", async () => {
    await renderSection({
      ...withMine,
      selection: { source: "custom", themeId: "mine", appearance: "dark" },
    });
    await React.act(async () =>
      container.querySelector<HTMLButtonElement>('button[aria-label="Delete Mine"]')?.click(),
    );
    await flush();
    const confirm = buttonByText("Delete");
    expect(confirm).not.toBeNull();
    await React.act(async () => confirm?.click());
    await flush();
    expect(lastDraft?.customThemes).toHaveLength(0);
    expect(lastDraft?.selection).toEqual({ source: "default", appearance: "light" });
  });
});