// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ItemPicker } from "./ItemPicker";
import type { IItemPickerOption } from "./IItemPickerOption";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const tree: IItemPickerOption[] = [
  {
    value: "a",
    text: "Alpha",
    children: [
      {
        value: "a1",
        text: "Alpha One",
        children: [
          { value: "a1x", text: "Alpha One X" },
          { value: "a1y", text: "Alpha One Y" },
        ],
      },
      { value: "a2", text: "Alpha Two" },
    ],
  },
  { value: "b", text: "Beta" },
];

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
  if (!input) throw new Error("TagPicker input was not rendered");
  return input;
}

async function openPicker(host: HTMLElement): Promise<void> {
  const input = getInput(host);
  await React.act(async () => {
    input.focus();
    input.click();
  });
}

function optionLabels(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).map(
    (element) => element.textContent?.trim() ?? "",
  );
}

function findOption(text: string): HTMLElement | undefined {
  return Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find((element) =>
    element.textContent?.includes(text),
  );
}

function findToggle(label: string): HTMLButtonElement | undefined {
  return Array.from(document.querySelectorAll<HTMLButtonElement>("button")).find(
    (element) => element.getAttribute("aria-label") === label,
  );
}

async function click(element: HTMLElement | undefined): Promise<void> {
  if (!element) throw new Error("element not found");
  await React.act(async () => element.click());
}

