import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { IFlexibleLayoutItem } from "./IFlexibleLayoutItem";
import { FlexibleLayout } from "./FlexibleLayout";

let container: HTMLDivElement;
let root: Root | null = null;

const items: IFlexibleLayoutItem<{ label: string }>[] = [
  { id: "a", geometry: { x: 0, y: 0, width: 12, height: 4 }, data: { label: "A" } },
  { id: "b", geometry: { x: 0, y: 4, width: 6, height: 4 }, data: { label: "B" } },
  { id: "c", geometry: { x: 6, y: 4, width: 6, height: 4 }, data: { label: "C" } },
];

const flush = async (): Promise<void> => {
  for (let i = 0; i < 4; i += 1) {
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
};

type LayoutProps = React.ComponentProps<typeof FlexibleLayout<{ label: string }>>;

const renderLayout = async (props: Partial<LayoutProps> = {}): Promise<void> => {
  root = createRoot(container);
  await React.act(async () => {
    const layout = React.createElement(FlexibleLayout as React.FC<LayoutProps>, {
      items,
      editMode: false,
      renderItem: (item: IFlexibleLayoutItem<{ label: string }>) =>
        React.createElement("div", null, item.data.label),
      ...props,
    });
    // FlexibleLayout consumes no theme context (tokens are static imports),
    // so no provider is required to render it.
    root?.render(layout);
  });
  await flush();
};

const unmountLayout = async (): Promise<void> => {
  if (!root) return;
  await React.act(async () => root?.unmount());
  root = null;
  await flush();
};

const itemElement = (id: string): HTMLElement | null =>
  container.querySelector<HTMLElement>(`[data-flexible-layout-item-id="${id}"]`);

/** Stubs the canvas width so pixel -> grid conversion is deterministic. */
const stubCanvasWidth = (width: number): void => {
  const canvas = container.querySelector<HTMLElement>("[data-flexible-layout-canvas]");
  if (!canvas) return;
  const rect = {
    width,
    height: 400,
    top: 0,
    left: 0,
    right: width,
    bottom: 400,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  };
  // Assign via a helper so the transform stays parser-friendly.
  Object.defineProperty(canvas, "getBoundingClientRect", {
    value: () => rect,
    configurable: true,
    writable: true,
  });
};

const dispatchPointer = (target: EventTarget, type: string, x: number, y: number): void => {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y }));
};

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(async () => {
  await unmountLayout();
  container.remove();
});

/** Emotion injects rules as text; happy-dom cannot resolve them via getComputedStyle. */
const readDeclarations = (element: Element): Record<string, string> => {
  const classes = Array.from(element.classList);
  const declarations: Record<string, string> = {};
  for (const styleTag of Array.from(document.querySelectorAll("style"))) {
    const text = styleTag.textContent ?? "";
    for (const match of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selectors = match[1].split(",").map((selector) => selector.trim());
      const ownsSelector = selectors.some((selector) =>
        classes.some((className) => selector === `.${className}`),
      );
      if (!ownsSelector) continue;
      for (const declaration of match[2].split(";")) {
        const separator = declaration.indexOf(":");
        if (separator === -1) continue;
        const property = declaration.slice(0, separator).trim();
        const value = declaration.slice(separator + 1).trim();
        if (property) declarations[property] = value;
      }
    }
  }
  return declarations;
};

describe("FlexibleLayout read mode (Phase 2, Step 1)", () => {
  it("renders one element per item with canonical grid placement", async () => {
    await renderLayout();
    expect(container.querySelectorAll("[data-flexible-layout-item-id]")).toHaveLength(3);
    const declarations = readDeclarations(itemElement("a")!);
    // CSS Grid explicit placement: item a is at 1/1 spanning 12 cols x 4 rows.
    expect(declarations["grid-column"]).toBe("1/span 12");
    expect(declarations["grid-row"]).toBe("1/span 4");
    const declarationsB = readDeclarations(itemElement("b")!);
    expect(declarationsB["grid-column"]).toBe("1/span 6");
    expect(declarationsB["grid-row"]).toBe("5/span 4");
  });

  it("renders content through the caller's renderItem", async () => {
    await renderLayout();
    expect(itemElement("b")?.textContent).toContain("B");
  });

  it("renders no editing chrome in read mode", async () => {
    await renderLayout();
    expect(container.querySelector("button")).toBeNull();
    expect(itemElement("a")?.getAttribute("tabindex")).toBeNull();
    expect(container.querySelector('[aria-live]')).toBeNull();
  });

  it("applies the className hook to the canvas container", async () => {
    await renderLayout({ className: "my-canvas" });
    expect(container.querySelector('[data-flexible-layout-canvas]')?.className).toContain(
      "my-canvas",
    );
  });

  it("exposes the canvas container for measurement", async () => {
    await renderLayout();
    const canvas = container.querySelector<HTMLElement>("[data-flexible-layout-canvas]");
    expect(canvas).not.toBeNull();
    expect(canvas?.style.display).toBe("");
  });
});

