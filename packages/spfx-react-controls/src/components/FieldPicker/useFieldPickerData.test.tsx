// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IFieldPickerPage, IFieldPickerPageItem } from "./IFieldPickerPage";
import { useFieldPickerData } from "./useFieldPickerData";
import type { IUseFieldPickerDataOptions, IUseFieldPickerDataReturn } from "./useFieldPickerData";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function field(internalName: string): IFieldPickerPageItem {
  return {
    id: `id-${internalName}`,
    internalName,
    title: `Field ${internalName}`,
    typeAsString: "Text",
    hidden: false,
    readOnly: false,
  };
}

function page(names: string[], hasMore: boolean, consumedHits = names.length): IFieldPickerPage {
  return { fields: names.map(field), hasMore, consumedHits };
}

type LoadFields = (searchText: string, skip: number, top: number) => Promise<IFieldPickerPage>;

interface IHarness {
  current: IUseFieldPickerDataReturn | undefined;
  /** Re-renders the same probe component with new options. */
  update: (options: IUseFieldPickerDataOptions) => Promise<void>;
}

async function mountHook(options: IUseFieldPickerDataOptions): Promise<IHarness> {
  const harness: IHarness = {
    current: undefined,
    update: async () => undefined,
  };

  // The options live in a ref so the probe component identity stays stable
  // across updates; re-rendering a *different* component type would remount
  // the hook and reset its state.
  const optionsRef: { current: IUseFieldPickerDataOptions } = { current: options };

  const Probe: React.FunctionComponent = () => {
    harness.current = useFieldPickerData(optionsRef.current);
    return null;
  };

  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(<Probe />);
  });

  harness.update = async (next: IUseFieldPickerDataOptions) => {
    optionsRef.current = next;
    await React.act(async () => {
      root?.render(<Probe />);
    });
  };

  return harness;
}

function read(harness: IHarness): IUseFieldPickerDataReturn {
  if (!harness.current) throw new Error("hook did not render");
  return harness.current;
}

