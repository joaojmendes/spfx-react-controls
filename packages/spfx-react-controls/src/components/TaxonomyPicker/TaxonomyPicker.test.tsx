// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TaxonomyPicker } from "./TaxonomyPicker";
import type { ITaxonomyPickerPage, ITaxonomyPickerPageItem } from "./ITaxonomyPickerPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const SET = "a1b2c3d4-0000-0000-0000-000000000001";

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function term(name: string, childrenCount = 0): ITaxonomyPickerPageItem {
  return {
    id: name.toLowerCase(),
    name,
    path: name,
    pathSegments: [name],
    childrenCount,
  };
}

function page(names: string[], childrenCount = 0): ITaxonomyPickerPage {
  return {
    terms: names.map((name) => term(name, childrenCount)),
    hasMore: false,
    consumedHits: names.length,
  };
}

type LoadTerms = (
  termSetId: string,
  parentTermId: string | undefined,
  skip: number,
  top: number,
) => Promise<ITaxonomyPickerPage>;

function treeLoader(
  levels: Record<string, string[]>,
  childrenCount = 0,
): ReturnType<typeof vi.fn<LoadTerms>> {
  return vi.fn<LoadTerms>().mockImplementation(async (_set, parent) =>
    page(levels[parent ?? "root"] ?? [], childrenCount),
  );
}

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });
  return host;
}

function trigger(host: HTMLElement): HTMLElement {
  const element = host.querySelector<HTMLElement>('[aria-haspopup="tree"]');
  if (!element) throw new Error("Trigger not found");
  return element;
}

async function openPicker(host: HTMLElement): Promise<void> {
  await React.act(async () => {
    trigger(host).click();
  });
}

function rows(): HTMLElement[] {
  return Array.from(document.body.querySelectorAll<HTMLElement>('[role="treeitem"]'));
}

function findRow(text: string): HTMLElement | undefined {
  return rows().find((row) => row.querySelector("[title]")?.textContent === text);
}

function rowContent(row: HTMLElement): HTMLElement {
  const content = row.querySelector<HTMLElement>("[data-tree-row]");
  if (!content) throw new Error("Row content not found");
  return content;
}

async function select(text: string): Promise<void> {
  const row = findRow(text);
  if (!row) throw new Error(`Row "${text}" was not rendered`);
  await React.act(async () => {
    rowContent(row).click();
  });
}

async function clickButton(text: string): Promise<void> {
  const button = Array.from(document.body.querySelectorAll<HTMLButtonElement>("button")).find(
    (candidate) => candidate.textContent?.trim() === text,
  );
  if (!button) throw new Error(`Button "${text}" was not rendered`);
  await React.act(async () => {
    button.click();
  });
}

