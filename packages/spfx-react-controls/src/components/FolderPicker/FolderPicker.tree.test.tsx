// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FolderPicker } from "./FolderPicker";
import type { IFolderPickerOption } from "./IFolderPickerOption";
import type { IFolderPickerPage, IFolderPickerPageItem } from "./IFolderPickerPage";
import { useFolderPickerTree, type IUseFolderPickerTreeReturn } from "./useFolderPickerTree";
import { SPFxContext } from "../../spfx/SPFxContext";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const ROOT = "/sites/intranet/Shared Documents";
const WEB = "https://contoso.sharepoint.com/sites/intranet";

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
    itemCount: 2,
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

/** Builds a `loadFolders` mock backed by a parent → children map. */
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

/** The clickable trigger that opens the folder tree popover. */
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

/** Clicks the expand toggle of the tree row whose label is `text`. */
async function toggle(text: string): Promise<void> {
  const row = findRow(text);
  if (!row) throw new Error(`Row "${text}" was not rendered`);

  const chevron = row.querySelector<HTMLButtonElement>("button[aria-expanded]");
  if (!chevron) throw new Error(`Row "${text}" has no expand toggle`);

  await React.act(async () => {
    chevron.click();
  });
}

async function select(text: string): Promise<void> {
  const row = findRow(text);
  if (!row) throw new Error(`Row "${text}" was not rendered`);
  await React.act(async () => {
    rowContent(row).click();
  });
}

function buttonByText(text: string): HTMLButtonElement {
  const button = Array.from(document.body.querySelectorAll<HTMLButtonElement>("button")).find(
    (candidate) => candidate.textContent?.trim() === text,
  );
  if (!button) throw new Error(`Button "${text}" was not rendered`);
  return button;
}

async function clickButton(text: string): Promise<void> {
  await React.act(async () => {
    buttonByText(text).click();
  });
}

/** Text of the tags currently rendered in the trigger. */
function tagTexts(host: HTMLElement): string[] {
  return Array.from(host.querySelectorAll<HTMLElement>("[data-folder-tag]")).map(
    (tag) => tag.textContent?.trim() ?? "",
  );
}

const rootFolder = { Name: "Shared Documents", ServerRelativeUrl: ROOT };

