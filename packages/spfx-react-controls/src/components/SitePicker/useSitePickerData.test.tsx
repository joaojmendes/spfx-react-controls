// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ISiteSearchPage, ISiteSearchPageItem } from "./ISiteSearchPage";
import { useSitePickerData, type IUseSitePickerDataReturn } from "./useSitePickerData";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function site(id: string): ISiteSearchPageItem {
  return {
    id,
    displayName: `Site ${id}`,
    webUrl: `https://contoso.sharepoint.com/sites/${id}`,
  };
}

function page(ids: string[], hasMore: boolean, total?: number): ISiteSearchPage {
  return { sites: ids.map(site), hasMore, consumedHits: ids.length, total };
}

/** Builds a page whose raw hit count differs from the filtered site count. */
function pageWithConsumed(
  ids: string[],
  hasMore: boolean,
  consumedHits: number,
): ISiteSearchPage {
  return { sites: ids.map(site), hasMore, consumedHits };
}

type SearchSites = (query: string, from: number, size: number) => Promise<ISiteSearchPage>;

interface HarnessProps {
  searchSites: SearchSites;
  onReady: (result: IUseSitePickerDataReturn) => void;
  searchDebounceMs?: number;
  pageSize?: number;
}

const Harness: React.FC<HarnessProps> = ({ searchSites, onReady, searchDebounceMs, pageSize }) => {
  const result = useSitePickerData({ searchSites, searchDebounceMs, pageSize });
  React.useEffect(() => onReady(result), [onReady, result]);
  return null;
};

async function mount(props: Omit<HarnessProps, "onReady">): Promise<{
  current: () => IUseSitePickerDataReturn;
}> {
  let latest: IUseSitePickerDataReturn | undefined;
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>
        <Harness {...props} onReady={(value) => { latest = value; }} />
      </FluentProvider>,
    );
  });
  return {
    current: () => {
      if (!latest) throw new Error("Hook result is not available yet");
      return latest;
    },
  };
}

