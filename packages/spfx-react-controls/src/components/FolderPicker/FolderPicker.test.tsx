// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FolderPicker } from "./FolderPicker";
import type { IFolderPickerOption } from "./IFolderPickerOption";
import type { IFolderPickerPage, IFolderPickerPageItem } from "./IFolderPickerPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const ROOT = "/sites/intranet/Shared Documents";

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function folder(parent: string, name: string): IFolderPickerPageItem {
  return {
    id: `${parent}/${name}`,
    name,
    serverRelativeUrl: `${parent}/${name}`,
    itemCount: 3,
  };
}

function page(parent: string, names: string[]): IFolderPickerPage {
  return {
    folders: names.map((name) => folder(parent, name)),
    hasMore: false,
    consumedHits: names.length,
  };
}

type LoadFolders = (
  searchText: string,
  skip: number,
  top: number,
  folderServerRelativeUrl: string,
) => Promise<IFolderPickerPage>;

function treeLoader(levels: Record<string, string[]>): ReturnType<typeof vi.fn<LoadFolders>> {
  return vi.fn<LoadFolders>().mockImplementation(async (_search, _skip, _top, parent) =>
    page(parent, levels[parent] ?? []),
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

function bodyText(): string {
  return document.body.textContent ?? "";
}

const rootFolder = { Name: "Shared Documents", ServerRelativeUrl: ROOT };

describe("FolderPicker", () => {
  it("renders the label and marks it required", async () => {
    const host = await mount(
      <FolderPicker rootFolder={rootFolder} loadFolders={treeLoader({})} label="Folder" required />,
    );

    expect(host.textContent).toContain("Folder *");
  });

  it("applies the width and the extra class to the container", async () => {
    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={treeLoader({})}
        width={320}
        className="custom-picker"
      />,
    );

    const container = host.querySelector<HTMLElement>(".custom-picker");
    expect(container).not.toBeNull();
    expect(container?.style.width).toBe("320px");
  });

  it("disables the trigger and the tags", async () => {
    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={treeLoader({})}
        disabled
        selectedOptions={[
          {
            value: `${ROOT}/Alpha`,
            id: `${ROOT}/Alpha`,
            text: "Alpha",
            name: "Alpha",
            serverRelativeUrl: `${ROOT}/Alpha`,
          },
        ]}
      />,
    );

    expect(trigger(host).getAttribute("aria-disabled")).toBe("true");
    // A disabled picker renders the tag without a dismiss affordance.
    expect(host.querySelector("[data-folder-tag]")).not.toBeNull();
    expect(host.querySelector("[data-folder-tag]")?.tagName).toBe("SPAN");
  });

  it("renders the committed selection as tags showing the full path", async () => {
    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={treeLoader({})}
        selectedOptions={[
          {
            value: `${ROOT}/Alpha`,
            id: `${ROOT}/Alpha`,
            text: "Alpha",
            tagText: `${ROOT}/Alpha`,
            name: "Alpha",
            serverRelativeUrl: `${ROOT}/Alpha`,
          },
        ]}
      />,
    );

    expect(host.querySelector("[data-folder-tag]")?.textContent).toContain(`${ROOT}/Alpha`);
  });

  it("does not render the tree while the popover is closed", async () => {
    await mount(<FolderPicker rootFolder={rootFolder} loadFolders={treeLoader({})} />);

    expect(rows()).toHaveLength(0);
  });

  it("honours pageSize when loading the root level", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha"] });
    const host = await mount(
      <FolderPicker rootFolder={rootFolder} loadFolders={loadFolders} pageSize={10} />,
    );

    await openPicker(host);

    expect(loadFolders).toHaveBeenCalledWith("", 0, 10, ROOT);
  });

  it("renders the empty state with the custom message", async () => {
    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={treeLoader({})}
        noResultsMessage="No folders found"
      />,
    );

    await openPicker(host);

    expect(bodyText()).toContain("No folders found");
  });

  it("renders the custom error and retry messages", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockRejectedValueOnce(new Error("rest down"))
      .mockImplementation(async (_search, _skip, _top, parent) => page(parent, ["Alpha"]));

    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={loadFolders}
        errorMessage="Folders failed"
        retryMessage="Try again"
      />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Folders failed");

    await clickButton("Try again");
    expect(findRow("Alpha")).toBeDefined();
  });

  it("expands the folders listed in defaultExpandedValues", async () => {
    const loadFolders = treeLoader({
      [ROOT]: ["Alpha"],
      [`${ROOT}/Alpha`]: ["Alpha One"],
    });

    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={loadFolders}
        defaultExpandedValues={[`${ROOT}/Alpha`]}
      />,
    );

    await openPicker(host);

    expect(loadFolders).toHaveBeenCalledWith("", 0, 25, `${ROOT}/Alpha`);
    expect(findRow("Alpha One")).toBeDefined();
  });

  it("reports expansion changes when the host controls them", async () => {
    const loadFolders = treeLoader({
      [ROOT]: ["Alpha"],
      [`${ROOT}/Alpha`]: ["Alpha One"],
    });
    const onExpandedChange = vi.fn<(values: string[]) => void>();

    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={loadFolders}
        expandedValues={[]}
        onExpandedChange={onExpandedChange}
      />,
    );

    await openPicker(host);

    const chevron = findRow("Alpha")?.querySelector<HTMLButtonElement>("button[aria-expanded]");
    if (!chevron) throw new Error("Expand toggle not found");
    await React.act(async () => {
      chevron.click();
    });

    expect(onExpandedChange).toHaveBeenCalledWith([`${ROOT}/Alpha`]);
    // Controlled: the host did not update the prop, so the node stays collapsed.
    expect(findRow("Alpha One")).toBeUndefined();
  });

  it("applies treeIndentSize to nested rows", async () => {
    const loadFolders = treeLoader({
      [ROOT]: ["Alpha"],
      [`${ROOT}/Alpha`]: ["Alpha One"],
    });

    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={loadFolders}
        treeIndentSize={36}
        defaultExpandedValues={[`${ROOT}/Alpha`]}
      />,
    );

    await openPicker(host);

    const child = findRow("Alpha One");
    if (!child) throw new Error("Child row not rendered");
    expect(rowContent(child).style.paddingLeft).toBe("36px");
  });

  it("keeps the committed selection resolvable after the tree unmounts", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha"] });
    const onSelectionChange = vi.fn<(options: IFolderPickerOption[]) => void>();
    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={loadFolders}
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    await select("Alpha");
    await clickButton("OK");

    expect(rows()).toHaveLength(0);
    expect(host.querySelector("[data-folder-tag]")?.textContent).toContain(`${ROOT}/Alpha`);
  });
});
