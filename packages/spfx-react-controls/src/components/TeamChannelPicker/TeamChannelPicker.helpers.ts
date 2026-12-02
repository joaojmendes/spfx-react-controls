import type { BaseComponentContext } from "@microsoft/sp-component-base";
import type {
  ITeamChannelPickerPage,
  ITeamChannelPickerPageItem,
} from "./ITeamChannelPickerPage";

export const TEAM_CHANNEL_PICKER_PAGE_SIZE = 25;

const CHANNEL_SELECT_FIELDS = [
  "id",
  "displayName",
  "description",
  "membershipType",
  "isArchived",
  "isFavoriteByDefault",
  "tenantId",
  "webUrl",
] as const;

interface IChannelCollectionResponse {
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

export function buildTeamChannelsEndpoint(teamId: string): string {
  const trimmedTeamId = teamId.trim();
  if (!trimmedTeamId) {
    throw new Error("teamId is required to load Microsoft Teams channels.");
  }
  return `/teams/${encodeURIComponent(trimmedTeamId)}/channels`;
}

/** Maps a Microsoft Graph channel payload onto the public picker model. */
export function mapGraphChannelToPickerItem(
  value: unknown,
  teamId: string,
): ITeamChannelPickerPageItem | undefined {
  if (!isRecord(value)) return undefined;

  const id = readString(value.id);
  const displayName = readString(value.displayName);
  if (!id || !displayName) return undefined;

  return {
    id,
    teamId,
    displayName,
    description: readString(value.description),
    membershipType: readString(value.membershipType),
    isArchived:
      typeof value.isArchived === "boolean" ? value.isArchived : undefined,
    isFavoriteByDefault:
      typeof value.isFavoriteByDefault === "boolean"
        ? value.isFavoriteByDefault
        : undefined,
    tenantId: readString(value.tenantId),
    webUrl: readString(value.webUrl),
  };
}

/** Parses and de-duplicates one Graph channel collection page. */
export function parseTeamChannelsResponse(
  payload: unknown,
  teamId: string,
): { channels: ITeamChannelPickerPageItem[]; nextLink: string | undefined } {
  if (!isRecord(payload)) {
    return { channels: [], nextLink: undefined };
  }

  const response = payload as IChannelCollectionResponse;
  const rawChannels = Array.isArray(response.value) ? response.value : [];
  const seen = new Set<string>();
  const channels: ITeamChannelPickerPageItem[] = [];

  for (const rawChannel of rawChannels) {
    const channel = mapGraphChannelToPickerItem(rawChannel, teamId);
    if (!channel || seen.has(channel.id)) continue;
    seen.add(channel.id);
    channels.push(channel);
  }

  return {
    channels,
    nextLink: readString(response["@odata.nextLink"]),
  };
}

/**
 * Loads every channel page Graph returns for a team.
 *
 * `GET /teams/{teamId}/channels` security-trims private and shared channels for
 * the delegated user, so it returns only channels the signed-in user can access.
 */
export async function loadTeamChannelsWithGraph(
  context: BaseComponentContext,
  teamId: string,
): Promise<ITeamChannelPickerPageItem[]> {
  const client = await context.msGraphClientFactory.getClient("3");
  const endpoint = buildTeamChannelsEndpoint(teamId);
  const channels: ITeamChannelPickerPageItem[] = [];
  const seenChannelIds = new Set<string>();
  const visitedUrls = new Set<string>();
  let nextUrl: string | undefined = endpoint;
  let firstPage = true;

  while (nextUrl) {
    if (visitedUrls.has(nextUrl)) {
      throw new Error("Microsoft Graph returned a duplicate channels page.");
    }
    visitedUrls.add(nextUrl);

    let request = client
      .api(nextUrl)
      .header("Prefer", "include-unknown-enum-members");

    if (firstPage) {
      request = request.select(CHANNEL_SELECT_FIELDS.join(","));
    }

    const response = await request.get();
    const page = parseTeamChannelsResponse(response, teamId);

    for (const channel of page.channels) {
      if (seenChannelIds.has(channel.id)) continue;
      seenChannelIds.add(channel.id);
      channels.push(channel);
    }

    nextUrl = page.nextLink;
    firstPage = false;
  }

  return channels;
}

/** Filters a cached channel catalogue and returns a local UI page. */
export function getLocalTeamChannelPickerPage(
  channels: readonly ITeamChannelPickerPageItem[],
  searchText: string,
  skip: number,
  top: number,
  includeArchived: boolean,
): ITeamChannelPickerPage {
  const query = searchText.trim().toLocaleLowerCase();
  const matches = channels.filter((channel) => {
    if (!includeArchived && channel.isArchived) return false;
    if (!query) return true;

    return (
      channel.displayName.toLocaleLowerCase().includes(query) ||
      channel.description?.toLocaleLowerCase().includes(query) === true ||
      channel.membershipType?.toLocaleLowerCase().includes(query) === true
    );
  });
  const safeSkip = Math.max(0, Math.floor(skip));
  const safeTop = Math.max(1, Math.floor(top));
  const page = matches.slice(safeSkip, safeSkip + safeTop);

  return {
    channels: page,
    hasMore: safeSkip + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
}

/** Appends channels while de-duplicating by channel id. */
export function mergeTeamChannelPickerPages<T extends { id: string }>(
  existing: readonly T[],
  incoming: readonly T[],
): T[] {
  if (incoming.length === 0) return [...existing];

  const seen = new Set(existing.map((channel) => channel.id));
  const merged = [...existing];

  for (const channel of incoming) {
    if (seen.has(channel.id)) continue;
    seen.add(channel.id);
    merged.push(channel);
  }

  return merged;
}

export function isGraphThrottlingError(error: unknown): boolean {
  if (!isRecord(error)) return false;
  return (error.statusCode ?? error.status) === 429;
}