describe("TaxonomyPicker", () => {
  it("renders the label and marks it required", async () => {
    const host = await mount(
      <TaxonomyPicker termSetId={SET} loadTerms={treeLoader({})} label="Category" required />,
    );

    expect(host.textContent).toContain("Category *");
  });

  it("applies the width and the extra class to the container", async () => {
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({})}
        width={320}
        className="custom-picker"
      />,
    );

    const container = host.querySelector<HTMLElement>(".custom-picker");
    expect(container).not.toBeNull();
    expect(container?.style.width).toBe("320px");
  });

  it("renders the placeholder while nothing is selected", async () => {
    const host = await mount(
      <TaxonomyPicker termSetId={SET} loadTerms={treeLoader({})} placeholder="Pick a term" />,
    );

    expect(host.textContent).toContain("Pick a term");
  });

  it("disables the trigger and the tags", async () => {
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({})}
        disabled
        selectedOptions={[
          {
            value: "alpha",
            id: "alpha",
            text: "Alpha",
            name: "Alpha",
            path: "Alpha",
            termSetId: SET,
          },
        ]}
      />,
    );

    expect(trigger(host).getAttribute("aria-disabled")).toBe("true");
    expect(host.querySelector("[data-term-tag]")).not.toBeNull();
    expect(host.querySelector("[data-term-tag]")?.tagName).toBe("SPAN");
  });

  it("renders the committed selection as tags showing the full path", async () => {
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({})}
        selectedOptions={[
          {
            value: "q1",
            id: "q1",
            text: "Q1",
            tagText: "Finance|Budget|Q1",
            name: "Q1",
            path: "Finance|Budget|Q1",
            termSetId: SET,
          },
        ]}
      />,
    );

    expect(host.querySelector("[data-term-tag]")?.textContent).toContain("Finance|Budget|Q1");
  });

  it("does not render the tree while the popover is closed", async () => {
    await mount(<TaxonomyPicker termSetId={SET} loadTerms={treeLoader({})} />);

    expect(rows()).toHaveLength(0);
  });

  it("does not request terms until the popover opens", async () => {
    const loadTerms = treeLoader({ root: ["Alpha"] });
    const host = await mount(<TaxonomyPicker termSetId={SET} loadTerms={loadTerms} />);

    expect(loadTerms).not.toHaveBeenCalled();

    await openPicker(host);

    expect(loadTerms).toHaveBeenCalledWith(SET, undefined, 0, 25);
  });

  it("honours pageSize when loading the root level", async () => {
    const loadTerms = treeLoader({ root: ["Alpha"] });
    const host = await mount(
      <TaxonomyPicker termSetId={SET} loadTerms={loadTerms} pageSize={10} />,
    );

    await openPicker(host);

    expect(loadTerms).toHaveBeenCalledWith(SET, undefined, 0, 10);
  });

  it("normalises a braced term set id before requesting terms", async () => {
    const loadTerms = treeLoader({ root: ["Alpha"] });
    const host = await mount(
      <TaxonomyPicker termSetId={`{${SET.toUpperCase()}}`} loadTerms={loadTerms} />,
    );

    await openPicker(host);

    expect(loadTerms).toHaveBeenCalledWith(SET, undefined, 0, 25);
  });

  it("renders the empty state with the custom message", async () => {
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({})}
        noResultsMessage="Nothing here"
      />,
    );

    await openPicker(host);

    expect(document.body.textContent).toContain("Nothing here");
  });

  it("commits the selection only after OK", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({ root: ["Alpha", "Beta"] })}
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    await select("Alpha");

    expect(onSelectionChange).not.toHaveBeenCalled();

    await clickButton("OK");

    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    expect(onSelectionChange.mock.calls[0][0]).toHaveLength(1);
    expect(onSelectionChange.mock.calls[0][0][0]).toMatchObject({
      id: "alpha",
      name: "Alpha",
      termSetId: SET,
    });
  });

  it("discards the draft selection on Cancel", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({ root: ["Alpha", "Beta"] })}
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    await select("Alpha");
    await clickButton("Cancel");

    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(host.querySelector("[data-term-tag]")).toBeNull();
  });

  it("fires onSelect with the PnP-compatible term shape", async () => {
    const onSelect = vi.fn();
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({ root: ["Alpha"] })}
        onSelect={onSelect}
      />,
    );

    await openPicker(host);
    await select("Alpha");
    await clickButton("OK");

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0][0]).toMatchObject({
      key: "alpha",
      id: "alpha",
      name: "Alpha",
      termSetId: SET,
    });
  });

  it("loads children of an expanded term", async () => {
    const loadTerms = treeLoader({ root: ["Finance"], finance: ["Budget"] }, 1);
    const host = await mount(<TaxonomyPicker termSetId={SET} loadTerms={loadTerms} />);

    await openPicker(host);

    const row = findRow("Finance");
    if (!row) throw new Error("Finance row was not rendered");

    const expander = row.querySelector<HTMLElement>('[aria-label*="xpand"]');
    if (!expander) throw new Error("Expander not found");

    await React.act(async () => {
      expander.click();
    });

    expect(loadTerms).toHaveBeenCalledWith(SET, "finance", 0, 25);
    expect(findRow("Budget")).toBeDefined();
  });

  it("removes a committed term when its tag is dismissed", async () => {
    const onSelectionChange = vi.fn();
    const host = await mount(
      <TaxonomyPicker
        termSetId={SET}
        loadTerms={treeLoader({})}
        onSelectionChange={onSelectionChange}
        selectedOptions={[
          {
            value: "alpha",
            id: "alpha",
            text: "Alpha",
            name: "Alpha",
            path: "Alpha",
            termSetId: SET,
          },
        ]}
      />,
    );

    const dismiss = host.querySelector<HTMLElement>('[data-term-tag] .fui-Tag__dismissIcon');
    if (!dismiss) throw new Error("Dismiss icon not found");

    await React.act(async () => {
      dismiss.click();
    });

    expect(onSelectionChange).toHaveBeenCalledWith([]);
  });

  it("shows the error state and retries the request", async () => {
    const loadTerms = vi
      .fn<LoadTerms>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValue(page(["Alpha"]));

    const host = await mount(
      <TaxonomyPicker termSetId={SET} loadTerms={loadTerms} errorMessage="Terms failed" />,
    );

    await openPicker(host);

    expect(document.body.textContent).toContain("Terms failed");

    await clickButton("Retry");

    expect(findRow("Alpha")).toBeDefined();
  });
});
