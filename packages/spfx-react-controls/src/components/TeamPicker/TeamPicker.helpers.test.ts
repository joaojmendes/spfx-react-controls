import type { BaseComponentContext } from "@microsoft/sp-component-base";
import { describe, expect, it, vi } from "vitest";
import type { ITeamPickerPageItem } from "./ITeamPickerPage";
import {
  getLocalTeamPickerPage,
  loadJoinedTeamsWithGraph,
  mergeTeamPickerPages,
  parseJoinedTeamsResponse,
} from "./TeamPicker.helpers";

const team = (
  id: string,
  overrides: Partial<ITeamPickerPageItem> = {},
): ITeamPickerPageItem => ({
  id,
  displayName: `Team ${id}`,
  ...overrides,
});

describe("TeamPicker helpers", () => {
  it("maps valid Graph teams and skips incomplete rows", () => {
    const result = parseJoinedTeamsResponse({
      value: [
        {
          id: "a",
          displayName: "Engineering",
          description: "Platform",
          isArchived: false,
          tenantId: "tenant-a",
        },
        { id: "", displayName: "Missing id" },
        { id: "missing-name" },
      ],
      "@odata.nextLink": "/me/joinedTeams?$skiptoken=next",
    });

    expect(result).toEqual({
      teams: [
        {
          id: "a",
          displayName: "Engineering",
          description: "Platform",
          isArchived: false,
          tenantId: "tenant-a",
        },
      ],
      nextLink: "/me/joinedTeams?$skiptoken=next",
    });
  });

  it("follows joinedTeams next links and de-duplicates teams", async () => {
    const requested: string[] = [];
    const responses = new Map<string, unknown>([
      [
        "/me/joinedTeams",
        {
          value: [{ id: "a", displayName: "Alpha" }],
          "@odata.nextLink": "/next-page",
        },
      ],
      [
        "/next-page",
        {
          value: [
            { id: "a", displayName: "Alpha" },
            { id: "b", displayName: "Beta" },
          ],
        },
      ],
    ]);
    const client = {
      api: (url: string) => ({
        get: vi.fn(async () => {
          requested.push(url);
          return responses.get(url);
        }),
      }),
    };
    const context = {
      msGraphClientFactory: {
        getClient: vi.fn(async () => client),
      },
    } as unknown as BaseComponentContext;

    const teams = await loadJoinedTeamsWithGraph(context);

    expect(requested).toEqual(["/me/joinedTeams", "/next-page"]);
    expect(teams.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("filters search and archived teams before paging", () => {
    const page = getLocalTeamPickerPage(
      [
        team("a", { displayName: "Engineering", description: "Platform" }),
        team("b", { displayName: "Engineering Archive", isArchived: true }),
        team("c", { displayName: "Finance" }),
      ],
      "engineering",
      0,
      25,
      false,
    );

    expect(page.teams.map((item) => item.id)).toEqual(["a"]);
    expect(page.total).toBe(1);
    expect(page.hasMore).toBe(false);
  });

  it("returns local pages from the matching catalogue", () => {
    const page = getLocalTeamPickerPage(
      [team("a"), team("b"), team("c")],
      "",
      1,
      1,
      false,
    );

    expect(page.teams.map((item) => item.id)).toEqual(["b"]);
    expect(page.consumedHits).toBe(1);
    expect(page.hasMore).toBe(true);
  });

  it("merges pages without duplicate team ids", () => {
    expect(
      mergeTeamPickerPages([team("a"), team("b")], [team("b"), team("c")]).map(
        (item) => item.id,
      ),
    ).toEqual(["a", "b", "c"]);
  });
});

