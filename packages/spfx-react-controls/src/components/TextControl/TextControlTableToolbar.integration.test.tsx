// @vitest-environment happy-dom

import * as React from "react";
import { createRoot } from "react-dom/client";
import type { Editor } from "@tiptap/core";
import {
  FluentProvider,
  tokens,
  webLightTheme,
} from "@fluentui/react-components";
import { afterEach, describe, expect, it } from "vitest";
import { Stack } from "../Stack";
import { TextControlContent } from "./TextControlContent";
import { TextControlTableToolbar } from "./TextControlTableToolbar";
import { TextControlToolbar } from "./TextControlToolbar";
import { useTextControlEditor } from "./useTextControlEditor";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

interface TableToolbarHarnessProps {
  onEditorReady?: (editor: Editor) => void;
}

const TableToolbarHarness: React.FC<TableToolbarHarnessProps> = ({
  onEditorReady,
}) => {
  const editor = useTextControlEditor({
    editable: true,
    content:
      "<table><tbody><tr><td>First cell</td><td>Second cell</td></tr></tbody></table>",
  });

  React.useEffect(() => {
    if (editor) onEditorReady?.(editor);
  }, [editor, onEditorReady]);

  React.useEffect(() => {
    if (!editor) return;
    let cellPosition: number | null = null;
    editor.state.doc.descendants((node, position) => {
      if (cellPosition === null && node.type.name === "tableCell") {
        cellPosition = position + 2;
        return false;
      }
      return true;
    });
    if (cellPosition !== null) editor.commands.setTextSelection(cellPosition);
  }, [editor]);

  return (
    <FluentProvider theme={webLightTheme}>
      <Stack data-text-control-root="">
        {editor && <TextControlToolbar editor={editor} editable />}
        <TextControlContent editor={editor} editable />
        {editor && <TextControlTableToolbar editor={editor} />}
      </Stack>
    </FluentProvider>
  );
};

afterEach(() => {
  document.body.replaceChildren();
});

const clickAndFlush = async (element: Element): Promise<void> => {
  await React.act(async () => {
    (element as HTMLElement).click();
    await new Promise((resolve) => window.setTimeout(resolve, 20));
  });
};

