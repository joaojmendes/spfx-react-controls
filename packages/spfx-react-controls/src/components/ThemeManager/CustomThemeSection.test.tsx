// @vitest-environment happy-dom
import { describe, expect, it, beforeEach, afterEach } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { CustomThemeSection } from "./CustomThemeSection";
import type { IThemeConfiguration } from "../ThemeFoundation/IThemeConfiguration";
import type { IThemeDefinition } from "../ThemeFoundation/IThemeDefinition";
import { generateBrandRamp } from "../ThemeFoundation/themeRamp";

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

const mine: IThemeDefinition = {
  id: "mine",
  name: "Mine",
  brandRamp: generateBrandRamp("#B42318"),
  surfaces: { lightCanvas: "#FDF3F2", darkCanvas: "#2E120E" },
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
      React.createElement(
        FluentProvider,
        { theme: webLightTheme },
        React.createElement(CustomThemeSection, {
          value,
          onChange: (draft) => {
            lastDraft = draft;
          },
        }),
      ),
    );
  });
  await flush();
};

const buttonByText = (text: string): HTMLElement | null =>
  [...document.body.querySelectorAll<HTMLElement>("button")].find(
    (element) => element.textContent?.trim() === text,
  ) ?? null;

const importFile = async (json: string): Promise<void> => {
  const input = document.body.querySelector<HTMLInputElement>('input[type="file"]');
  expect(input).not.toBeNull();
  const file = new File([json], "themes.json", { type: "application/json" });
  await React.act(async () => {
    Object.defineProperty(input, "files", { value: [file], configurable: true });
    input?.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await flush();
};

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

describe("CustomThemeSection", () => {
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

  it("duplicates a custom theme preserving the exact ramp and surfaces", async () => {
    await renderSection(withMine);
    await React.act(async () =>
      container.querySelector<HTMLButtonElement>('button[aria-label="Duplicate Mine"]')?.click(),
    );
    await flush();
    expect(lastDraft?.customThemes).toHaveLength(2);
    const copy = lastDraft?.customThemes.find((item) => item.id !== "mine");
    expect(copy?.id).toBe("mine-copy");
    expect(copy?.name).toBe("Mine copy");
    // Exact preservation (defect 5.2): the very same ramp object survives,
    // instead of being regenerated from a primary color.
    expect(copy?.brandRamp).toBe(mine.brandRamp);
    expect(copy?.surfaces).toBe(mine.surfaces);
  });

  it("opens the local authoring dialog instead of an external link", async () => {
    await renderSection();
    const newTheme = buttonByText("New theme");
    expect(newTheme).not.toBeNull();
    expect(newTheme?.tagName).toBe("BUTTON");
    await React.act(async () => newTheme?.click());
    await flush();
    expect(document.body.textContent).toContain("Create custom theme");
    expect(document.body.textContent).toContain("Brand color");
  });

  it("deletes an inactive custom theme with confirmation", async () => {
    await renderSection(withMine);
    await React.act(async () =>
      container.querySelector<HTMLButtonElement>('button[aria-label="Delete Mine"]')?.click(),
    );
    await flush();
    expect(document.body.textContent).toContain('Delete "Mine"?');
    const confirm = buttonByText("Delete");
    expect(confirm).not.toBeNull();
    await React.act(async () => confirm?.click());
    await flush();
    expect(lastDraft?.customThemes).toHaveLength(0);
    // Inactive deletion never touches the selection.
    expect(lastDraft?.selection).toEqual({ source: "preset", themeId: "ocean", appearance: "light" });
  });

  it("protects the ACTIVE theme deletion with the default-replacement draft", async () => {
    await renderSection({
      ...withMine,
      selection: { source: "custom", themeId: "mine", appearance: "dark" },
    });
    await React.act(async () =>
      container.querySelector<HTMLButtonElement>('button[aria-label="Delete Mine"]')?.click(),
    );
    await flush();
    // The active-theme body explains the Fluent-default replacement.
    expect(document.body.textContent).toContain("currently selected");
    const confirm = buttonByText("Delete");
    expect(confirm).not.toBeNull();
    await React.act(async () => confirm?.click());
    await flush();
    expect(lastDraft?.customThemes).toHaveLength(0);
    expect(lastDraft?.selection).toEqual({ source: "default", appearance: "light" });
    // Same draft: application id and other settings are preserved.
    expect(lastDraft?.applicationId).toBe("test-app");
  });

  it("merges a single-theme import without overwriting the application id", async () => {
    await renderSection(withMine);
    const imported: IThemeConfiguration = {
      schemaVersion: 1,
      applicationId: "other-app",
      selection: { source: "preset", themeId: "forest", appearance: "dark" },
      customThemes: [
        { id: "imported-theme", name: "Imported", brandRamp: generateBrandRamp("#107C10") },
      ],
      allowPersonalAppearance: true,
    };
    await importFile(JSON.stringify(imported));
    // application id, selection and existing themes untouched (defect 5.3).
    expect(lastDraft?.applicationId).toBe("test-app");
    expect(lastDraft?.selection).toEqual({ source: "preset", themeId: "ocean", appearance: "light" });
    expect(lastDraft?.customThemes?.map((item) => item.id)).toEqual([
      "mine",
      "imported-theme",
    ]);
    expect(document.body.textContent).toContain("Added 1 custom theme(s).");
  });

  it("imports colliding themes as copies instead of overwriting", async () => {
    await renderSection(withMine);
    const imported: IThemeConfiguration = {
      schemaVersion: 1,
      applicationId: "other-app",
      selection: { source: "default", appearance: "light" },
      customThemes: [
        { ...mine }, // collides with the existing "mine"
        { id: "fresh", name: "Fresh", brandRamp: generateBrandRamp("#0078D4") },
      ],
      allowPersonalAppearance: false,
    };
    await importFile(JSON.stringify(imported));
    // Two themes trigger the import decision dialog; choose merge.
    await React.act(async () => buttonByText("Add custom themes")?.click());
    await flush();
    const ids = lastDraft?.customThemes?.map((item) => item.id) ?? [];
    expect(ids).toContain("mine"); // original preserved
    expect(ids.some((id) => id.startsWith("mine-imported"))).toBe(true);
    expect(ids).toContain("fresh");
    expect(document.body.textContent).toContain("Imported 1 colliding theme(s) as copies.");
  });

  it("asks for an explicit decision before restoring a full configuration", async () => {
    await renderSection(withMine);
    const imported: IThemeConfiguration = {
      schemaVersion: 1,
      applicationId: "restored-app",
      selection: { source: "preset", themeId: "ocean", appearance: "light" },
      customThemes: [
        { id: "a-theme", name: "A", brandRamp: generateBrandRamp("#B42318") },
        { id: "b-theme", name: "B", brandRamp: generateBrandRamp("#107C10") },
      ],
      allowPersonalAppearance: false,
    };
    await importFile(JSON.stringify(imported));
    // No draft emitted yet; the decision dialog is open.
    expect(lastDraft).toBeUndefined();
    expect(document.body.textContent).toContain("Import theme file");

    await React.act(async () => buttonByText("Replace full configuration")?.click());
    await flush();
    expect(lastDraft?.applicationId).toBe("restored-app");
    expect(lastDraft?.customThemes).toHaveLength(2);
  });

  it("merges themes when the import decision dialog chooses merge", async () => {
    await renderSection(withMine);
    const imported: IThemeConfiguration = {
      schemaVersion: 1,
      applicationId: "restored-app",
      selection: { source: "default", appearance: "light" },
      customThemes: [
        { id: "a-theme", name: "A", brandRamp: generateBrandRamp("#B42318") },
        { id: "b-theme", name: "B", brandRamp: generateBrandRamp("#107C10") },
      ],
      allowPersonalAppearance: false,
    };
    await importFile(JSON.stringify(imported));
    await React.act(async () => buttonByText("Add custom themes")?.click());
    await flush();
    expect(lastDraft?.applicationId).toBe("test-app");
    expect(lastDraft?.customThemes?.map((item) => item.id)).toEqual([
      "mine",
      "a-theme",
      "b-theme",
    ]);
  });

  it("rejects invalid JSON without emitting a draft", async () => {
    await renderSection(withMine);
    await importFile("{not json");
    expect(lastDraft).toBeUndefined();
    expect(document.body.textContent).toContain("not valid JSON");
  });
});