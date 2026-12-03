import type { IPeopleSearchPage, IPeopleSearchPageItem } from "./IPeopleSearchPage";

/**
 * Default page size used for people discovery and search.
 * The Graph Search API accepts up to 25 results per page for the `person`
 * entity type; keeping the default at 25 matches the other library pickers.
 */
export const PEOPLE_PICKER_PAGE_SIZE = 25;

/**
 * Query string used for the default (no search text) discovery experience.
 *
 * The Microsoft Search API requires a non-empty `queryString`; an empty string
 * is rejected. A bare `*` is a valid KQL free-text expression that matches
 * every indexed item, so it is used to surface the first page of people the
 * signed-in user can already see. Results remain security-trimmed by the
 * service, so this is a *discovery* view — not an exhaustive directory dump.
 */
export const PEOPLE_PICKER_DISCOVERY_QUERY = "*";

/** Shape of the `POST /search/query` request body used by the picker. */
export interface IGraphPeopleSearchRequestBody {
  requests: {
    entityTypes: string[];
    query: { queryString: string };
    from: number;
    size: number;
    fields?: string[];
  }[];
}

/**
 * Builds the `POST /v1.0/search/query` body for a person search.
 *
 * @param query - Raw user input. Blank input falls back to the discovery query.
 * @param from - 0-based offset of the first result to return.
 * @param size - Number of results to request.
 */
export function buildPeopleSearchRequestBody(
  query: string,
  from: number,
  size: number,
): IGraphPeopleSearchRequestBody {
  const trimmed = query.trim();
  return {
    requests: [
      {
        entityTypes: ["person"],
        query: {
          queryString:
            trimmed.length > 0 ? trimmed : PEOPLE_PICKER_DISCOVERY_QUERY,
        },
        from: Math.max(0, Math.floor(from)),
        size: Math.max(1, Math.floor(size)),
        fields: [
          "id",
          "displayName",
          "mail",
          "userPrincipalName",
          "jobTitle",
          "department",
        ],
      },
    ],
  };
}

/** Minimal structural view of the Graph person search response we depend on. */
interface IGraphSearchHitResource {
  id?: string | null;
  displayName?: string | null;
  mail?: string | null;
  email?: string | null;
  emailAddresses?: unknown;
  userPrincipalName?: string | null;
  jobTitle?: string | null;
  department?: string | null;
  webUrl?: string | null;
}

interface IGraphSearchHit {
  hitId?: string | null;
  resource?: IGraphSearchHitResource | null;
}

interface IGraphSearchHitsContainer {
  hits?: IGraphSearchHit[] | null;
  moreResultsAvailable?: boolean | null;
  total?: number | null;
}