describe("FlexibleLayout edit mode (Phase 2, Step 2)", () => {
  const handleButton = (label: string): HTMLElement | null =>
    container.querySelector<HTMLElement>(`button[aria-label="${label}"]`);

  const dragItem = async (
    handleLabel: string,
    dx: number,
    dy: number,
  ): Promise<void> => {
    stubCanvasWidth(1200);
    const handle = handleButton(handleLabel)!;
    await React.act(async () => {
      dispatchPointer(handle, "pointerdown", 100, 100);
    });
    await React.act(async () => {
      dispatchPointer(window, "pointermove", 100 + dx, 100 + dy);
    });
  };

  it("shows no handles in edit mode until the item is selected", async () => {
    await renderLayout({ editMode: true });
    expect(handleButton("Move a")).toBeNull();
    expect(handleButton("Move b")).toBeNull();
  });

  it("shows drag and three resize handles for the selected item", async () => {
    await renderLayout({ editMode: true, selectedItemId: "b" });
    expect(handleButton("Move b")).not.toBeNull();
    expect(handleButton("Resize b from the right edge")).not.toBeNull();
    expect(handleButton("Resize b from the bottom edge")).not.toBeNull();
    expect(handleButton("Resize b")).not.toBeNull();
    // Unselected items keep no chrome.
    expect(handleButton("Move a")).toBeNull();
  });

  it("requests selection when pressing inside an item", async () => {
    const onSelectionChange = vi.fn();
    await renderLayout({ editMode: true, onSelectionChange });
    await React.act(async () => {
      dispatchPointer(itemElement("a")!, "pointerdown", 10, 10);
    });
    expect(onSelectionChange).toHaveBeenCalledWith("a");
  });

  it("never commits during pointer moves; a valid drop commits once", async () => {
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "b", onLayoutChange });
    // Item b moves down one row (52px = rowHeight 40 + gap 12): free space.
    await dragItem("Move b", 0, 52);
    expect(onLayoutChange).not.toHaveBeenCalled();
    await React.act(async () => {
      dispatchPointer(window, "pointerup", 100, 152);
    });
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    const committed = onLayoutChange.mock.calls[0][0] as IFlexibleLayoutItem<{ label: string }>[];
    expect(committed.find((entry) => entry.id === "b")?.geometry).toEqual({
      x: 0,
      y: 5,
      width: 6,
      height: 4,
    });
  });

  it("reverts an invalid drop without committing", async () => {
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "b", onLayoutChange });
    // Moving b up one row would overlap the full-width item a: invalid.
    await dragItem("Move b", 0, -52);
    await React.act(async () => {
      dispatchPointer(window, "pointerup", 100, 48);
    });
    expect(onLayoutChange).not.toHaveBeenCalled();
    expect(container.querySelector('[role="status"]')?.textContent).toMatch(/reverted/i);
  });

  it("cancels the gesture on Escape and never commits", async () => {
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "b", onLayoutChange });
    await dragItem("Move b", 0, 52);
    await React.act(async () => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    });
    await React.act(async () => {
      dispatchPointer(window, "pointerup", 100, 152);
    });
    expect(onLayoutChange).not.toHaveBeenCalled();
    expect(container.querySelector('[role="status"]')?.textContent).toMatch(/cancelled/i);
  });

  it("moves the selected item by one cell with arrow keys", async () => {
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "b", onLayoutChange });
    await React.act(async () => {
      handleButton("Move b")!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
      );
    });
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    const committed = onLayoutChange.mock.calls[0][0] as IFlexibleLayoutItem<{ label: string }>[];
    expect(committed.find((entry) => entry.id === "b")?.geometry).toEqual({
      x: 0,
      y: 5,
      width: 6,
      height: 4,
    });
  });

  it("resizes from the right handle with arrow keys, rejecting overlaps", async () => {
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "c", onLayoutChange });
    // c is at (6,4) w6: growing right is out of bounds; shrinking left is valid.
    await React.act(async () => {
      handleButton("Resize c from the right edge")!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
      );
    });
    expect(onLayoutChange).not.toHaveBeenCalled();
    await React.act(async () => {
      handleButton("Resize c from the right edge")!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }),
      );
    });
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    const committed = onLayoutChange.mock.calls[0][0] as IFlexibleLayoutItem<{ label: string }>[];
    expect(committed.find((entry) => entry.id === "c")?.geometry).toEqual({
      x: 6,
      y: 4,
      width: 5,
      height: 4,
    });
  });
});