async function flush(ms = 5): Promise<void> {
  await React.act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

describe("useFieldPickerData", () => {
  it("does not fetch on mount", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields });

    expect(loadFields).not.toHaveBeenCalled();
    expect(read(harness).fields).toEqual([]);
    expect(read(harness).isLoading).toBe(false);
  });

  it("loads the first page on ensureLoaded without search text", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(1);
    expect(loadFields).toHaveBeenCalledWith("", 0, 25);
    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a", "b"]);
    expect(read(harness).hasMore).toBe(false);
  });

  it("reports loading while the first page is in flight", async () => {
    let resolvePage: ((value: IFieldPickerPage) => void) | undefined;
    const loadFields = vi.fn<LoadFields>().mockImplementation(
      () =>
        new Promise<IFieldPickerPage>((resolve) => {
          resolvePage = resolve;
        }),
    );
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    expect(read(harness).isLoading).toBe(true);

    await React.act(async () => resolvePage?.(page(["a"], false)));
    await flush();
    expect(read(harness).isLoading).toBe(false);
  });

  it("does not refetch when ensureLoaded is called again with results loaded", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(1);
  });

  it("does not start a second request while one is in flight", async () => {
    let resolvePage: ((value: IFieldPickerPage) => void) | undefined;
    const loadFields = vi.fn<LoadFields>().mockImplementation(
      () =>
        new Promise<IFieldPickerPage>((resolve) => {
          resolvePage = resolve;
        }),
    );
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => read(harness).ensureLoaded());

    expect(loadFields).toHaveBeenCalledTimes(1);
    await React.act(async () => resolvePage?.(page(["a"], false)));
    await flush();
  });

  it("appends the next page with the correct offset", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["c"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(read(harness).hasMore).toBe(true);

    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(loadFields).toHaveBeenNthCalledWith(2, "", 2, 25);
    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a", "b", "c"]);
    expect(read(harness).hasMore).toBe(false);
  });

  it("advances the offset by consumed hits, not by the filtered count", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a"], true, 25))
      .mockResolvedValueOnce(page(["b"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(loadFields).toHaveBeenNthCalledWith(2, "", 25, 25);
  });

  it("stops paginating when a page consumes no rows", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page([], true, 0))
      .mockResolvedValue(page(["never"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(1);
    expect(read(harness).hasMore).toBe(false);
  });

  it("hops over empty pages until something is displayable", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page([], true, 25))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(2);
    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a"]);
  });

  it("bounds the number of consecutive empty page hops", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page([], true, 25));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFields.mock.calls.length).toBeLessThanOrEqual(6);
  });

  it("de-duplicates fields across pages", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["b", "c"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a", "b", "c"]);
  });

  it("does not load more when no further pages exist", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(1);
  });

  it("resets pagination and reloads when the search text changes", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["match"], false));
    const harness = await mountHook({ loadFields, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    await React.act(async () => read(harness).setSearchText("match"));
    await flush(20);

    expect(loadFields).toHaveBeenLastCalledWith("match", 0, 25);
    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["match"]);
    expect(read(harness).query).toBe("match");
  });

  it("restores discovery when the search is cleared", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a"], false))
      .mockResolvedValueOnce(page(["match"], false))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mountHook({ loadFields, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).setSearchText("match"));
    await flush(20);
    await React.act(async () => read(harness).setSearchText(""));
    await flush(20);

    expect(loadFields).toHaveBeenLastCalledWith("", 0, 25);
    expect(read(harness).query).toBe("");
  });

  it("ignores a search that resolves to the current query", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).setSearchText("   "));
    await flush(20);

    expect(loadFields).toHaveBeenCalledTimes(1);
  });

  it("debounces rapid search input", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields, searchDebounceMs: 30 });

    await React.act(async () => read(harness).setSearchText("a"));
    await React.act(async () => read(harness).setSearchText("ab"));
    await React.act(async () => read(harness).setSearchText("abc"));
    await flush(60);

    expect(loadFields).toHaveBeenCalledTimes(1);
    expect(loadFields).toHaveBeenCalledWith("abc", 0, 25);
  });

  it("discards a stale response that resolves after a newer query", async () => {
    const resolvers: ((value: IFieldPickerPage) => void)[] = [];
    const loadFields = vi.fn<LoadFields>().mockImplementation(
      () =>
        new Promise<IFieldPickerPage>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    const harness = await mountHook({ loadFields, searchDebounceMs: 0 });

    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => read(harness).setSearchText("new"));
    await flush(20);

    expect(resolvers).toHaveLength(2);

    // The newer request resolves first, then the stale one arrives late.
    await React.act(async () => resolvers[1](page(["new"], false)));
    await flush();
    await React.act(async () => resolvers[0](page(["stale"], false)));
    await flush();

    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["new"]);
  });

  it("surfaces an error and clears the results", async () => {
    const loadFields = vi.fn<LoadFields>().mockRejectedValue(new Error("boom"));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(read(harness).error).toBe("Unable to load fields. Please try again.");
    expect(read(harness).fields).toEqual([]);
    expect(read(harness).isLoading).toBe(false);
  });

  it("retries after a failure", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(read(harness).error).toBeDefined();

    await React.act(async () => read(harness).retry());
    await flush();

    expect(read(harness).error).toBeUndefined();
    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a"]);
  });

  it("keeps existing results when appending a page fails", async () => {
    const loadFields = vi
      .fn<LoadFields>()
      .mockResolvedValueOnce(page(["a"], true))
      .mockRejectedValueOnce(new Error("boom"));
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    await React.act(async () => read(harness).loadMore());
    await flush();

    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a"]);
    expect(read(harness).error).toBeDefined();
  });

  it("reloads when refreshToggle changes", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields, refreshToggle: false });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(loadFields).toHaveBeenCalledTimes(1);

    await harness.update({ loadFields, refreshToggle: true });
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(2);
  });

  it("does not fetch when refreshToggle is undefined on mount", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    await mountHook({ loadFields });
    await flush();

    expect(loadFields).not.toHaveBeenCalled();
  });

  it("ignores a response that arrives after unmount", async () => {
    let resolvePage: ((value: IFieldPickerPage) => void) | undefined;
    const loadFields = vi.fn<LoadFields>().mockImplementation(
      () =>
        new Promise<IFieldPickerPage>((resolve) => {
          resolvePage = resolve;
        }),
    );
    const harness = await mountHook({ loadFields });

    await React.act(async () => read(harness).ensureLoaded());
    await React.act(async () => root?.unmount());
    root = undefined;

    await React.act(async () => resolvePage?.(page(["a"], false)));
    await flush();

    expect(read(harness).fields).toEqual([]);
  });

  it("passes the configured page size to the loader", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields, pageSize: 10 });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFields).toHaveBeenCalledWith("", 0, 10);
  });

  it("discards loaded fields when the list id changes", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a", "b"], false));
    const harness = await mountHook({ loadFields, listId: "list-1" });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a", "b"]);

    await harness.update({ loadFields, listId: "list-2" });

    expect(read(harness).fields).toEqual([]);
    expect(read(harness).hasMore).toBe(false);
    expect(read(harness).isLoading).toBe(false);
  });

  it("reloads the first page for the new list id after a change", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields, listId: "list-1" });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(loadFields).toHaveBeenCalledTimes(1);

    await harness.update({ loadFields, listId: "list-2" });
    await React.act(async () => read(harness).ensureLoaded());
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(2);
    expect(read(harness).fields.map((item) => item.internalName)).toEqual(["a"]);
  });

  it("does not fetch when the list id changes without focus", async () => {
    const loadFields = vi.fn<LoadFields>().mockResolvedValue(page(["a"], false));
    const harness = await mountHook({ loadFields, listId: "list-1" });

    await React.act(async () => read(harness).ensureLoaded());
    await flush();
    expect(loadFields).toHaveBeenCalledTimes(1);

    await harness.update({ loadFields, listId: "list-2" });
    await flush();

    expect(loadFields).toHaveBeenCalledTimes(1);
  });
});
