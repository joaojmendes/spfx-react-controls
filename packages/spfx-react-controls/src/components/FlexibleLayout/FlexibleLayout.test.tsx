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
  if (root) await React.act(async () => root?.unmount());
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

/**
 * Pins the canvas width through the documented test seam so pixel -> grid
 * conversion is deterministic (happy-dom reports zero-size rects).
 */
const stubCanvasWidth = (width: number): void => {
  const canvas = container.querySelector<HTMLElement>("[data-flexible-layout-canvas]");
  canvas?.setAttribute("data-flexible-layout-grid-width", String(width));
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

  it("uses the shared gap for both axes by default", async () => {
    await renderLayout();
    const declarations = readDeclarations(
      container.querySelector<HTMLElement>("[data-flexible-layout-canvas]")!,
    );
    expect(declarations["row-gap"]).toBe("12px");
    expect(declarations["column-gap"]).toBe("12px");
  });

  it("renders flush widgets when the gap is configured to zero", async () => {
    await renderLayout({ grid: { gap: 0 } });
    const declarations = readDeclarations(
      container.querySelector<HTMLElement>("[data-flexible-layout-canvas]")!,
    );
    expect(declarations["row-gap"]).toBe("0px");
    expect(declarations["column-gap"]).toBe("0px");
  });

  it("applies independent row and column gap overrides", async () => {
    await renderLayout({ grid: { gap: 8, rowGap: 24, columnGap: 4 } });
    const declarations = readDeclarations(
      container.querySelector<HTMLElement>("[data-flexible-layout-canvas]")!,
    );
    expect(declarations["row-gap"]).toBe("24px");
    expect(declarations["column-gap"]).toBe("4px");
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

  it("stacks flush items at the same width as items with the default gap", async () => {
    const width = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 390, 0));
    await renderLayout({ editMode: true, grid: { gap: 0 } });
    expect(container.querySelector("[data-flexible-layout-editing]")).toBeNull();

    width.mockReturnValue(new DOMRect(0, 0, 420, 0));
    await renderLayout({ editMode: true, grid: { gap: 0 } });
    expect(container.querySelector("[data-flexible-layout-editing]")).not.toBeNull();
    width.mockRestore();
  });

  it.each([6, 48])("can be edited with %i columns, at the same width as with 12", async (columns) => {
    const width = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 420, 0));
    const fineItems = [{ id: "a", geometry: { x: 0, y: 0, width: 2, height: 2 }, data: { label: "A" } }];
    await renderLayout({ editMode: true, items: fineItems, grid: { columns, rowHeight: 10, gap: 0 } });
    expect(container.querySelector("[data-flexible-layout-editing]")).not.toBeNull();
    width.mockRestore();
  });

  it("requests selection when pressing inside an item", async () => {
    const onSelectionChange = vi.fn();
    await renderLayout({ editMode: true, onSelectionChange });
    await React.act(async () => {
      dispatchPointer(itemElement("a")!, "pointerdown", 10, 10);
    });
    expect(onSelectionChange).toHaveBeenCalledWith("a");
  });

  it("selects the focused item with Enter and Space keys in edit mode", async () => {
    const onSelectionChange = vi.fn();
    await renderLayout({ editMode: true, onSelectionChange });
    await React.act(async () => {
      itemElement("b")!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
      );
    });
    expect(onSelectionChange).toHaveBeenCalledWith("b");
    await React.act(async () => {
      itemElement("c")!.dispatchEvent(
        new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }),
      );
    });
    expect(onSelectionChange).toHaveBeenCalledWith("c");
  });

  it("leaves Enter and Space pressed inside the content to the content", async () => {
    const onSelectionChange = vi.fn();
    await renderLayout({ editMode: true, onSelectionChange });
    const event = new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true });
    await React.act(async () => {
      itemElement("b")!.querySelector("div > *")!.dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(false);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("names the item and its handles after the label", async () => {
    await renderLayout({
      editMode: true,
      selectedItemId: "a",
      items: [{ id: "a", label: "Weather", geometry: { x: 0, y: 0, width: 4, height: 4 }, data: { label: "A" } }],
    });
    expect(handleButton("Move Weather")).not.toBeNull();
    expect(handleButton("Resize Weather")).not.toBeNull();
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

  it("reverts an invalid drop in reject mode (MVP policy)", async () => {
    const onLayoutChange = vi.fn();
    await renderLayout({
      editMode: true,
      selectedItemId: "b",
      displacementMode: "reject",
      onLayoutChange,
    });
    // Moving b up one row would overlap the full-width item a: invalid and
    // displacement is disabled, so the drop reverts without committing.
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

  it("swaps widgets when a same-size drop lands on an occupant (hybrid default)", async () => {
    const onLayoutChange = vi.fn();
    // b and c are equal-size neighbours in the same row (column pitch is
    // 101px at the stubbed 1200px canvas width).
    await renderLayout({ editMode: true, selectedItemId: "b", onLayoutChange });
    await dragItem("Move b", 6 * 101, 0); // six columns right lands exactly on c
    await React.act(async () => {
      dispatchPointer(window, "pointerup", 201, 100);
    });
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    const committed = onLayoutChange.mock.calls[0][0] as IFlexibleLayoutItem<{ label: string }>[];
    expect(committed.find((entry) => entry.id === "b")?.geometry).toEqual({
      x: 6,
      y: 4,
      width: 6,
      height: 4,
    });
    expect(committed.find((entry) => entry.id === "c")?.geometry).toEqual({
      x: 0,
      y: 4,
      width: 6,
      height: 4,
    });
    expect(container.querySelector('[role="status"]')?.textContent).toMatch(/swapped with c/i);
  });

  it("pushes the occupant down when a swap is not possible", async () => {
    const onLayoutChange = vi.fn();
    // Move item c (x6,y4,w6,h4) two rows left onto b (x0,y4,w6,h4): b fits
    // inside c's rectangle, so this would swap. Instead drag c up onto a
    // (full width, rows 0..3): a is wider than c, so a cannot fit inside a
    // 6-wide target -> a is pushed down instead of swapped.
    await renderLayout({ editMode: true, selectedItemId: "c", onLayoutChange });
    await dragItem("Move c", 0, -4 * 52);
    await React.act(async () => {
      dispatchPointer(window, "pointerup", 100, 100 - 4 * 52);
    });
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    const committed = onLayoutChange.mock.calls[0][0] as IFlexibleLayoutItem<{ label: string }>[];
    expect(committed.find((entry) => entry.id === "c")?.geometry).toEqual({
      x: 6,
      y: 0,
      width: 6,
      height: 4,
    });
    const a = committed.find((entry) => entry.id === "a")?.geometry;
    expect(a?.y).toBe(4); // pushed below c, never resized
    expect(a?.width).toBe(12);
    const b = committed.find((entry) => entry.id === "b")?.geometry;
    expect(b?.y).toBe(8); // cascaded below a
    expect(container.querySelector('[role="status"]')?.textContent).toMatch(/moved a, b down/i);
  });

  it("pushes widgets below when resizing down into occupied space", async () => {
    const onLayoutChange = vi.fn();
    // b (x0,y4,w6,h4) grows downward onto c (x6,y4) — no horizontal overlap
    // — wait: b is 6 wide at x0..5 and c starts at x6, so growth is free.
    // Use the vertical pair instead: drag-free case — resize "b" bottom
    // handle down by 5 rows: it would overlap c only if columns intersect;
    // they do not, so use item "a" (full width): growing a down pushes b
    // and c down.
    await renderLayout({ editMode: true, selectedItemId: "a", onLayoutChange });
    const handle = handleButton("Resize a from the bottom edge")!;
    await React.act(async () => {
      dispatchPointer(handle, "pointerdown", 100, 100);
    });
    await React.act(async () => {
      dispatchPointer(window, "pointermove", 100, 100 + 52); // one row taller
    });
    await React.act(async () => {
      dispatchPointer(window, "pointerup", 100, 152);
    });
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    const committed = onLayoutChange.mock.calls[0][0] as IFlexibleLayoutItem<{ label: string }>[];
    expect(committed.find((entry) => entry.id === "a")?.geometry).toEqual({
      x: 0,
      y: 0,
      width: 12,
      height: 5,
    });
    // b and c cascade one row down to make room.
    expect(committed.find((entry) => entry.id === "b")?.geometry.y).toBe(5);
    expect(committed.find((entry) => entry.id === "c")?.geometry.y).toBe(5);
    expect(container.querySelector('[role="status"]')?.textContent).toMatch(/resized a/i);
    expect(container.querySelector('[role="status"]')?.textContent).toMatch(/moved b, c down/i);
  });

  it("resizes from the right handle with arrow keys, rejecting out-of-bounds growth", async () => {
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "c", onLayoutChange });
    // c is at (6,4) w6: growing right is out of bounds (not occupancy).
    await React.act(async () => {
      handleButton("Resize c from the right edge")!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
      );
    });
    expect(onLayoutChange).not.toHaveBeenCalled();
    // Shrinking left is free.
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
describe("FlexibleLayout RTL support", () => {
  const handleButton = (label: string): HTMLElement | null =>
    container.querySelector<HTMLElement>(`button[aria-label="${label}"]`);

  /**
   * Forces the canvas to report `direction: rtl` from getComputedStyle.
   * happy-dom does not resolve inherited computed styles, so the seam the
   * gesture hook reads is stubbed directly.
   */
  const stubRtlCanvas = (): void => {
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation(((elt: Element) => {
      if (elt instanceof Element && elt.hasAttribute("data-flexible-layout-canvas")) {
        return { direction: "rtl" } as CSSStyleDeclaration;
      }
      return real(elt);
    }) as typeof window.getComputedStyle);
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("inverts pointer drags along the inline axis in RTL containers", async () => {
    stubRtlCanvas();
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "b", onLayoutChange });
    stubCanvasWidth(1200);
    // Six columns LEFT on screen (negative clientX delta) maps to +6 inline
    // cells in RTL, landing exactly on c and swapping b/c.
    await React.act(async () => {
      dispatchPointer(handleButton("Move b")!, "pointerdown", 100, 100);
    });
    await React.act(async () => {
      dispatchPointer(window, "pointermove", 100 - 6 * 101, 100);
    });
    await React.act(async () => {
      dispatchPointer(window, "pointerup", 100 - 6 * 101, 100);
    });
    expect(onLayoutChange).toHaveBeenCalledTimes(1);
    const committed = onLayoutChange.mock.calls[0][0] as IFlexibleLayoutItem<{ label: string }>[];
    expect(committed.find((entry) => entry.id === "b")?.geometry).toEqual({
      x: 6,
      y: 4,
      width: 6,
      height: 4,
    });
    expect(committed.find((entry) => entry.id === "c")?.geometry).toEqual({
      x: 0,
      y: 4,
      width: 6,
      height: 4,
    });
  });

  it("inverts arrow-key resize along the inline axis in RTL containers", async () => {
    stubRtlCanvas();
    const onLayoutChange = vi.fn();
    await renderLayout({ editMode: true, selectedItemId: "c", onLayoutChange });
    // c is at (6,4) w6. In LTR ArrowRight grows the right edge out of
    // bounds; in RTL it maps to inline -1 and shrinks the width instead.
    await React.act(async () => {
      handleButton("Resize c from the right edge")!.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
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