interface IGraphSearchResponse {
  value?: { hitsContainers?: IGraphSearchHitsContainer[] | null }[] | null;
  hitsContainers?: IGraphSearchHitsContainer[] | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/**
 * Reads an e-mail address from any of the shapes Graph may return for a person
 * hit: a plain string, an array of strings/objects, or an object wrapper.
 */
function readEmail(value: unknown): string | undefined {
  const direct = readString(value);
  if (direct) return direct;

  if (Array.isArray(value)) {
    for (const entry of value) {
      const email = readEmail(entry);
      if (email) return email;
    }
    return undefined;
  }

  if (isRecord(value)) {
    return (
      readString(value.address) ??
      readString(value.email) ??
      readString(value.emailAddress)
    );
  }

  return undefined;
}

/**
 * Maps a Graph `person` search hit to the picker's strongly typed projection.
 * Returns `undefined` when the hit has no usable identifier or display name.
 */
export function mapSearchHitToPerson(
  hit: IGraphSearchHit,
): IPeopleSearchPageItem | undefined {
  const resource = hit.resource;
  if (!resource) return undefined;

  const id = readString(resource.id) ?? readString(hit.hitId);
  const mail =
    readEmail(resource.mail) ??
    readEmail(resource.email) ??
    readEmail(resource.emailAddresses);
  const displayName = readString(resource.displayName) ?? mail;
  if (!id || !displayName) return undefined;

  return {
    id,
    displayName,
    mail,
    userPrincipalName: readString(resource.userPrincipalName),
    jobTitle: readString(resource.jobTitle),
    department: readString(resource.department),
    webUrl: readString(resource.webUrl),
  };
}

/**
 * Normalises a raw `POST /search/query` response into a page of people.
 *
 * Handles both the documented `{ value: [{ hitsContainers }] }` envelope and a
 * bare `{ hitsContainers }` payload, and de-duplicates hits by person id.
 *
 * `consumedHits` reports how many raw hits the page contained *before*
 * filtering, because Graph paginates over original hit positions.
 */
export function parsePeopleSearchResponse(
  response: unknown,
): IPeopleSearchPage {
  if (!isRecord(response)) {
    return { people: [], hasMore: false, consumedHits: 0 };
  }

  const typed = response as IGraphSearchResponse;
  const container =
    typed.value?.[0]?.hitsContainers?.[0] ??
    typed.hitsContainers?.[0] ??
    undefined;

  if (!container) {
    return { people: [], hasMore: false, consumedHits: 0 };
  }

  const rawHits = container.hits ?? [];
  const seen = new Set<string>();
  const people: IPeopleSearchPageItem[] = [];

  for (const hit of rawHits) {
    const person = mapSearchHitToPerson(hit);
    if (!person || seen.has(person.id)) continue;
    seen.add(person.id);
    people.push(person);
  }

  return {
    people,
    hasMore: Boolean(container.moreResultsAvailable),
    consumedHits: rawHits.length,
    total: typeof container.total === "number" ? container.total : undefined,
  };
}

/**
 * Appends `incoming` to `existing`, dropping duplicates by `id` while
 * preserving the original order.
 */
export function mergePeoplePages<T extends { id: string }>(
  existing: T[],
  incoming: T[],
): T[] {
  if (incoming.length === 0) return existing;

  const seen = new Set(existing.map((item) => item.id));
  const merged = [...existing];

  for (const item of incoming) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }

  return merged;
}

/**
 * Returns `true` when the error looks like Graph throttling (HTTP 429).
 */
export function isThrottlingError(error: unknown): boolean {
  if (!isRecord(error)) return false;
  const status = error.statusCode ?? error.status;
  return status === 429;
}

/** Maximum number of users fetched in a single `/users` request (Graph caps `$top` at 999). */
export const PEOPLE_PICKER_MAX_TOP = 999;

/**
 * Builds the OData `$filter` used by the Graph `/users` directory search.
 *
 * Returns `undefined` for a blank query, which lists the directory from the top
 * (default discovery). Single quotes are escaped per OData rules so a query
 * cannot break out of the string literal.
 */
export function buildPeopleFilter(query: string): string | undefined {
  const trimmed = query.trim();
  if (trimmed.length === 0) return undefined;

  const escaped = trimmed.replace(/'/g, "''");
  return `startswith(displayName,'${escaped}') or startswith(mail,'${escaped}') or startswith(userPrincipalName,'${escaped}')`;
}

/**
 * Maps a Graph `/users` item onto the picker's strongly typed projection.
 * Returns `undefined` when the item has no usable identifier or display name.
 */
export function mapGraphUserToPerson(
  value: unknown,
): IPeopleSearchPageItem | undefined {
  if (!isRecord(value)) return undefined;

  const id = readString(value.id);
  const mail = readEmail(value.mail) ?? readEmail(value.emailAddresses);
  const displayName = readString(value.displayName) ?? mail;
  if (!id || !displayName) return undefined;

  return {
    id,
    displayName,
    mail,
    userPrincipalName: readString(value.userPrincipalName),
    jobTitle: readString(value.jobTitle),
    department: readString(value.department),
    webUrl: readString(value.webUrl),
  };
}

/**
 * Builds a SharePoint-hosted profile photo URL for a person.
 *
 * SharePoint exposes every user's photo (or a default silhouette) at
 * `/_layouts/15/userphoto.aspx?size=M&accountname=<upn>`. Using a plain URL
 * keeps the picker cheap: one `<img>` per visible person instead of a Graph
 * `/photo/$value` round-trip, and Fluent `Avatar` falls back to initials when
 * the photo is unavailable.
 */
export function buildUserPhotoUrl(
  webAbsoluteUrl: string | undefined,
  accountName: string | undefined,
): string | undefined {
  const base = webAbsoluteUrl?.trim();
  const name = accountName?.trim();
  if (!base || !name) return undefined;

  return `${base.replace(/\/+$/, "")}/_layouts/15/userphoto.aspx?size=M&accountname=${encodeURIComponent(name)}`;
}
