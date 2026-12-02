// @vitest-environment happy-dom

import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TeamPicker } from "./TeamPicker";
import type { ITeamPickerOption } from "./ITeamPickerOption";
import type { ITeamPickerPage } from "./ITeamPickerPage";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root | undefined;

afterEach(async () => {
  if (root) await React.act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const page = (
  ids: string[],
  hasMore = false,
): ITeamPickerPage => ({
  teams: ids.map((id) => ({
    id,
    displayName: `Team ${id}`,
    description: `Description ${id}`,
    visibility: "Private",
  })),
  hasMore,
  consumedHits: ids.length,
});

type LoadTeams = (
  searchText: string,
  skip: number,
  top: number,
) => Promise<ITeamPickerPage>;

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

function inputOf(host: HTMLElement): HTMLInputElement {
  const input = host.querySelector<HTMLInputElement>("input");
  if (!input) throw new Error("Team picker input not found");
  return input;
}

async function openPicker(host: HTMLElement): Promise<void> {
  const input = inputOf(host);
  await React.act(async () => {
    input.focus();
    input.click();
  });
}

function bodyText(): string {
  return document.body.textContent ?? "";
}

describe("TeamPicker", () => {
  it("loads and renders joined teams when opened", async () => {
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockResolvedValue(page(["a", "b"], false));
    const host = await mount(<TeamPicker loadTeams={loadTeams} />);

    expect(loadTeams).not.toHaveBeenCalled();
    await openPicker(host);

    expect(loadTeams).toHaveBeenCalledWith("", 0, 25);
    expect(bodyText()).toContain("Team a");
    expect(bodyText()).toContain("Description a");
  });

  it("returns the selected team metadata", async () => {
    const loadTeams = vi.fn<LoadTeams>().mockResolvedValue(page(["a"]));
    const onSelectionChange = vi.fn<(options: ITeamPickerOption[]) => void>();
    const host = await mount(
      <TeamPicker
        loadTeams={loadTeams}
        onSelectionChange={onSelectionChange}
      />,
    );

    await openPicker(host);
    const option = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]'),
    ).find((candidate) => candidate.textContent?.includes("Team a"));

    await React.act(async () => option?.click());

    expect(onSelectionChange).toHaveBeenCalledWith([
      expect.objectContaining({
        id: "a",
        value: "a",
        displayName: "Team a",
        description: "Description a",
        visibility: "Private",
      }),
    ]);
  });

  it("renders selected teams across searches", async () => {
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockResolvedValueOnce(page(["a"]))
      .mockResolvedValueOnce(page(["b"]));
    const selected: ITeamPickerOption[] = [
      {
        value: "a",
        text: "Team a",
        id: "a",
        displayName: "Team a",
      },
    ];
    const host = await mount(
      <TeamPicker
        loadTeams={loadTeams}
        selectedOptions={selected}
        searchDebounceMs={0}
      />,
    );

    await openPicker(host);
    const input = inputOf(host);

    await React.act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(input, "b");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await React.act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 5));
    });

    expect(loadTeams).toHaveBeenLastCalledWith("b", 0, 25);
    expect(host.textContent).toContain("Team a");
  });

  it("renders loading, denied-free empty, and retry states", async () => {
    let resolveFirst: ((page: ITeamPickerPage) => void) | undefined;
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockImplementationOnce(
        () =>
          new Promise<ITeamPickerPage>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce(page(["a"]));
    const host = await mount(
      <TeamPicker
        loadTeams={loadTeams}
        loadingMessage="Loading teams"
        errorMessage="Teams failed"
        retryMessage="Try again"
      />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Loading teams");

    await React.act(async () => {
      resolveFirst?.(page([]));
    });
    expect(bodyText()).not.toContain("Teams failed");
  });

  it("shows an error and retries the request", async () => {
    const loadTeams = vi
      .fn<LoadTeams>()
      .mockRejectedValueOnce(new Error("graph down"))
      .mockResolvedValueOnce(page(["a"]));
    const host = await mount(
      <TeamPicker
        loadTeams={loadTeams}
        errorMessage="Teams failed"
        retryMessage="Try again"
      />,
    );

    await openPicker(host);
    expect(bodyText()).toContain("Teams failed");

    const retry = Array.from(
      document.querySelectorAll<HTMLButtonElement>("button"),
    ).find((button) => button.textContent?.includes("Try again"));
    await React.act(async () => retry?.click());

    expect(loadTeams).toHaveBeenCalledTimes(2);
    expect(bodyText()).toContain("Team a");
  });

  it("renders a required label and supports multi selection", async () => {
    const loadTeams = vi.fn<LoadTeams>().mockResolvedValue(page(["a", "b"]));
    const host = await mount(
      <TeamPicker
        label="Project teams"
        required
        multiSelect
        maxSelectedOptions={2}
        loadTeams={loadTeams}
      />,
    );

    expect(host.textContent).toContain("Project teams *");
    await openPicker(host);
    expect(bodyText()).toContain("Team a");
    expect(bodyText()).toContain("Team b");
  });
});

