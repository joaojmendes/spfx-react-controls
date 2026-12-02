// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ITeamChannelPickerPage } from "./ITeamChannelPickerPage";
import {
  useTeamChannelPickerData,
  type IUseTeamChannelPickerDataReturn,
} from "./useTeamChannelPickerData";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const channel = (id: string, teamId: string, isArchived = false) => ({
  id,
  teamId,
  displayName: `Channel ${id}`,
  isArchived,
});

type LoadChannels = (
  teamId: string,
  searchText: string,
  skip: number,
  top: number,
) => Promise<ITeamChannelPickerPage>;

interface IHarnessProps {
  teamId: string;
  onReady: (result: IUseTeamChannelPickerDataReturn) => void;
  loadChannels?: LoadChannels;
  context?: BaseComponentContext;
  includeArchived?: boolean;
  pageSize?: number;
  searchDebounceMs?: number;
}

const Harness: React.FC<IHarnessProps> = ({ onReady, ...options }) => {
  const result = useTeamChannelPickerData(options);
  React.useEffect(() => onReady(result), [onReady, result]);
  return null;
};

async function mount(initial: Omit<IHarnessProps, "onReady">): Promise<{
  current: () => IUseTeamChannelPickerDataReturn;
  render: (next: Omit<IHarnessProps, "onReady">) => Promise<void>;
}> {
  let latest: IUseTeamChannelPickerDataReturn | undefined;
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  const onReady = (value: IUseTeamChannelPickerDataReturn): void => {
    latest = value;
  };
  const render = async (
    props: Omit<IHarnessProps, "onReady">,
  ): Promise<void> => {
    await React.act(async () => {
      root?.render(
        <FluentProvider theme={webLightTheme}>
          <Harness {...props} onReady={onReady} />
        </FluentProvider>,
      );
    });
  };

  await render(initial);

  return {
    current: () => {
      if (!latest) throw new Error("Hook result is unavailable");
      return latest;
    },
    render,
  };
}

describe("useTeamChannelPickerData", () => {
  it("loads only after the picker opens", async () => {
    const loadChannels = vi
      .fn<LoadChannels>()
      .mockResolvedValue({
        channels: [channel("general", "team-a")],
        hasMore: false,
        consumedHits: 1,
      });
    const harness = await mount({ teamId: "team-a", loadChannels });

    expect(loadChannels).not.toHaveBeenCalled();
    await React.act(async () => harness.current().ensureLoaded());

    expect(loadChannels).toHaveBeenCalledWith("team-a", "", 0, 25);
    expect(harness.current().channels.map((item) => item.id)).toEqual([
      "general",
    ]);
  });

  it("caches the Graph catalogue and searches channels locally", async () => {
    const get = vi.fn(async () => ({
      value: [
        channel("general", "team-a"),
        channel("finance", "team-a"),
      ],
    }));
    const client = {
      api: vi.fn(() => ({
        header: vi.fn(function (this: unknown) {
          return this;
        }),
        select: vi.fn(function (this: unknown) {
          return this;
        }),
        get,
      })),
    };
    const context = {
      msGraphClientFactory: {
        getClient: vi.fn(async () => client),
      },
    } as unknown as BaseComponentContext;
    const harness = await mount({
      teamId: "team-a",
      context,
      pageSize: 1,
      searchDebounceMs: 0,
    });

    await React.act(async () => harness.current().ensureLoaded());
    expect(get).toHaveBeenCalledTimes(1);

    await React.act(async () => harness.current().setSearchText("finance"));
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(get).toHaveBeenCalledTimes(1);
    expect(harness.current().channels.map((item) => item.id)).toEqual([
      "finance",
    ]);
  });

  it("reloads the selected team and ignores a stale old-team response", async () => {
    const pending = new Map<
      string,
      (value: ITeamChannelPickerPage) => void
    >();
    const loadChannels = vi.fn<LoadChannels>(
      async (teamId) =>
        new Promise<ITeamChannelPickerPage>((resolve) => {
          pending.set(teamId, resolve);
        }),
    );
    const harness = await mount({
      teamId: "team-a",
      loadChannels,
      searchDebounceMs: 0,
    });

    await React.act(async () => harness.current().ensureLoaded());
    await harness.render({ teamId: "team-b", loadChannels, searchDebounceMs: 0 });

    await React.act(async () => {
      pending.get("team-b")?.({
        channels: [channel("fresh", "team-b")],
        hasMore: false,
        consumedHits: 1,
      });
    });
    expect(harness.current().channels.map((item) => item.id)).toEqual([
      "fresh",
    ]);

    await React.act(async () => {
      pending.get("team-a")?.({
        channels: [channel("stale", "team-a")],
        hasMore: false,
        consumedHits: 1,
      });
    });
    expect(harness.current().channels.map((item) => item.id)).toEqual([
      "fresh",
    ]);
  });

  it("filters archived channels and recovers from errors", async () => {
    const loadChannels = vi
      .fn<LoadChannels>()
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce({
        channels: [
          channel("archived", "team-a", true),
          channel("active", "team-a"),
        ],
        hasMore: false,
        consumedHits: 2,
      });
    const harness = await mount({ teamId: "team-a", loadChannels });

    await React.act(async () => harness.current().ensureLoaded());
    expect(harness.current().error).toBeDefined();

    await React.act(async () => harness.current().retry());
    expect(harness.current().channels.map((item) => item.id)).toEqual([
      "active",
    ]);
  });
});

