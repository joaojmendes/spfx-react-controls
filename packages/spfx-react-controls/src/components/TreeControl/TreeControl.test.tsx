// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TreeControl } from "./TreeControl";
import type { ITreeControlNode } from "./ITreeControlNode";
import type { ITreeControlChildrenPage } from "./ITreeControlProps";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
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

function node(value: string, text: string, extra?: Partial<ITreeControlNode>): ITreeControlNode {
  return { value, text, ...extra };
}

function page(nodes: ITreeControlNode[], hasMore = false): ITreeControlChildrenPage {
  return { nodes, hasMore, consumedHits: nodes.length };
}

function rows(host: HTMLElement): HTMLElement[] {
  return Array.from(host.querySelectorAll<HTMLElement>('[role="treeitem"]'));
}

function rowByText(host: HTMLElement, text: string): HTMLElement {
  const match = rows(host).find(
    (row) => row.querySelector('[title]')?.textContent === text,
  );
  if (!match) throw new Error(`Row "${text}" not found`);
  return match;
}

function rowContent(row: HTMLElement): HTMLElement {
  const content = row.querySelector<HTMLElement>("[data-tree-row]");
  if (!content) throw new Error("Row content not found");
  return content;
}

function toggleOf(row: HTMLElement): HTMLButtonElement {
  const button = row.querySelector<HTMLButtonElement>("button[aria-expanded]");
  if (!button) throw new Error("Toggle not found");
  return button;
}

