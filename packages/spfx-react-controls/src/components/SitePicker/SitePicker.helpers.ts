import type { ISiteSearchPage, ISiteSearchPageItem } from "./ISiteSearchPage";

/**
 * Default page size used for site discovery and search.
 * The Graph Search API accepts up to 1000 for the `site` entity type; 25 keeps
 * the first paint fast and matches the documented best practice.
 */
export const SITE_PICKER_PAGE_SIZE = 25;

/**
 * Query string used for the default (no search text) discovery experience.
 *
 * The Microsoft Search API requires a non-empty `queryString`; an empty string
 * is rejected. A bare `*` is a valid KQL free-text expression that matches
 * every indexed item, so it is used to surface the first page of sites the
 * signed-in user can already see. Results remain security-trimmed by the
 * service, so this is a *discovery* view — not an exhaustive inventory.
 */
export const SITE_PICKER_DISCOVERY_QUERY = "*";

/** Shape of the `POST /search/query` request body used by the picker. */
export interface IGraphSearchRequestBody {
  requests: {
    entityTypes: string[];
    query: { queryString: string };
    from: number;
    size: number;
    fields?: string[];
  }[];
}

/**
 * Builds the `POST /v1.0/search/query` body for a site search.
 *
 * @param query - Raw user input. Blank input falls back to the discovery query.
 * @param from - 0-based offset of the first result to return.
 * @param size - Number of results to request.
 */
export function buildSiteSearchRequestBody(
  query: string,
  from: number,
  size: number,
): IGraphSearchRequestBody {
  const trimmed = query.trim();
  return {
    requests: [
      {
        entityTypes: ["site"],
        query: { queryString: trimmed.length > 0 ? trimmed : SITE_PICKER_DISCOVERY_QUERY },
        from: Math.max(0, Math.floor(from)),
        size: Math.max(1, Math.floor(size)),
        fields: ["id", "displayName", "name", "description", "webUrl"],
      },
    ],
  };
}

/** Minimal structural view of the Graph search response we depend on. */
interface IGraphSearchHitResource {
  id?: string | null;
  displayName?: string | null;
  name?: string | null;
  description?: string | null;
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
 * Maps a Graph `site` search hit to the picker's strongly typed projection.
 * Returns `undefined` when the hit has no usable identifier or URL.
 */
export function mapSearchHitToSite(hit: IGraphSearchHit): ISiteSearchPageItem | undefined {
  const resource = hit.resource;
  if (!resource) return undefined;

  const id = readString(resource.id) ?? readString(hit.hitId);
  const webUrl = readString(resource.webUrl);
  if (!id || !webUrl) return undefined;

  const displayName =
    readString(resource.displayName) ?? readString(resource.name) ?? webUrl;

  return {
    id,
    displayName,
    webUrl,
    description: readString(resource.description),
  };
}

/**
 * Normalises a raw `POST /search/query` response into a page of sites.
 *
 * Handles both the documented `{ value: [{ hitsContainers }] }` envelope and a
 * bare `{ hitsContainers }` payload, and de-duplicates hits by site id.
 *
 * `consumedHits` reports how many raw hits the page contained *before*
 * filtering, because Graph paginates over original hit positions.
 */
export function parseSiteSearchResponse(response: unknown): ISiteSearchPage {
  if (!isRecord(response)) {
    return { sites: [], hasMore: false, consumedHits: 0 };
  }

  const typed = response as IGraphSearchResponse;
  const container =
    typed.value?.[0]?.hitsContainers?.[0] ?? typed.hitsContainers?.[0] ?? undefined;

  if (!container) {
    return { sites: [], hasMore: false, consumedHits: 0 };
  }

  const rawHits = container.hits ?? [];
  const seen = new Set<string>();
  const sites: ISiteSearchPageItem[] = [];

  for (const hit of rawHits) {
    const site = mapSearchHitToSite(hit);
    if (!site || seen.has(site.id)) continue;
    seen.add(site.id);
    sites.push(site);
  }

  return {
    sites,
    hasMore: Boolean(container.moreResultsAvailable),
    consumedHits: rawHits.length,
    total: typeof container.total === "number" ? container.total : undefined,
  };
}

/**
 * Appends `incoming` to `existing`, dropping duplicates by `id` while
 * preserving the original order.
 */
export function mergeSitePages<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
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