describe("FolderPicker", () => {
  it("shows the placeholder and does not load folders until opened", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
    const host = await mount(
      <FolderPicker rootFolder={rootFolder} loadFolders={loadFolders} placeholder="Pick a folder" />,
    );

    expect(host.textContent).toContain("Pick a folder");
    expect(loadFolders).not.toHaveBeenCalled();
    expect(rows()).toHaveLength(0);
  });

  it("loads the root level when opened", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
    const host = await mount(<FolderPicker rootFolder={rootFolder} loadFolders={loadFolders} />);

    await openPicker(host);

    expect(loadFolders).toHaveBeenCalledWith("", 0, 25, ROOT);
    expect(findRow("Alpha")).toBeDefined();
    expect(findRow("Beta")).toBeDefined();
  });

  it("resolves the web URL from the SPFx provider for standalone tree data", async () => {
    const get = vi.fn(async (_url: string) => ({
      ok: true,
      status: 200,
      statusText: "OK",
      json: async () => ({
        value: [
          {
            Name: "Alpha",
            ServerRelativeUrl: `${ROOT}/Alpha`,
            ItemCount: 2,
          },
        ],
      }),
    }));
    const context = {
      pageContext: {
        web: {
          absoluteUrl: WEB,
          serverRelativeUrl: "/",
        },
      },
      spHttpClient: { get },
    } as unknown as BaseComponentContext;
    let treeData: IUseFolderPickerTreeReturn | undefined;

    const Probe: React.FC = () => {
      treeData = useFolderPickerTree({ rootFolderServerRelativeUrl: "/" });
      return null;
    };

    await mount(
      <SPFxContext.Provider value={context}>
        <Probe />
      </SPFxContext.Provider>,
    );
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(get).toHaveBeenCalledTimes(1);
    expect(get.mock.calls[0][0]).toContain(
      `${WEB}/_api/web/GetFolderByServerRelativeUrl('/')/Folders`,
    );
    expect(treeData?.nodes.map((node) => node.text)).toEqual(["Alpha"]);
  });

  it("does not commit the selection until OK is pressed", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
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

    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(tagTexts(host)).toHaveLength(0);

    await clickButton("OK");

    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    expect(onSelectionChange.mock.calls[0][0].map((option) => option.value)).toEqual([
      `${ROOT}/Alpha`,
    ]);
    expect(tagTexts(host)).toEqual([`${ROOT}/Alpha`]);
  });

  it("discards the draft selection on Cancel", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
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
    await clickButton("Cancel");

    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(tagTexts(host)).toHaveLength(0);
    expect(rows()).toHaveLength(0);
  });

  it("reopens with the committed selection already checked", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
    const host = await mount(<FolderPicker rootFolder={rootFolder} loadFolders={loadFolders} />);

    await openPicker(host);
    await select("Alpha");
    await clickButton("OK");

    await openPicker(host);

    expect(findRow("Alpha")?.getAttribute("aria-selected")).toBe("true");
    expect(findRow("Beta")?.getAttribute("aria-selected")).toBe("false");
  });

  it("keeps the committed selection when a reopened draft is cancelled", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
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

    await openPicker(host);
    await select("Beta");
    await clickButton("Cancel");

    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    expect(tagTexts(host)).toEqual([`${ROOT}/Alpha`]);
  });

  it("loads only the expanded node's children", async () => {
    const loadFolders = treeLoader({
      [ROOT]: ["Alpha", "Beta"],
      [`${ROOT}/Alpha`]: ["Alpha One"],
    });
    const host = await mount(<FolderPicker rootFolder={rootFolder} loadFolders={loadFolders} />);

    await openPicker(host);
    expect(rows()).toHaveLength(2);

    await toggle("Alpha");

    expect(loadFolders).toHaveBeenCalledWith("", 0, 25, `${ROOT}/Alpha`);
    expect(loadFolders).toHaveBeenCalledTimes(2);
    expect(rows()).toHaveLength(3);
    expect(findRow("Alpha One")).toBeDefined();
  });

  it("replaces the selection in single mode", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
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
    await select("Beta");
    await clickButton("OK");

    expect(onSelectionChange.mock.calls[0][0].map((option) => option.value)).toEqual([
      `${ROOT}/Beta`,
    ]);
  });

  it("accumulates the selection in multiple mode", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
    const onSelectionChange = vi.fn<(options: IFolderPickerOption[]) => void>();
    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={loadFolders}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    await select("Alpha");
    await select("Beta");
    await clickButton("OK");

    expect(onSelectionChange.mock.calls[0][0].map((option) => option.value)).toEqual([
      `${ROOT}/Alpha`,
      `${ROOT}/Beta`,
    ]);
    expect(tagTexts(host)).toEqual([`${ROOT}/Alpha`, `${ROOT}/Beta`]);
  });

  it("fires onSelect with the PnP folder shape", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha"] });
    const onSelect = vi.fn<(folder: { ServerRelativeUrl: string }) => void>();
    const host = await mount(
      <FolderPicker rootFolder={rootFolder} loadFolders={loadFolders} onSelect={onSelect} />,
    );

    await openPicker(host);
    await select("Alpha");
    await clickButton("OK");

    expect(onSelect).toHaveBeenCalledWith({
      Name: "Alpha",
      ServerRelativeUrl: `${ROOT}/Alpha`,
    });
  });

  it("removes a folder when its tag is dismissed", async () => {
    const loadFolders = treeLoader({ [ROOT]: ["Alpha", "Beta"] });
    const onSelectionChange = vi.fn<(options: IFolderPickerOption[]) => void>();
    const host = await mount(
      <FolderPicker
        rootFolder={rootFolder}
        loadFolders={loadFolders}
        selectionMode="multiple"
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    await select("Alpha");
    await select("Beta");
    await clickButton("OK");

    // A dismissible Tag is itself the dismiss button.
    const tag = host.querySelector<HTMLElement>("[data-folder-tag]");
    if (!tag) throw new Error("Tag not found");
    await React.act(async () => {
      tag.click();
    });

    expect(onSelectionChange).toHaveBeenCalledTimes(2);
    expect(onSelectionChange.mock.calls[1][0].map((option) => option.value)).toEqual([
      `${ROOT}/Beta`,
    ]);
  });

  it("shows the error message and retries the root page", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockImplementation(async (_search, _skip, _top, parent) => page(parent, ["Alpha"]));

    const host = await mount(<FolderPicker rootFolder={rootFolder} loadFolders={loadFolders} />);

    await openPicker(host);
    expect(document.body.textContent).toContain("boom");

    await clickButton("Retry");

    expect(findRow("Alpha")).toBeDefined();
  });
});
