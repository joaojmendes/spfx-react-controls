// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { IPeopleSearchPage, IPeopleSearchPageItem } from "./IPeopleSearchPage";
import {
  usePeoplePickerData,
  type IUsePeoplePickerDataReturn,
} from "./usePeoplePickerData";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function person(id: string): IPeopleSearchPageItem {
  return { id, displayName: `Person ${id}`, mail: `${id}@contoso.com` };
}

function page(ids: string[], hasMore: boolean, total?: number): IPeopleSearchPage {
  return { people: ids.map(person), hasMore, consumedHits: ids.length, total };
}

function pageWithConsumed(
  ids: string[],
  hasMore: boolean,
  consumedHits: number,
): IPeopleSearchPage {
  return { people: ids.map(person), hasMore, consumedHits };
}

type SearchPeople = (
  query: string,
  from: number,
  size: number,
) => Promise<IPeopleSearchPage>;

interface HarnessProps {
  searchPeople: SearchPeople;
  onReady: (result: IUsePeoplePickerDataReturn) => void;
  searchDebounceMs?: number;
  pageSize?: number;
}

const Harness: React.FC<HarnessProps> = ({
  searchPeople,
  onReady,
  searchDebounceMs,
  pageSize,
}) => {
  const result = usePeoplePickerData({ searchPeople, searchDebounceMs, pageSize });
  React.useEffect(() => onReady(result), [onReady, result]);
  return null;
};

async function mount(props: Omit<HarnessProps, "onReady">): Promise<{
  current: () => IUsePeoplePickerDataReturn;
}> {
  let latest: IUsePeoplePickerDataReturn | undefined;
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>
        <Harness
          {...props}
          onReady={(value) => {
            latest = value;
          }}
        />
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

describe("usePeoplePickerData", () => {
  it("does not request anything on mount", async () => {
    const searchPeople = vi.fn<SearchPeople>().mockResolvedValue(page(["a"], false));
    const harness = await mount({ searchPeople });

    expect(searchPeople).not.toHaveBeenCalled();
    expect(harness.current().people).toEqual([]);
    expect(harness.current().isLoading).toBe(false);
  });

  it("loads the first page of default discovery when ensureLoaded runs", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValue(page(["a", "b"], true, 10));
    const harness = await mount({ searchPeople });

    await React.act(async () => harness.current().ensureLoaded());

    expect(searchPeople).toHaveBeenCalledTimes(1);
    expect(searchPeople).toHaveBeenCalledWith("", 0, 25);
    expect(harness.current().people.map((item) => item.id)).toEqual(["a", "b"]);
    expect(harness.current().hasMore).toBe(true);
    expect(harness.current().isLoading).toBe(false);
  });

  it("does not re-request when ensureLoaded is called again", async () => {
    const searchPeople = vi.fn<SearchPeople>().mockResolvedValue(page(["a"], true));
    const harness = await mount({ searchPeople });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().ensureLoaded());

    expect(searchPeople).toHaveBeenCalledTimes(1);
  });

  it("appends the next page using the consumed source offset", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValueOnce(pageWithConsumed(["a", "b"], true, 10))
      .mockResolvedValueOnce(pageWithConsumed(["c"], false, 10));
    const harness = await mount({ searchPeople });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    expect(searchPeople).toHaveBeenNthCalledWith(2, "", 10, 25);
    expect(harness.current().people.map((item) => item.id)).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("de-duplicates people that appear on more than one page", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["b", "c"], false));
    const harness = await mount({ searchPeople });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    expect(harness.current().people.map((item) => item.id)).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("resets pagination when the search text changes", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockResolvedValueOnce(page(["a", "b"], true))
      .mockResolvedValueOnce(page(["x"], false));
    const harness = await mount({ searchPeople, searchDebounceMs: 0 });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().setSearchText("adele"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(searchPeople).toHaveBeenNthCalledWith(2, "adele", 0, 25);
    expect(harness.current().people.map((item) => item.id)).toEqual(["x"]);
    expect(harness.current().query).toBe("adele");
  });

  it("ignores stale responses that resolve after a newer query", async () => {
    let resolveFirst: ((value: IPeopleSearchPage) => void) | undefined;
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockImplementationOnce(
        () =>
          new Promise<IPeopleSearchPage>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockResolvedValueOnce(page(["fresh"], false));
    const harness = await mount({ searchPeople, searchDebounceMs: 0 });

    await React.act(async () => {
      harness.current().ensureLoaded();
    });
    await React.act(async () => harness.current().setSearchText("adele"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    await React.act(async () => {
      resolveFirst?.(page(["stale"], false));
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(harness.current().people.map((item) => item.id)).toEqual(["fresh"]);
  });

  it("exposes an error and recovers on retry", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce(page(["a"], false));
    const harness = await mount({ searchPeople });

    await React.act(async () => harness.current().ensureLoaded());
    expect(harness.current().error).toBeDefined();
    expect(harness.current().people).toEqual([]);

    await React.act(async () => harness.current().retry());
    expect(harness.current().error).toBeUndefined();
    expect(harness.current().people.map((item) => item.id)).toEqual(["a"]);
  });

  it("stops after a bounded number of consecutive empty pages", async () => {
    const searchPeople = vi
      .fn<SearchPeople>()
      .mockImplementation(async (_query, from) =>
        pageWithConsumed([], true, from + 25),
      );
    const harness = await mount({ searchPeople });

    await React.act(async () => harness.current().ensureLoaded());

    // Bounded: the initial page plus MAX_EMPTY_PAGE_HOPS follow-ups.
    expect(searchPeople).toHaveBeenCalledTimes(6);
    expect(harness.current().people).toEqual([]);
    expect(harness.current().isLoading).toBe(false);
  });
});