describe("ItemPicker tree mode", () => {
  it("keeps selected tags on the Fluent compact size", async () => {
    const selected = { value: "a", text: "Alpha" };
    const host = await mount(
      <ItemPicker options={[selected]} selectedOptions={[selected]} />,
    );

    const selectedTag = host.querySelector<HTMLElement>(".fui-Tag");
    expect(selectedTag).not.toBeNull();
    expect(selectedTag?.style.minHeight).toBe("");
  });

  it("renders only the root level when nothing is expanded", async () => {
    const host = await mount(<ItemPicker options={tree} />);
    await openPicker(host);

    expect(optionLabels()).toEqual(["Alpha", "Beta"]);
  });

  it("expands and collapses N levels", async () => {
    const host = await mount(<ItemPicker options={tree} />);
    await openPicker(host);

    await click(findToggle("Expand"));
    expect(optionLabels()).toEqual(["Alpha", "Alpha One", "Alpha Two", "Beta"]);

    // Second level: the remaining "Expand" toggle belongs to "Alpha One".
    await click(findToggle("Expand"));
    expect(optionLabels()).toEqual([
      "Alpha",
      "Alpha One",
      "Alpha One X",
      "Alpha One Y",
      "Alpha Two",
      "Beta",
    ]);

    // Collapse the root again: all descendants disappear.
    await click(findToggle("Collapse"));
    expect(optionLabels()).toEqual(["Alpha", "Beta"]);
  });

  it("honours defaultExpandedValues", async () => {
    const host = await mount(<ItemPicker options={tree} defaultExpandedValues={["a"]} />);
    await openPicker(host);

    expect(optionLabels()).toEqual(["Alpha", "Alpha One", "Alpha Two", "Beta"]);
  });

  it("reports expansion changes", async () => {
    const onExpandedChange = vi.fn();
    const host = await mount(
      <ItemPicker options={tree} onExpandedChange={onExpandedChange} />,
    );
    await openPicker(host);

    await click(findToggle("Expand"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["a"]);

    await click(findToggle("Collapse"));
    expect(onExpandedChange).toHaveBeenLastCalledWith([]);
  });

  it("supports controlled expansion", async () => {
    const host = await mount(<ItemPicker options={tree} expandedValues={["a"]} />);
    await openPicker(host);

    expect(optionLabels()).toEqual(["Alpha", "Alpha One", "Alpha Two", "Beta"]);

    // Controlled: clicking the toggle does not change the rendered tree.
    await click(findToggle("Collapse"));
    expect(optionLabels()).toEqual(["Alpha", "Alpha One", "Alpha Two", "Beta"]);
  });

  it("selects a single node and replaces the previous selection", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <ItemPicker options={tree} defaultExpandedValues={["a"]} onSelectionChange={onSelectionChange} />,
    );
    await openPicker(host);

    await click(findOption("Alpha One"));
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ value: "a1" }),
    ]);

    await click(findOption("Beta"));
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ value: "b" }),
    ]);
  });

  it("does not select or close when the chevron is clicked", async () => {
    const onSelectionChange = vi.fn();
    const onOpenChange = vi.fn();
    const host = await mount(
      <ItemPicker options={tree} onSelectionChange={onSelectionChange} onOpenChange={onOpenChange} />,
    );
    await openPicker(host);

    await click(findToggle("Expand"));

    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(optionLabels()).toContain("Alpha One");
  });

  it("makes branch nodes expand-only when selectBranchNodes is false", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <ItemPicker options={tree} selectBranchNodes={false} onSelectionChange={onSelectionChange} />,
    );
    await openPicker(host);

    await click(findOption("Alpha"));
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(optionLabels()).toEqual(["Alpha", "Alpha One", "Alpha Two", "Beta"]);

    await click(findOption("Alpha Two"));
    expect(onSelectionChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ value: "a2" }),
    ]);
  });

  it("emits an empty selection when the selected tag is dismissed", async () => {
    const selected = { value: "b", text: "Beta" };
    const onSelectionChange = vi.fn();
    const host = await mount(
      <ItemPicker
        // tree mode (hasChildren) is the branch under regression: dismiss
        // used to be swallowed by the already-selected early return.
        options={tree}
        selectedOptions={[selected]}
        onSelectionChange={onSelectionChange}
      />,
    );
    const dismiss = host.querySelector<HTMLElement>('[class*="Tag__dismissIcon"]');
    expect(dismiss).not.toBeNull();
    await click(dismiss ?? undefined);
    expect(onSelectionChange).toHaveBeenCalledWith([]);
  });

  it("filters the tree locally and reveals matching descendants", async () => {
    const host = await mount(<ItemPicker options={tree} />);
    await openPicker(host);

    const input = getInput(host);
    await React.act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setter?.call(input, "one x");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    expect(optionLabels()).toEqual(["Alpha", "Alpha One", "Alpha One X"]);
  });

  it("keeps flat mode unchanged when no option has children", async () => {
    const flat: IItemPickerOption[] = [
      { value: "x", text: "Xray" },
      { value: "y", text: "Yankee" },
    ];
    const host = await mount(<ItemPicker options={flat} />);
    await openPicker(host);

    expect(optionLabels()).toEqual(["Xray", "Yankee"]);
    expect(document.querySelectorAll("button[aria-label='Expand']")).toHaveLength(0);
  });

  it("renders a toggle for a node that only declares hasChildren", async () => {
    const lazy: IItemPickerOption[] = [
      { value: "lazy", text: "Lazy", hasChildren: true },
      { value: "leaf", text: "Leaf" },
    ];
    const host = await mount(<ItemPicker options={lazy} tree />);
    await openPicker(host);

    expect(findOption("Lazy")?.querySelector("button[aria-label='Expand']")).not.toBeNull();
    expect(findOption("Leaf")?.querySelector("button[aria-label='Expand']")).toBeNull();
  });

  it("asks the host to load children the first time a node is expanded", async () => {
    const onLoadChildren = vi.fn<(option: IItemPickerOption) => void>();
    const lazy: IItemPickerOption[] = [{ value: "lazy", text: "Lazy", hasChildren: true }];
    const host = await mount(
      <ItemPicker options={lazy} tree onLoadChildren={onLoadChildren} />,
    );
    await openPicker(host);

    await click(findToggle("Expand"));
    expect(onLoadChildren).toHaveBeenCalledWith(expect.objectContaining({ value: "lazy" }));

    // Collapsing and re-expanding must not request the same level twice.
    await click(findToggle("Collapse"));
    await click(findToggle("Expand"));
    expect(onLoadChildren).toHaveBeenCalledTimes(1);
  });

  it("does not request children for a node that already has them", async () => {
    const onLoadChildren = vi.fn<(option: IItemPickerOption) => void>();
    const host = await mount(
      <ItemPicker options={tree} onLoadChildren={onLoadChildren} />,
    );
    await openPicker(host);

    await click(findToggle("Expand"));
    expect(onLoadChildren).not.toHaveBeenCalled();
  });

  it("shows a loading row for a node whose children are being fetched", async () => {
    const lazy: IItemPickerOption[] = [{ value: "lazy", text: "Lazy", hasChildren: true }];
    const host = await mount(
      <ItemPicker options={lazy} tree loadingChildrenValues={["lazy"]} defaultExpandedValues={["lazy"]} />,
    );
    await openPicker(host);

    expect(document.body.textContent).toContain("Loading more");
  });
});
