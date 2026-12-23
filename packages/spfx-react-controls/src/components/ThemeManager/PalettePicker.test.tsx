// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PalettePicker } from "./PalettePicker";
import { THEME_MANAGER_PRESETS } from "./themeRamp";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return host;
}

function getInput(host: HTMLElement): HTMLInputElement {
  const input = host.querySelector<HTMLInputElement>("input");
  if (!input) throw new Error("PalettePicker input was not rendered");
  return input;
}

async function openPicker(host: HTMLElement): Promise<void> {
  const input = getInput(host);
  await React.act(async () => {
    input.focus();
    input.click();
  });
}

function optionElements(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'));
}

function findOption(text: string): HTMLElement | undefined {
  return optionElements().find((element) => element.textContent?.includes(text));
}

async function click(element: HTMLElement | undefined): Promise<void> {
  if (!element) throw new Error("element not found");
  await React.act(async () => element.click());
}

async function typeSearch(input: HTMLInputElement, value: string): Promise<void> {
  await React.act(async () => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await React.act(async () => {
    vi.advanceTimersByTime(400);
  });
}

describe("PalettePicker", () => {
  it("renders every preset as a palette card with swatches", async () => {
    const host = await mount(<PalettePicker />);
    await openPicker(host);
    expect(optionElements()).toHaveLength(THEME_MANAGER_PRESETS.length);
    for (const preset of THEME_MANAGER_PRESETS.slice(0, 5)) {
      const option = findOption(preset.name);
      expect(option, `missing palette card for ${preset.id}`).toBeDefined();
      // The card renders swatch chips with inline background colors.
      expect(option?.querySelector('span[style*="background"]')).not.toBeNull();
    }
  });

  /** Controlled harness: mirrors how hosts wire value + onChange. */
  it("emits onChange with the preset id and shows the selected palette tag", async () => {
    const onChange = vi.fn();
    const Harness: React.FC = () => {
      const [value, setValue] = React.useState<string | undefined>(undefined);
      return (
        <PalettePicker
          value={value}
          onChange={(id) => {
            setValue(id);
            onChange(id);
          }}
        />
      );
    };
    const host = await mount(<Harness />);
    await openPicker(host);
    await click(findOption("Black & Gold"));
    expect(onChange).toHaveBeenLastCalledWith("obsidian-gold");
    const tag = host.querySelector<HTMLElement>(".fui-Tag");
    expect(tag?.textContent).toContain("Black & Gold");
  });

  it("shows the tag for a controlled value without opening the dropdown", async () => {
    const host = await mount(<PalettePicker value="forest" onChange={() => undefined} />);
    const tag = host.querySelector<HTMLElement>(".fui-Tag");
    expect(tag?.textContent).toContain("Forest");
  });

  it("replaces the selection when another palette is picked (single select)", async () => {
    const onChange = vi.fn();
    const host = await mount(
      <PalettePicker value="ocean" onChange={onChange} />,
    );
    // ocean is already selected; opening shows the remaining presets.
    await openPicker(host);
    await click(findOption("Forest"));
    expect(onChange).toHaveBeenLastCalledWith("forest");
  });

  it("filters palettes by name and id while typing", async () => {
    vi.useFakeTimers();
    const host = await mount(<PalettePicker />);
    await openPicker(host);
    await typeSearch(getInput(host), "gold");
    const names = optionElements().map((option) => option.textContent ?? "");
    expect(names.some((text) => text.includes("Black & Gold"))).toBe(true);
    expect(names.some((text) => text.includes("Forest"))).toBe(false);
  });

  it("disables the picker when disabled", async () => {
    const host = await mount(<PalettePicker disabled />);
    expect(getInput(host).closest("input")?.disabled).toBe(true);
  });

  it("honors a custom preset subset", async () => {
    const subset = THEME_MANAGER_PRESETS.filter((preset) =>
      ["ocean", "forest"].includes(preset.id),
    );
    const host = await mount(<PalettePicker presets={subset} />);
    await openPicker(host);
    expect(optionElements()).toHaveLength(2);
  });
});