async function click(element: HTMLElement): Promise<void> {
  await React.act(async () => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
}

describe("TreeControl", () => {
  it("renders the supplied root nodes", async () => {
    const host = await mount(
      <TreeControl nodes={[node("a", "Alpha"), node("b", "Beta")]} />,
    );

    expect(rows(host)).toHaveLength(2);
    expect(rowByText(host, "Alpha")).toBeTruthy();
    expect(rowByText(host, "Beta")).toBeTruthy();
  });

  it("renders the empty message when there are no nodes", async () => {
    const host = await mount(<TreeControl nodes={[]} emptyMessage="Nothing here" />);

    expect(host.textContent).toContain("Nothing here");
  });

  it("loads children only for the expanded node", async () => {
    const loadChildren = vi.fn(async (parent: ITreeControlNode) =>
      page([node(`${parent.value}-1`, `${parent.text} child`)]),
    );

    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha", { hasChildren: true }), node("b", "Beta", { hasChildren: true })]}
        loadChildren={loadChildren}
      />,
    );

    await click(toggleOf(rowByText(host, "Alpha")));

    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(loadChildren.mock.calls[0][0].value).toBe("a");
    expect(rowByText(host, "Alpha child")).toBeTruthy();
    expect(rows(host)).toHaveLength(3);
  });

  it("does not reload children when a node is collapsed and expanded again", async () => {
    const loadChildren = vi.fn(async (parent: ITreeControlNode) =>
      page([node(`${parent.value}-1`, `${parent.text} child`)]),
    );

    const host = await mount(
      <TreeControl nodes={[node("a", "Alpha", { hasChildren: true })]} loadChildren={loadChildren} />,
    );

    const toggle = toggleOf(rowByText(host, "Alpha"));
    await click(toggle);
    await click(toggleOf(rowByText(host, "Alpha")));
    await click(toggleOf(rowByText(host, "Alpha")));

    expect(loadChildren).toHaveBeenCalledTimes(1);
  });

  it("appends the next page when more children are available", async () => {
    const loadChildren = vi.fn(async (_parent: ITreeControlNode, skip: number) =>
      skip === 0
        ? page([node("a-1", "First")], true)
        : page([node("a-2", "Second")], false),
    );

    const host = await mount(
      <TreeControl nodes={[node("a", "Alpha", { hasChildren: true })]} loadChildren={loadChildren} />,
    );

    await click(toggleOf(rowByText(host, "Alpha")));
    expect(rowByText(host, "First")).toBeTruthy();

    const loadMore = Array.from(host.querySelectorAll("button")).find(
      (button) => button.textContent === "Load more",
    );
    expect(loadMore).toBeTruthy();
    await click(loadMore as HTMLButtonElement);

    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(loadChildren.mock.calls[1][1]).toBe(1);
    expect(rowByText(host, "First")).toBeTruthy();
    expect(rowByText(host, "Second")).toBeTruthy();
  });

  it("advances the offset by the rows the source consumed", async () => {
    const loadChildren = vi.fn(async (_parent: ITreeControlNode, skip: number) =>
      skip === 0
        ? { nodes: [node("a-1", "First")], hasMore: true, consumedHits: 25 }
        : page([node("a-2", "Second")]),
    );

    const host = await mount(
      <TreeControl nodes={[node("a", "Alpha", { hasChildren: true })]} loadChildren={loadChildren} />,
    );

    await click(toggleOf(rowByText(host, "Alpha")));
    const loadMore = Array.from(host.querySelectorAll("button")).find(
      (button) => button.textContent === "Load more",
    );
    await click(loadMore as HTMLButtonElement);

    expect(loadChildren.mock.calls[1][1]).toBe(25);
  });

  it("shows an error with a retry action when loading fails", async () => {
    const loadChildren = vi
      .fn<() => Promise<ITreeControlChildrenPage>>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(page([node("a-1", "Recovered")]));

    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha", { hasChildren: true })]}
        loadChildren={loadChildren}
        errorMessage="Failed"
        retryMessage="Try again"
      />,
    );

    await click(toggleOf(rowByText(host, "Alpha")));
    expect(host.textContent).toContain("Failed");

    const retry = Array.from(host.querySelectorAll("button")).find(
      (button) => button.textContent === "Try again",
    );
    await click(retry as HTMLButtonElement);

    expect(rowByText(host, "Recovered")).toBeTruthy();
  });

  it("selects a single node and replaces the previous selection", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha"), node("b", "Beta")]}
        onSelectionChange={onSelectionChange}
      />,
    );

    await click(rowContent(rowByText(host, "Alpha")));
    await click(rowContent(rowByText(host, "Beta")));

    expect(onSelectionChange).toHaveBeenLastCalledWith(["b"], [expect.objectContaining({ value: "b" })]);
  });

  it("toggles a node off when it is clicked twice in single mode", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TreeControl nodes={[node("a", "Alpha")]} onSelectionChange={onSelectionChange} />,
    );

    await click(rowContent(rowByText(host, "Alpha")));
    await click(rowContent(rowByText(host, "Alpha")));

    expect(onSelectionChange).toHaveBeenLastCalledWith([], []);
  });

  it("accumulates the selection in multiple mode", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha"), node("b", "Beta")]}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    );

    await click(rowContent(rowByText(host, "Alpha")));
    await click(rowContent(rowByText(host, "Beta")));

    expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b"], expect.any(Array));
  });

  it("honours a controlled selection", async () => {
    const host = await mount(
      <TreeControl nodes={[node("a", "Alpha"), node("b", "Beta")]} selectedValues={["b"]} />,
    );

    expect(rowByText(host, "Beta").getAttribute("aria-selected")).toBe("true");
    expect(rowByText(host, "Alpha").getAttribute("aria-selected")).toBe("false");
  });

  it("indents children by one level so labels line up with the parent", async () => {
    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha", { hasChildren: true })]}
        loadChildren={async () => page([node("a-1", "Child")])}
        indentSize={20}
      />,
    );

    await click(toggleOf(rowByText(host, "Alpha")));

    const parentRow = rowContent(rowByText(host, "Alpha"));
    const childRow = rowContent(rowByText(host, "Child"));

    expect(parentRow?.style.paddingLeft).toBe("0px");
    expect(childRow?.style.paddingLeft).toBe("20px");
  });

  it("does not select a disabled node", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha", { disabled: true })]}
        onSelectionChange={onSelectionChange}
      />,
    );

    await click(rowContent(rowByText(host, "Alpha")));

    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("expands a node with the keyboard", async () => {
    const loadChildren = vi.fn(async () => page([node("a-1", "Child")]));
    const host = await mount(
      <TreeControl nodes={[node("a", "Alpha", { hasChildren: true })]} loadChildren={loadChildren} />,
    );

    const row = rowContent(rowByText(host, "Alpha"));
    await React.act(async () => {
      row?.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
      );
    });

    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(rowByText(host, "Child")).toBeTruthy();
  });

  it("supports navigation rows without a checkbox", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha")]}
        selectionIndicator="none"
        onSelectionChange={onSelectionChange}
      />,
    );

    const row = rowByText(host, "Alpha");
    expect(row.querySelector('input[type="checkbox"]')).toBeNull();
    expect(row.tabIndex).toBe(0);

    await React.act(async () => {
      row.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
      );
    });

    expect(onSelectionChange).toHaveBeenCalledWith(
      ["a"],
      [expect.objectContaining({ value: "a" })],
    );
  });

  it("renders host actions without selecting the row", async () => {
    const onSelectionChange = vi.fn();
    const action = vi.fn();
    const host = await mount(
      <TreeControl
        nodes={[node("a", "Alpha")]}
        selectionIndicator="none"
        onSelectionChange={onSelectionChange}
        renderNodeActions={(current) => (
          <button type="button" onClick={() => action(current.value)}>
            Action
          </button>
        )}
      />,
    );

    const actionButton = Array.from(host.querySelectorAll("button")).find(
      (button) => button.textContent === "Action",
    );
    await click(actionButton as HTMLButtonElement);

    expect(action).toHaveBeenCalledWith("a");
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
});
