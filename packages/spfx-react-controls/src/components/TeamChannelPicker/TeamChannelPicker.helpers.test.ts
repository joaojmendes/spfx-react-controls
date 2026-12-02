import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { describe, expect, it, vi } from "vitest";
import type { ITeamChannelPickerPageItem } from "./ITeamChannelPickerPage";
import {
  buildTeamChannelsEndpoint,
  getLocalTeamChannelPickerPage,
  loadTeamChannelsWithGraph,
  mergeTeamChannelPickerPages,
  parseTeamChannelsResponse,
} from "./TeamChannelPicker.helpers";

const channel = (
  id: string,
  teamId = "team-a",
  overrides: Partial<ITeamChannelPickerPageItem> = {},
): ITeamChannelPickerPageItem => ({
  id,
  teamId,
  displayName: `Channel ${id}`,
  ...overrides,
});

describe("TeamChannelPicker helpers", () => {
  it("builds an encoded channel endpoint", () => {
    expect(buildTeamChannelsEndpoint("team/a")).toBe(
      "/teams/team%2Fa/channels",
    );
    expect(() => buildTeamChannelsEndpoint("  ")).toThrow(/teamId/i);
  });

  it("maps valid Graph channels and follows the response next link", () => {
    const result = parseTeamChannelsResponse(
      {
        value: [
          {
            id: "general",
            displayName: "General",
            description: "Company-wide",
            membershipType: "standard",
            isArchived: false,
          },
          { id: "missing-name" },
        ],
        "@odata.nextLink": "/teams/team-a/channels?$skiptoken=next",
      },
      "team-a",
    );

    expect(result).toEqual({
      channels: [
        {
          id: "general",
          teamId: "team-a",
          displayName: "General",
          description: "Company-wide",
          membershipType: "standard",
          isArchived: false,
        },
      ],
      nextLink: "/teams/team-a/channels?$skiptoken=next",
    });
  });

  it("loads every Graph page and de-duplicates channel ids", async () => {
    const requested: string[] = [];
    const responses = new Map<string, unknown>([
      [
        "/teams/team-a/channels",
        {
          value: [{ id: "general", displayName: "General" }],
          "@odata.nextLink": "/next-channel-page",
        },
      ],
      [
        "/next-channel-page",
        {
          value: [
            { id: "general", displayName: "General" },
            { id: "private", displayName: "Private", membershipType: "private" },
          ],
        },
      ],
    ]);
    const select = vi.fn();
    const header = vi.fn();
    const client = {
      api: vi.fn((url: string) => {
        const request = {
          header: vi.fn(() => {
            header(url);
            return request;
          }),
          select: vi.fn(() => {
            select(url);
            return request;
          }),
          get: vi.fn(async () => {
            requested.push(url);
            return responses.get(url);
          }),
        };
        return request;
      }),
    };
    const context = {
      msGraphClientFactory: {
        getClient: vi.fn(async () => client),
      },
    } as unknown as BaseComponentContext;

    const channels = await loadTeamChannelsWithGraph(context, "team-a");

    expect(requested).toEqual([
      "/teams/team-a/channels",
      "/next-channel-page",
    ]);
    expect(select).toHaveBeenCalledTimes(1);
    expect(header).toHaveBeenCalledTimes(2);
    expect(channels.map((item) => item.id)).toEqual(["general", "private"]);
  });

  it("searches metadata and excludes archived channels by default", () => {
    const page = getLocalTeamChannelPickerPage(
      [
        channel("general", "team-a", {
          displayName: "General",
          description: "Announcements",
          membershipType: "standard",
        }),
        channel("private", "team-a", {
          displayName: "Finance",
          membershipType: "private",
        }),
        channel("archive", "team-a", {
          displayName: "Private archive",
          membershipType: "private",
          isArchived: true,
        }),
      ],
      "private",
      0,
      25,
      false,
    );

    expect(page.channels.map((item) => item.id)).toEqual(["private"]);
    expect(page.total).toBe(1);
  });

  it("returns local pages and merges without duplicate ids", () => {
    const page = getLocalTeamChannelPickerPage(
      [channel("a"), channel("b"), channel("c")],
      "",
      1,
      1,
      false,
    );
    const merged = mergeTeamChannelPickerPages(
      [channel("a"), channel("b")],
      [channel("b"), channel("c")],
    );

    expect(page.channels.map((item) => item.id)).toEqual(["b"]);
    expect(page.hasMore).toBe(true);
    expect(merged.map((item) => item.id)).toEqual(["a", "b", "c"]);
  });
});

