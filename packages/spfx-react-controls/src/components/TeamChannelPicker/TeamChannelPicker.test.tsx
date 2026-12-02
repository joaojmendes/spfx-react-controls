// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TeamChannelPicker } from "./TeamChannelPicker";
import type { ITeamChannelPickerOption } from "./ITeamChannelPickerOption";
import type { ITeamChannelPickerPage } from "./ITeamChannelPickerPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const page = (teamId: string): ITeamChannelPickerPage => ({
  channels: [
    {
      id: "general",
      teamId,
      displayName: "General",
      description: "Company-wide channel",
      membershipType: "standard",
    },
    {
      id: "finance",
      teamId,
      displayName: "Finance",
      description: "Budget planning",
      membershipType: "private",
    },
  ],
  hasMore: false,
  consumedHits: 2,
});

type LoadChannels = (
  teamId: string,
  searchText: string,
  skip: number,
  top: number,
) => Promise<ITeamChannelPickerPage>;

async function mount(element: React.ReactElement): Promise<HTMLDivElement> {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await React.act(async () => {
    root?.render(
      <FluentProvider theme={webLightTheme}>{element}</FluentProvider>,
    );
  });
  return host;
}

function getInput(host: HTMLElement): HTMLInputElement {
  const input = host.querySelector<HTMLInputElement>("input");
  if (!input) throw new Error("Channel picker input not found");
  return input;
}

async function openPicker(host: HTMLElement): Promise<void> {
  const input = getInput(host);
  await React.act(async () => {
    input.focus();
    input.click();
  });
}

describe("TeamChannelPicker", () => {
  it("is disabled until a team id is supplied", async () => {
    const loadChannels = vi.fn<LoadChannels>().mockResolvedValue(page(""));
    const host = await mount(
      <TeamChannelPicker teamId="" loadChannels={loadChannels} />,
    );

    expect(getInput(host).disabled).toBe(true);
    await openPicker(host);
    expect(loadChannels).not.toHaveBeenCalled();
  });

  it("loads the channels for the supplied team", async () => {
    const loadChannels = vi.fn<LoadChannels>().mockResolvedValue(page("team-a"));
    const host = await mount(
      <TeamChannelPicker teamId="team-a" loadChannels={loadChannels} />,
    );

    await openPicker(host);

    expect(loadChannels).toHaveBeenCalledWith("team-a", "", 0, 25);
    expect(document.body.textContent).toContain("General");
    expect(document.body.textContent).toContain("Finance");
    expect(document.body.textContent).toContain("Private channel");
  });

  it("returns rich channel metadata when selected", async () => {
    const loadChannels = vi.fn<LoadChannels>().mockResolvedValue(page("team-a"));
    const onSelectionChange =
      vi.fn<(options: ITeamChannelPickerOption[]) => void>();
    const host = await mount(
      <TeamChannelPicker
        teamId="team-a"
        loadChannels={loadChannels}
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    const option = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]'),
    ).find((candidate) => candidate.textContent?.includes("Finance"));

    await React.act(async () => option?.click());

    expect(onSelectionChange).toHaveBeenCalledWith([
      expect.objectContaining({
        id: "finance",
        teamId: "team-a",
        displayName: "Finance",
        membershipType: "private",
      }),
    ]);
  });

  it("drops selections from another team from the visible picker", async () => {
    const oldSelection: ITeamChannelPickerOption = {
      id: "old",
      teamId: "team-a",
      displayName: "Old channel",
      value: "old",
      text: "Old channel",
    };
    const host = await mount(
      <TeamChannelPicker
        teamId="team-b"
        selectedOptions={[oldSelection]}
        loadChannels={vi.fn<LoadChannels>().mockResolvedValue(page("team-b"))}
      />,
    );

    expect(host.textContent).not.toContain("Old channel");
  });

  it("renders a required label and supports multi selection", async () => {
    const host = await mount(
      <TeamChannelPicker
        teamId="team-a"
        label="Project channels"
        required
        multiSelect
        maxSelectedOptions={2}
        loadChannels={vi.fn<LoadChannels>().mockResolvedValue(page("team-a"))}
      />,
    );

    expect(host.textContent).toContain("Project channels *");
    await openPicker(host);
    expect(document.body.textContent).toContain("General");
    expect(document.body.textContent).toContain("Finance");
  });
});