describe("useSitePickerData", () => {
  it("does not request anything on mount", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a"], false));
    const harness = await mount({ searchSites });

    expect(searchSites).not.toHaveBeenCalled();
    expect(harness.current().sites).toEqual([]);
    expect(harness.current().isLoading).toBe(false);
  });

  it("loads the first page of default discovery when ensureLoaded runs", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a", "b"], true, 10));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());

    expect(searchSites).toHaveBeenCalledTimes(1);
    expect(searchSites).toHaveBeenCalledWith("", 0, 25);
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a", "b"]);
    expect(harness.current().hasMore).toBe(true);
    expect(harness.current().isLoading).toBe(false);
  });

  it("does not re-request when ensureLoaded is called again", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a"], true));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().ensureLoaded());

    expect(searchSites).toHaveBeenCalledTimes(1);
  });

  it("appends the next page using the correct offset", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["c", "d"], false));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    expect(searchSites).toHaveBeenNthCalledWith(2, "", 2, 25);
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a", "b", "c", "d"]);
    expect(harness.current().hasMore).toBe(false);
  });

  it("stops paginating once the API reports no more results", async () => {
    const searchSites = vi.fn<SearchSites>().mockResolvedValue(page(["a"], false));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());
    await React.act(async () => harness.current().loadMore());

    expect(searchSites).toHaveBeenCalledTimes(1);
  });

  it("de-duplicates sites that appear on more than one page", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["b", "c"], false));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    expect(harness.current().sites.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("resets pagination when the search text changes", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["x"], false));
    const harness = await mount({ searchSites, searchDebounceMs: 0 });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().setSearchText("marketing"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(searchSites).toHaveBeenNthCalledWith(2, "marketing", 0, 25);
    expect(harness.current().sites.map((item) => item.id)).toEqual(["x"]);
    expect(harness.current().query).toBe("marketing");
  });

  it("restores default discovery when the search text is cleared", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(page(["a"], false))
      .mockResolvedValueOnce(page(["x"], false))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mount({ searchSites, searchDebounceMs: 0 });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().setSearchText("marketing"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    await React.act(async () => harness.current().setSearchText(""));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(searchSites).toHaveBeenNthCalledWith(3, "", 0, 25);
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a"]);
  });

  it("ignores stale responses that resolve after a newer query", async () => {
    let resolveFirst: ((value: ISiteSearchPage) => void) | undefined;
    const searchSites = vi
      .fn<SearchSites>()
      .mockImplementationOnce(
        () =>
          new Promise<ISiteSearchPage>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockResolvedValueOnce(page(["fresh"], false));
    const harness = await mount({ searchSites, searchDebounceMs: 0 });

    await React.act(async () => {
      harness.current().ensureLoaded();
    });
    await React.act(async () => harness.current().setSearchText("marketing"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    await React.act(async () => {
      resolveFirst?.(page(["stale"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(harness.current().sites.map((item) => item.id)).toEqual(["fresh"]);
  });

  it("exposes an error and recovers on retry", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    expect(harness.current().error).toBeDefined();
    expect(harness.current().sites).toEqual([]);

    await React.act(async () => harness.current().retry());
    expect(harness.current().error).toBeUndefined();
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a"]);
  });

  it("advances the offset by the raw hits consumed, not the filtered site count", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(pageWithConsumed(["a", "b"], true, 25))
      .mockResolvedValueOnce(pageWithConsumed(["c"], false, 25));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    // 25 raw hits were consumed even though only 2 sites survived filtering.
    expect(searchSites).toHaveBeenNthCalledWith(2, "", 25, 25);
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });

  it("keeps the offset aligned when duplicates are removed across pages", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(pageWithConsumed(["a", "b"], true, 25))
      .mockResolvedValueOnce(pageWithConsumed(["b", "c"], true, 25))
      .mockResolvedValueOnce(pageWithConsumed(["d"], false, 25));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());
    await React.act(async () => harness.current().loadMore());

    expect(searchSites).toHaveBeenNthCalledWith(2, "", 25, 25);
    expect(searchSites).toHaveBeenNthCalledWith(3, "", 50, 25);
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("skips a page whose hits are all filtered out and keeps paginating", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(pageWithConsumed([], true, 25))
      .mockResolvedValueOnce(pageWithConsumed(["a"], false, 25));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());

    // The empty page is transparently skipped within the same request.
    expect(searchSites).toHaveBeenNthCalledWith(1, "", 0, 25);
    expect(searchSites).toHaveBeenNthCalledWith(2, "", 25, 25);
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a"]);
    expect(harness.current().hasMore).toBe(false);
  });

  it("stops after a bounded number of consecutive empty pages", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockImplementation(async (_query, from) => pageWithConsumed([], true, from + 25));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());

    // Bounded: the initial page plus MAX_EMPTY_PAGE_HOPS follow-ups.
    expect(searchSites).toHaveBeenCalledTimes(6);
    expect(harness.current().sites).toEqual([]);
    expect(harness.current().isLoading).toBe(false);
  });

  it("stops paginating when a page consumes zero hits", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(pageWithConsumed(["a"], true, 25))
      .mockResolvedValueOnce(pageWithConsumed([], true, 0));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    expect(harness.current().hasMore).toBe(false);

    // A zero-consumption page must not be re-requested at the same offset.
    await React.act(async () => harness.current().loadMore());
    expect(searchSites).toHaveBeenCalledTimes(2);
  });

  it("surfaces an error when a pagination request fails", async () => {
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(pageWithConsumed(["a"], true, 25))
      .mockRejectedValueOnce(new Error("graph down"));
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    expect(harness.current().error).toBeDefined();
    expect(harness.current().hasMore).toBe(false);
    // Already-loaded results are preserved on a pagination failure.
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a"]);
  });

  it("ignores a pagination response that resolves after a new search", async () => {
    let resolvePageTwo: ((value: ISiteSearchPage) => void) | undefined;
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(pageWithConsumed(["a"], true, 25))
      .mockImplementationOnce(
        () =>
          new Promise<ISiteSearchPage>((resolve) => {
            resolvePageTwo = resolve;
          }),
      )
      .mockResolvedValueOnce(pageWithConsumed(["fresh"], false, 25));
    const harness = await mount({ searchSites, searchDebounceMs: 0 });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => {
      harness.current().loadMore();
    });
    await React.act(async () => harness.current().setSearchText("marketing"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    await React.act(async () => {
      resolvePageTwo?.(pageWithConsumed(["stale"], false, 25));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(harness.current().sites.map((item) => item.id)).toEqual(["fresh"]);
  });

  it("does not issue duplicate requests for repeated loadMore calls", async () => {
    let resolvePageTwo: ((value: ISiteSearchPage) => void) | undefined;
    const searchSites = vi
      .fn<SearchSites>()
      .mockResolvedValueOnce(pageWithConsumed(["a"], true, 25))
      .mockImplementationOnce(
        () =>
          new Promise<ISiteSearchPage>((resolve) => {
            resolvePageTwo = resolve;
          }),
      );
    const harness = await mount({ searchSites });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => {
      harness.current().loadMore();
      harness.current().loadMore();
      harness.current().loadMore();
    });

    expect(searchSites).toHaveBeenCalledTimes(2);

    await React.act(async () => {
      resolvePageTwo?.(pageWithConsumed(["b"], false, 25));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    expect(harness.current().sites.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("does not update state after unmount", async () => {
    let resolveFirst: ((value: ISiteSearchPage) => void) | undefined;
    const searchSites = vi.fn<SearchSites>().mockImplementation(
      () =>
        new Promise<ISiteSearchPage>((resolve) => {
          resolveFirst = resolve;
        }),
    );
    const harness = await mount({ searchSites });

    await React.act(async () => {
      harness.current().ensureLoaded();
    });
    await React.act(async () => root?.unmount());
    root = undefined;

    await React.act(async () => {
      resolveFirst?.(page(["a"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(searchSites).toHaveBeenCalledTimes(1);
  });
});
