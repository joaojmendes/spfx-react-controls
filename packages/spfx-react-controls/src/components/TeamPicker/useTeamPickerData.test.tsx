// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ITeamPickerPage } from "./ITeamPickerPage";
import {
  useTeamPickerData,
  type IUseTeamPickerDataReturn,
} from "./useTeamPickerData";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const team = (id: string, isArchived = false) => ({
  id,
  displayName: `Team ${id}`,
  isArchived,
});

type LoadTeams = (
  searchText: string,
  skip: number,
  top: number,
) => Promise<ITeamPickerPage>;

interface IHarnessProps {
  onReady: (result: IUseTeamPickerDataReturn) => void;
  loadTeams?: LoadTeams;
  context?: BaseComponentContext;
  includeArchived?: boolean;
  pageSize?: number;
  searchDebounceMs?: number;
}

const Harness: React.FC<IHarnessProps> = ({ onReady, ...options }) => {
  const result = useTeamPickerData(options);
  React.useEffect(() => onReady(result), [onReady, result]);
  return null;
};

async function mount(options: Omit<IHarnessProps, "onReady"> = {}): Promise<{
  current: () => IUseTeamPickerDataReturn;
}> {
  let latest: IUseTeamPickerDataReturn | undefined;
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);

  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>
        <Harness
          {...options}
          onReady={(value) => {
            latest = value;
          }}
        />
      </FluentProvider>,
    );
  });

  return {
    current: () => {
      if (!latest) throw new Error("Hook result is unavailable");
      return latest;
    },
  };
}

describe("useTeamPickerData", () => {
  it("loads only when the host opens the picker", async () => {
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockResolvedValue({ teams: [team("a")], hasMore: false, consumedHits: 1 });
    const harness = await mount({ loadTeams });

    expect(loadTeams).not.toHaveBeenCalled();

    await React.act(async () => harness.current().ensureLoaded());

    expect(loadTeams).toHaveBeenCalledWith("", 0, 25);
    expect(harness.current().teams.map((item) => item.id)).toEqual(["a"]);
  });

  it("appends pages using the consumed source offset", async () => {
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockResolvedValueOnce({
        teams: [team("a")],
        hasMore: true,
        consumedHits: 10,
      })
      .mockResolvedValueOnce({
        teams: [team("b")],
        hasMore: false,
        consumedHits: 10,
      });
    const harness = await mount({ loadTeams });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().loadMore());

    expect(loadTeams).toHaveBeenNthCalledWith(2, "", 10, 25);
    expect(harness.current().teams.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("caches the Graph catalogue and searches locally", async () => {
    const get = vi.fn(async () => ({
      value: [
        team("a"),
        { id: "b", displayName: "Finance" },
        { id: "c", displayName: "Engineering Archive", isArchived: true },
      ],
    }));
    const client = { api: vi.fn(() => ({ get })) };
    const context = {
      msGraphClientFactory: {
        getClient: vi.fn(async () => client),
      },
    } as unknown as BaseComponentContext;
    const harness = await mount({
      context,
      pageSize: 1,
      searchDebounceMs: 0,
    });

    await React.act(async () => harness.current().ensureLoaded());
    expect(get).toHaveBeenCalledTimes(1);
    expect(harness.current().teams.map((item) => item.id)).toEqual(["a"]);

    await React.act(async () => harness.current().setSearchText("finance"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(get).toHaveBeenCalledTimes(1);
    expect(harness.current().teams.map((item) => item.id)).toEqual(["b"]);
  });

  it("does not render archived teams unless requested", async () => {
    const loadTeams = vi.fn<LoadTeams>().mockResolvedValue({
      teams: [team("archived", true)],
      hasMore: false,
      consumedHits: 1,
    });
    const harness = await mount({ loadTeams });

    await React.act(async () => harness.current().ensureLoaded());

    expect(harness.current().teams).toEqual([]);
  });

  it("surfaces an error and retries successfully", async () => {
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce({
        teams: [team("a")],
        hasMore: false,
        consumedHits: 1,
      });
    const harness = await mount({ loadTeams });

    await React.act(async () => harness.current().ensureLoaded());
    expect(harness.current().error).toBeDefined();

    await React.act(async () => harness.current().retry());

    expect(loadTeams).toHaveBeenCalledTimes(2);
    expect(harness.current().teams.map((item) => item.id)).toEqual(["a"]);
  });

  it("ignores a stale page after a new search", async () => {
    let resolveFirst: ((page: ITeamPickerPage) => void) | undefined;
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockImplementationOnce(
        () =>
          new Promise<ITeamPickerPage>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockResolvedValueOnce({
        teams: [team("fresh")],
        hasMore: false,
        consumedHits: 1,
      });
    const harness = await mount({
      loadTeams,
      searchDebounceMs: 0,
    });

    await React.act(async () => harness.current().ensureLoaded());
    await React.act(async () => harness.current().setSearchText("fresh"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });
    await React.act(async () => {
      resolveFirst?.({
        teams: [team("stale")],
        hasMore: false,
        consumedHits: 1,
      });
    });

    expect(harness.current().teams.map((item) => item.id)).toEqual(["fresh"]);
  });
});