describe("TextControlTableToolbar", () => {
  it("becomes visible when the editor selection is inside a table cell", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    await React.act(async () => {
      root.render(<TableToolbarHarness />);
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const toolbar = document.querySelector<HTMLElement>(
      "[data-text-control-table-toolbar]",
    );
    const textToolbar = document.querySelector<HTMLElement>(
      '[aria-label="Text formatting"]',
    );
    const controlRoot = document.querySelector<HTMLElement>(
      "[data-text-control-root]",
    );

    expect(textToolbar).not.toBeNull();
    expect(toolbar?.getAttribute("aria-hidden")).toBe("false");
    expect(Number.isFinite(Number.parseFloat(toolbar?.style.top ?? ""))).toBe(
      true,
    );
    expect(toolbar?.style.position).toBe("fixed");
    expect(controlRoot?.contains(textToolbar)).toBe(true);
    expect(controlRoot?.contains(toolbar)).toBe(false);

    await React.act(async () => root.unmount());
  });

  it("applies and visibly removes table borders from the Fluent UI menu", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const editorRef: { current: Editor | null } = { current: null };

    await React.act(async () => {
      root.render(
        <TableToolbarHarness
          onEditorReady={(nextEditor) => {
            editorRef.current = nextEditor;
          }}
        />,
      );
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const borderTrigger = document.querySelector(
      '[aria-label="Table borders"]',
    );
    if (!borderTrigger) throw new Error("Table borders trigger not found");
    await clickAndFlush(borderTrigger);

    const noBorders = document.querySelector(
      '[data-text-control-table-border-menu] button[aria-label="No borders"]',
    );
    if (!noBorders) throw new Error("No borders option not found");
    await clickAndFlush(noBorders);

    const table = document.querySelector<HTMLTableElement>(
      "[data-text-control-scroll-container] table",
    );
    const cell = table?.querySelector<HTMLTableCellElement>("td, th");
    expect(table?.dataset.borderStyle).toBe("borderless");
    expect(editorRef.current?.getHTML()).toContain(
      'data-border-style="borderless"',
    );
    expect(cell ? window.getComputedStyle(cell).borderStyle : null).toBe(
      "none",
    );

    const allBorders = document.querySelector(
      '[data-text-control-table-border-menu] button[aria-label="All borders"]',
    );
    if (!allBorders) throw new Error("All borders option not found");
    await clickAndFlush(allBorders);

    expect(table?.dataset.borderStyle).toBe("bordered");
    expect(editorRef.current?.getHTML()).toContain(
      'data-border-style="bordered"',
    );

    await React.act(async () => root.unmount());
  });

  it("shows the complete border placement library and border properties", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);

    await React.act(async () => {
      root.render(<TableToolbarHarness />);
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const borderTrigger = document.querySelector(
      '[aria-label="Table borders"]',
    );
    if (!borderTrigger) throw new Error("Table borders trigger not found");
    await clickAndFlush(borderTrigger);

    const borderMenu = document.querySelector(
      "[data-text-control-table-border-menu]",
    );
    const expectedPresets = [
      "All borders",
      "Top border",
      "Bottom border",
      "Left border",
      "Right border",
      "Outside borders",
      "Inside borders",
      "Inside horizontal borders",
      "Inside vertical borders",
      "No borders",
    ];
    expectedPresets.forEach((label) => {
      expect(
        borderMenu?.querySelector(`button[aria-label="${label}"]`),
      ).not.toBeNull();
    });
    expect(
      borderMenu?.querySelector('button[aria-label^="Weight:"]'),
    ).not.toBeNull();
    expect(
      borderMenu?.querySelector('button[aria-label^="Style:"]'),
    ).not.toBeNull();
    expect(
      borderMenu?.querySelector('button[aria-label^="Color:"]'),
    ).not.toBeNull();
    expect(borderMenu?.textContent).toContain("Reset to default");

    await React.act(async () => root.unmount());
  });

  it("applies border weight, line style, color, and reset from the Fluent UI controls", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const editorRef: { current: Editor | null } = { current: null };

    await React.act(async () => {
      root.render(
        <TableToolbarHarness
          onEditorReady={(nextEditor) => {
            editorRef.current = nextEditor;
          }}
        />,
      );
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const borderTrigger = document.querySelector(
      '[aria-label="Table borders"]',
    );
    if (!borderTrigger) throw new Error("Table borders trigger not found");
    const openBorderMenu = async (): Promise<Element> => {
      const currentMenu = document.querySelector(
        "[data-text-control-table-border-menu]",
      );
      if (currentMenu) return currentMenu;
      await clickAndFlush(borderTrigger);
      const openedMenu = document.querySelector(
        "[data-text-control-table-border-menu]",
      );
      if (!openedMenu) throw new Error("Table border menu did not open");
      return openedMenu;
    };
    const selectProperty = async (
      triggerPrefix: string,
      optionLabel: string,
    ): Promise<void> => {
      const borderMenu = await openBorderMenu();
      const propertyTrigger = borderMenu.querySelector(
        `button[aria-label^="${triggerPrefix}:"]`,
      );
      if (!propertyTrigger)
        throw new Error(`${triggerPrefix} trigger not found`);
      await clickAndFlush(propertyTrigger);
      const option = Array.from(
        document.querySelectorAll('[role="menuitemradio"]'),
      ).find((element) => element.textContent?.trim() === optionLabel);
      if (!option) throw new Error(`${optionLabel} option not found`);
      await clickAndFlush(option);
    };

    await selectProperty("Weight", "2 px");
    await selectProperty("Style", "Dashed");
    await selectProperty("Color", "Theme brand");

    const table = document.querySelector<HTMLTableElement>(
      "[data-text-control-scroll-container] table",
    );
    expect(table?.dataset).toMatchObject({
      borderWeight: "medium",
      borderLineStyle: "dashed",
      borderColor: "brand",
    });
    expect(editorRef.current?.getHTML()).toContain(
      'data-border-weight="medium"',
    );
    expect(editorRef.current?.getHTML()).toContain(
      'data-border-line-style="dashed"',
    );
    expect(editorRef.current?.getHTML()).toContain('data-border-color="brand"');

    const borderMenu = await openBorderMenu();
    const resetButton = Array.from(borderMenu.querySelectorAll("button")).find(
      (element) => element.textContent?.includes("Reset to default"),
    );
    if (!resetButton) throw new Error("Reset to default button not found");
    await clickAndFlush(resetButton);

    expect(table?.dataset).toMatchObject({
      borderStyle: "bordered",
      borderWeight: "thin",
      borderLineStyle: "solid",
      borderColor: "neutral",
    });

    await React.act(async () => root.unmount());
  });

  it("uses only the neutral and active Fluent theme brand colors for table accents", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const editorRef: { current: Editor | null } = { current: null };

    await React.act(async () => {
      root.render(
        <TableToolbarHarness
          onEditorReady={(nextEditor) => {
            editorRef.current = nextEditor;
          }}
        />,
      );
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const colorTrigger = document.querySelector('[aria-label="Table color"]');
    if (!colorTrigger) throw new Error("Table color trigger not found");
    await clickAndFlush(colorTrigger);

    const colorMenu = document.querySelector(
      '[data-text-control-table-color-menu="accent"]',
    );
    const neutralSwatch = colorMenu?.querySelector<HTMLButtonElement>(
      '[aria-label="Theme neutral"]',
    );
    const brandSwatch = colorMenu?.querySelector<HTMLButtonElement>(
      '[aria-label="Theme primary"]',
    );
    expect(colorMenu?.textContent).toContain("Theme colors");
    expect(colorMenu?.querySelectorAll('[role="gridcell"]')).toHaveLength(2);
    expect(neutralSwatch).not.toBeNull();
    expect(brandSwatch?.getAttribute("style")).toContain(
      tokens.colorBrandBackground,
    );

    if (!neutralSwatch || !brandSwatch)
      throw new Error("Theme table swatches not found");
    await clickAndFlush(neutralSwatch);
    expect(editorRef.current?.getHTML()).toContain(
      'data-table-accent="neutral"',
    );

    await clickAndFlush(colorTrigger);
    const reopenedBrandSwatch = document.querySelector<HTMLButtonElement>(
      '[data-text-control-table-color-menu="accent"] [aria-label="Theme primary"]',
    );
    if (!reopenedBrandSwatch) throw new Error("Theme primary swatch not found");
    await clickAndFlush(reopenedBrandSwatch);
    expect(editorRef.current?.getHTML()).toContain('data-table-accent="brand"');

    await React.act(async () => root.unmount());
  });

  it("matches the OOB color-fill palette and applies active theme and highlight colors", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const editorRef: { current: Editor | null } = { current: null };

    await React.act(async () => {
      root.render(
        <TableToolbarHarness
          onEditorReady={(nextEditor) => {
            editorRef.current = nextEditor;
          }}
        />,
      );
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const fillTrigger = document.querySelector<HTMLButtonElement>(
      '[aria-label="Color fill"]',
    );
    if (!fillTrigger) throw new Error("Color fill trigger not found");
    expect(fillTrigger.title).toBe("Color fill");
    const openFillMenu = async (): Promise<Element> => {
      const existingMenu = document.querySelector(
        '[data-text-control-table-color-menu="fill"]',
      );
      if (existingMenu) return existingMenu;
      const currentTrigger = document.querySelector<HTMLButtonElement>(
        '[aria-label="Color fill"]',
      );
      if (!currentTrigger)
        throw new Error("Current color fill trigger not found");
      await clickAndFlush(currentTrigger);
      const openedMenu = document.querySelector(
        '[data-text-control-table-color-menu="fill"]',
      );
      if (!openedMenu) throw new Error("Color fill menu did not open");
      return openedMenu;
    };
    await openFillMenu();

    const fillMenu = document.querySelector(
      '[data-text-control-table-color-menu="fill"]',
    );
    const themeSection = fillMenu?.querySelector(
      '[data-text-control-table-fill-section="theme"]',
    );
    const highlightSection = fillMenu?.querySelector(
      '[data-text-control-table-fill-section="highlight"]',
    );
    expect(fillMenu?.textContent).toContain("Reset to default");
    expect(fillMenu?.textContent).toContain("Theme colors");
    expect(fillMenu?.textContent).toContain("Highlight colors");
    expect(fillMenu?.textContent).toContain("More custom colors");
    expect(themeSection?.querySelectorAll('[role="gridcell"]')).toHaveLength(
      20,
    );
    expect(
      highlightSection?.querySelectorAll('[role="gridcell"]'),
    ).toHaveLength(15);

    const themePrimary = themeSection?.querySelector<HTMLButtonElement>(
      '[aria-label="Theme primary"]',
    );
    expect(themePrimary?.title).toBe("Theme primary");
    expect(themePrimary?.getAttribute("style")).toContain(
      tokens.colorBrandBackground,
    );
    if (!themePrimary) throw new Error("Theme primary fill swatch not found");
    await clickAndFlush(themePrimary);

    const getCell = (): HTMLTableCellElement | null =>
      document.querySelector<HTMLTableCellElement>(
        "[data-text-control-scroll-container] td",
      );
    expect(getCell()?.dataset.cellFill).toBe(tokens.colorBrandBackground);
    expect(getCell()?.getAttribute("style")).toContain(
      tokens.colorBrandBackground,
    );
    expect(editorRef.current?.getHTML()).toContain(
      'data-cell-fill="var(--colorBrandBackground)"',
    );

    await openFillMenu();
    const redHighlight = document.querySelector<HTMLButtonElement>(
      '[data-text-control-table-fill-section="highlight"] [aria-label="Red"]',
    );
    if (!redHighlight) throw new Error("Red highlight fill swatch not found");
    await clickAndFlush(redHighlight);
    expect(getCell()?.dataset.cellFill).toBe("#ff0000");
    expect(getCell()?.style.backgroundColor).toBe("#ff0000");

    await openFillMenu();
    const resetButton = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[data-text-control-table-color-menu="fill"] button',
      ),
    ).find((button) => button.textContent?.includes("Reset to default"));
    if (!resetButton) throw new Error("Reset fill button not found");
    await clickAndFlush(resetButton);
    expect(getCell()?.dataset.cellFill).toBe("none");
    expect(getCell()?.style.backgroundColor).toBe("");

    await React.act(async () => root.unmount());
  });

  it("exposes a standalone delete-table button and removes the active table", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const editorRef: { current: Editor | null } = { current: null };

    await React.act(async () => {
      root.render(
        <TableToolbarHarness
          onEditorReady={(nextEditor) => {
            editorRef.current = nextEditor;
          }}
        />,
      );
      await new Promise((resolve) => window.setTimeout(resolve, 50));
    });

    const deleteButton = document.querySelector<HTMLButtonElement>(
      '[data-text-control-table-toolbar] button[aria-label="Delete table"]',
    );
    expect(deleteButton).not.toBeNull();

    await React.act(async () => {
      deleteButton?.click();
      await new Promise((resolve) => window.setTimeout(resolve, 20));
    });

    expect(editorRef.current?.getHTML()).not.toContain("<table");
    expect(
      document.querySelector("[data-text-control-scroll-container] table"),
    ).toBeNull();

    await React.act(async () => root.unmount());
  });
});
