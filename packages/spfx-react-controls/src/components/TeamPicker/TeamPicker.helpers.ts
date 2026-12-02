import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type {
  ITeamPickerPage,
  ITeamPickerPageItem,
} from "./ITeamPickerPage";

export const TEAM_PICKER_PAGE_SIZE = 25;
export const JOINED_TEAMS_ENDPOINT = "/me/joinedTeams";

interface IJoinedTeamsResponse {
  value?: unknown;
  "@odata.nextLink"?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : undefined;
}

/**
 * Maps a Graph team payload onto the picker's public data model.
 */
export function mapGraphTeamToPickerItem(
  value: unknown,
): ITeamPickerPageItem | undefined {
  if (!isRecord(value)) return undefined;

  const id = readString(value.id);
  const displayName = readString(value.displayName);
  if (!id || !displayName) return undefined;

  return {
    id,
    displayName,
    description: readString(value.description),
    visibility: readString(value.visibility),
    isArchived:
      typeof value.isArchived === "boolean" ? value.isArchived : undefined,
    tenantId: readString(value.tenantId),
    webUrl: readString(value.webUrl),
  };
}

/**
 * Parses and de-duplicates a Graph `joinedTeams` collection.
 */
export function parseJoinedTeamsResponse(
  payload: unknown,
): { teams: ITeamPickerPageItem[]; nextLink: string | undefined } {
  if (!isRecord(payload)) {
    return { teams: [], nextLink: undefined };
  }

  const response = payload as IJoinedTeamsResponse;
  const rawTeams = Array.isArray(response.value) ? response.value : [];
  const seen = new Set<string>();
  const teams: ITeamPickerPageItem[] = [];

  for (const rawTeam of rawTeams) {
    const team = mapGraphTeamToPickerItem(rawTeam);
    if (!team || seen.has(team.id)) continue;
    seen.add(team.id);
    teams.push(team);
  }

  return {
    teams,
    nextLink: readString(response["@odata.nextLink"]),
  };
}

/**
 * Loads every Graph page returned by `/me/joinedTeams`.
 *
 * The endpoint does not support OData query parameters, but defensively
 * follows `@odata.nextLink` if Graph returns one.
 */
export async function loadJoinedTeamsWithGraph(
  context: BaseComponentContext,
): Promise<ITeamPickerPageItem[]> {
  const client = await context.msGraphClientFactory.getClient("3");
  const teams: ITeamPickerPageItem[] = [];
  const seenTeamIds = new Set<string>();
  const visitedUrls = new Set<string>();
  let nextUrl = JOINED_TEAMS_ENDPOINT;

  while (nextUrl) {
    if (visitedUrls.has(nextUrl)) {
      throw new Error("Microsoft Graph returned a duplicate joinedTeams page.");
    }
    visitedUrls.add(nextUrl);

    const response = await client.api(nextUrl).get();
    const page = parseJoinedTeamsResponse(response);

    for (const team of page.teams) {
      if (seenTeamIds.has(team.id)) continue;
      seenTeamIds.add(team.id);
      teams.push(team);
    }

    nextUrl = page.nextLink ?? "";
  }

  return teams;
}

/**
 * Searches team name and description, then returns one UI page.
 */
export function getLocalTeamPickerPage(
  teams: readonly ITeamPickerPageItem[],
  searchText: string,
  skip: number,
  top: number,
  includeArchived: boolean,
): ITeamPickerPage {
  const query = searchText.trim().toLocaleLowerCase();
  const matches = teams.filter((team) => {
    if (!includeArchived && team.isArchived) return false;
    if (!query) return true;

    return (
      team.displayName.toLocaleLowerCase().includes(query) ||
      team.description?.toLocaleLowerCase().includes(query) === true
    );
  });
  const safeSkip = Math.max(0, Math.floor(skip));
  const safeTop = Math.max(1, Math.floor(top));
  const page = matches.slice(safeSkip, safeSkip + safeTop);

  return {
    teams: page,
    hasMore: safeSkip + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
}

/**
 * Appends teams while de-duplicating by Graph team id.
 */
export function mergeTeamPickerPages<T extends { id: string }>(
  existing: readonly T[],
  incoming: readonly T[],
): T[] {
  if (incoming.length === 0) return [...existing];

  const seen = new Set(existing.map((team) => team.id));
  const merged = [...existing];

  for (const team of incoming) {
    if (seen.has(team.id)) continue;
    seen.add(team.id);
    merged.push(team);
  }

  return merged;
}

export function isGraphThrottlingError(error: unknown): boolean {
  if (!isRecord(error)) return false;
  return (error.statusCode ?? error.status) === 429;
}

