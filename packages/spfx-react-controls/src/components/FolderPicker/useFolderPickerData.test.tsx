// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IFolderPickerPage, IFolderPickerPageItem } from "./IFolderPickerPage";
import { useFolderPickerData } from "./useFolderPickerData";
import type { IUseFolderPickerDataOptions, IUseFolderPickerDataReturn } from "./useFolderPickerData";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const ROOT = "/sites/intranet/Shared Documents";

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function folder(name: string): IFolderPickerPageItem {
  return { id: `${ROOT}/${name}`, name, serverRelativeUrl: `${ROOT}/${name}` };
}

function page(names: string[], hasMore: boolean, consumedHits = names.length): IFolderPickerPage {
  return { folders: names.map(folder), hasMore, consumedHits };
}

type LoadFolders = (
  searchText: string,
  skip: number,
  top: number,
  folderServerRelativeUrl: string,
) => Promise<IFolderPickerPage>;

interface IHarness {
  current: IUseFolderPickerDataReturn | undefined;
}

async function mountHook(options: IUseFolderPickerDataOptions): Promise<IHarness> {
  const harness: IHarness = { current: undefined };

  const Probe: React.FunctionComponent = () => {
    harness.current = useFolderPickerData(options);
    return null;
  };

  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<Probe />);
  });
  return harness;
}

function read(harness: IHarness): IUseFolderPickerDataReturn {
  if (!harness.current) throw new Error("hook did not render");
  return harness.current;
}

async function flush(ms = 5): Promise<void> {
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

describe("useFolderPickerData", () => {
  it("does not fetch on mount", async () => {
    const loadFolders = vi.fn<LoadFolders>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    expect(loadFolders).not.toHaveBeenCalled();
    expect(read(harness).folders).toEqual([]);
    expect(read(harness).isLoading).toBe(false);
  });

  it("loads the first page on ensureLoaded", async () => {
    const loadFolders = vi.fn<LoadFolders>().mockResolvedValue(page(["a", "b"], true));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFolders).toHaveBeenCalledWith("", 0, 25, ROOT);
    expect(read(harness).folders.map((item) => item.name)).toEqual(["a", "b"]);
    expect(read(harness).hasMore).toBe(true);
  });

  it("does not refetch when ensureLoaded runs again with results loaded", async () => {
    const loadFolders = vi.fn<LoadFolders>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFolders).toHaveBeenCalledTimes(1);
  });

  it("appends the next page with the correct offset", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(loadFolders).toHaveBeenNthCalledWith(2, "", 1, 25, ROOT);
    expect(read(harness).folders.map((item) => item.name)).toEqual(["a", "b"]);
    expect(read(harness).hasMore).toBe(false);
  });

  it("ignores loadMore when no more pages are available", async () => {
    const loadFolders = vi.fn<LoadFolders>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(loadFolders).toHaveBeenCalledTimes(1);
  });

  it("de-duplicates folders across pages", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["b", "c"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(read(harness).folders.map((item) => item.name)).toEqual(["a", "b", "c"]);
  });

  it("debounces the search and resets pagination", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["rep"], false));
    const harness = await mountHook({
      loadFolders,
      rootFolderServerRelativeUrl: ROOT,
      searchDebounceMs: 0,
    });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).setSearchText("rep"));
    await flush(20);

    expect(loadFolders).toHaveBeenLastCalledWith("rep", 0, 25, ROOT);
    expect(read(harness).query).toBe("rep");
    expect(read(harness).folders.map((item) => item.name)).toEqual(["rep"]);
  });

  it("ignores a stale response from a superseded query", async () => {
    let resolveFirst: ((value: IFolderPickerPage) => void) | undefined;
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockImplementationOnce(
        () =>
          new Promise<IFolderPickerPage>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockResolvedValueOnce(page(["rep"], false));
    const harness = await mountHook({
      loadFolders,
      rootFolderServerRelativeUrl: ROOT,
      searchDebounceMs: 0,
    });

    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => read(harness).setSearchText("rep"));
    await flush(20);

    await React.act(async () => {
      resolveFirst?.(page(["stale"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(read(harness).folders.map((item) => item.name)).toEqual(["rep"]);
  });

  it("surfaces an error and recovers on retry", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockRejectedValueOnce(new Error("rest down"))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(read(harness).error).toBeTruthy();
    expect(read(harness).folders).toEqual([]);

    await React.act(async () => read(harness).retry());
    await flush();
    expect(read(harness).error).toBeUndefined();
    expect(read(harness).folders.map((item) => item.name)).toEqual(["a"]);
  });

  it("navigates into a folder and reloads that level", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockResolvedValueOnce(page(["a"], false))
      .mockResolvedValueOnce(page(["nested"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).navigateTo(`${ROOT}/a`));
    await flush();

    expect(loadFolders).toHaveBeenLastCalledWith("", 0, 25, `${ROOT}/a`);
    expect(read(harness).currentFolderServerRelativeUrl).toBe(`${ROOT}/a`);
    expect(read(harness).folders.map((item) => item.name)).toEqual(["nested"]);
  });

  it("goes up to the parent folder but never above the root", async () => {
    const loadFolders = vi.fn<LoadFolders>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({
      loadFolders,
      rootFolderServerRelativeUrl: ROOT,
      initialFolderServerRelativeUrl: `${ROOT}/a/b`,
    });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).goUp());
    await flush();

    expect(read(harness).currentFolderServerRelativeUrl).toBe(`${ROOT}/a`);

    await React.act(async () => read(harness).goUp());
    await flush();
    expect(read(harness).currentFolderServerRelativeUrl).toBe(ROOT);

    await React.act(async () => read(harness).goUp());
    await flush();
    expect(read(harness).currentFolderServerRelativeUrl).toBe(ROOT);
  });

  it("stops paginating when a page consumes no rows", async () => {
    const loadFolders = vi
      .fn<LoadFolders>()
      .mockResolvedValueOnce({ folders: [], hasMore: true, consumedHits: 0 });
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFolders).toHaveBeenCalledTimes(1);
    expect(read(harness).hasMore).toBe(false);
  });

  it("refreshes the current level on demand", async () => {
    const loadFolders = vi.fn<LoadFolders>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFolders, rootFolderServerRelativeUrl: ROOT });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).refresh());
    await flush();

    expect(loadFolders).toHaveBeenCalledTimes(2);
  });
});
