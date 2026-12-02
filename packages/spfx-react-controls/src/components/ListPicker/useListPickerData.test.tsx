// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IListPickerPage, IListPickerPageItem } from "./IListPickerPage";
import { useListPickerData } from "./useListPickerData";
import type { IUseListPickerDataOptions, IUseListPickerDataReturn } from "./useListPickerData";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function list(id: string): IListPickerPageItem {
  return { id, title: `List ${id}`, baseTemplate: 100 };
}

function page(ids: string[], hasMore: boolean, consumedHits = ids.length): IListPickerPage {
  return { lists: ids.map(list), hasMore, consumedHits };
}

type LoadLists = (searchText: string, skip: number, top: number) => Promise<IListPickerPage>;

interface IHarness {
  current: IUseListPickerDataReturn | undefined;
}

async function mountHook(options: IUseListPickerDataOptions): Promise<IHarness> {
  const harness: IHarness = { current: undefined };

  const Probe: React.FunctionComponent = () => {
    harness.current = useListPickerData(options);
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

function read(harness: IHarness): IUseListPickerDataReturn {
  if (!harness.current) throw new Error("hook did not render");
  return harness.current;
}

async function flush(ms = 5): Promise<void> {
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

describe("useListPickerData", () => {
  it("does not fetch on mount", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadLists });

    expect(loadLists).not.toHaveBeenCalled();
    expect(read(harness).lists).toEqual([]);
    expect(read(harness).isLoading).toBe(false);
  });

  it("loads the first page on ensureLoaded", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a", "b"], true));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadLists).toHaveBeenCalledWith("", 0, 25);
    expect(read(harness).lists.map((item) => item.id)).toEqual(["a", "b"]);
    expect(read(harness).hasMore).toBe(true);
  });

  it("does not fetch again when ensureLoaded is called repeatedly", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadLists).toHaveBeenCalledTimes(1);
  });

  it("appends the next page using the consumed offset", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(loadLists).toHaveBeenNthCalledWith(2, "", 1, 25);
    expect(read(harness).lists.map((item) => item.id)).toEqual(["a", "b"]);
    expect(read(harness).hasMore).toBe(false);
  });

  it("advances the offset by consumedHits, not by the filtered count", async () => {
    // The first page returns 3 raw rows but only 1 survives filtering.
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], true, 3))
      .mockResolvedValueOnce(page(["b"], false));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(loadLists).toHaveBeenNthCalledWith(2, "", 3, 25);
  });

  it("stops paginating when a page consumes no rows", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page([], true, 0))
      .mockResolvedValue(page(["b"], false));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadLists).toHaveBeenCalledTimes(1);
    expect(read(harness).hasMore).toBe(false);
  });

  it("skips over empty pages until something is displayable", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page([], true, 25))
      .mockResolvedValueOnce(page(["b"], false, 25));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadLists).toHaveBeenCalledTimes(2);
    expect(loadLists).toHaveBeenNthCalledWith(2, "", 25, 25);
    expect(read(harness).lists.map((item) => item.id)).toEqual(["b"]);
  });

  it("bounds the number of consecutive empty page hops", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page([], true, 25));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    // 1 initial request + MAX_EMPTY_PAGE_HOPS (5) follow-ups.
    expect(loadLists).toHaveBeenCalledTimes(6);
  });

  it("de-duplicates lists across pages", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["b", "c"], false));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(read(harness).lists.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("does not request the same page twice while a request is in flight", async () => {
    let resolveFirst: ((value: IListPickerPage) => void) | undefined;
    const loadLists = vi.fn<LoadLists>().mockImplementation(
      () =>
        new Promise<IListPickerPage>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => read(harness).loadMore());

    expect(loadLists).toHaveBeenCalledTimes(1);

    await React.act(async () => {
      resolveFirst?.(page(["a"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
  });

  it("resets pagination and reloads when the search text changes", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockResolvedValueOnce(page(["b"], false));
    const harness = await mountHook({ loadLists, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    await React.act(async () => read(harness).setSearchText("docs"));
    await flush(20);

    expect(loadLists).toHaveBeenLastCalledWith("docs", 0, 25);
    expect(read(harness).query).toBe("docs");
    expect(read(harness).lists.map((item) => item.id)).toEqual(["b"]);
  });

  it("restores discovery when the search is cleared", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], false))
      .mockResolvedValueOnce(page(["b"], false))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mountHook({ loadLists, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).setSearchText("docs"));
    await flush(20);
    await React.act(async () => read(harness).setSearchText(""));
    await flush(20);

    expect(loadLists).toHaveBeenLastCalledWith("", 0, 25);
    expect(read(harness).query).toBe("");
  });

  it("ignores a search that resolves to the current query", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadLists, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).setSearchText("   "));
    await flush(20);

    expect(loadLists).toHaveBeenCalledTimes(1);
  });

  it("debounces rapid search input into a single request", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadLists, searchDebounceMs: 30 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    await React.act(async () => {
      read(harness).setSearchText("d");
      read(harness).setSearchText("do");
      read(harness).setSearchText("doc");
    });
    await flush(60);

    expect(loadLists).toHaveBeenCalledTimes(2);
    expect(loadLists).toHaveBeenLastCalledWith("doc", 0, 25);
  });

  it("discards a stale response that resolves after a newer query", async () => {
    const resolvers: ((value: IListPickerPage) => void)[] = [];
    const loadLists = vi.fn<LoadLists>().mockImplementation(
      () =>
        new Promise<IListPickerPage>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    const harness = await mountHook({ loadLists, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => read(harness).setSearchText("docs"));
    await flush(20);

    expect(resolvers).toHaveLength(2);

    // Resolve the newer request first, then the stale one.
    await React.act(async () => {
      resolvers[1](page(["new"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    await React.act(async () => {
      resolvers[0](page(["stale"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(read(harness).lists.map((item) => item.id)).toEqual(["new"]);
  });

  it("surfaces an error and clears the list", async () => {
    const loadLists = vi.fn<LoadLists>().mockRejectedValue(new Error("boom"));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(read(harness).error).toBe("Unable to load lists. Please try again.");
    expect(read(harness).lists).toEqual([]);
    expect(read(harness).hasMore).toBe(false);
    expect(read(harness).isLoading).toBe(false);
  });

  it("retries the failed request", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(read(harness).error).toBeDefined();

    await React.act(async () => read(harness).retry());
    await flush();

    expect(read(harness).error).toBeUndefined();
    expect(read(harness).lists.map((item) => item.id)).toEqual(["a"]);
  });

  it("keeps the loaded pages when a subsequent page fails", async () => {
    const loadLists = vi
      .fn<LoadLists>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockRejectedValueOnce(new Error("boom"));
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(read(harness).lists.map((item) => item.id)).toEqual(["a"]);
    expect(read(harness).error).toBeDefined();
  });

  it("reloads the first page when refreshToggle changes", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    const harness: IHarness = { current: undefined };

    const Probe: React.FunctionComponent<{ refreshToggle: boolean }> = ({ refreshToggle }) => {
      harness.current = useListPickerData({ loadLists, refreshToggle });
      return null;
    };

    const host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await React.act(async () => {
      root?.render(<Probe refreshToggle={false} />);
    });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(loadLists).toHaveBeenCalledTimes(1);

    await React.act(async () => {
      root?.render(<Probe refreshToggle />);
    });
    await flush();

    expect(loadLists).toHaveBeenCalledTimes(2);
    expect(loadLists).toHaveBeenLastCalledWith("", 0, 25);
  });

  it("does not fetch on mount when refreshToggle is provided", async () => {
    const loadLists = vi.fn<LoadLists>().mockResolvedValue(page(["a"], false));
    await mountHook({ loadLists, refreshToggle: true });

    expect(loadLists).not.toHaveBeenCalled();
  });

  it("does not update state after unmount", async () => {
    let resolveFirst: ((value: IListPickerPage) => void) | undefined;
    const loadLists = vi.fn<LoadLists>().mockImplementation(
      () =>
        new Promise<IListPickerPage>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    const harness = await mountHook({ loadLists });

    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => root?.unmount());
    root = undefined;

    await React.act(async () => {
      resolveFirst?.(page(["a"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(harness.current?.lists).toEqual([]);
  });

  it("throws a helpful error when no SPFx context is available", async () => {
    const harness = await mountHook({});

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(read(harness).error).toBe("Unable to load lists. Please try again.");
  });
});
