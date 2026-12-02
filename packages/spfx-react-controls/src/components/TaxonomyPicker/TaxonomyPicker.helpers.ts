import type {
  ITaxonomyPickerLabel,
  ITaxonomyPickerPage,
  ITaxonomyPickerPageItem,
  ITaxonomyPickerTerm,
} from "./ITaxonomyPickerPage";

/** Default page size used for term discovery. */
export const TAXONOMY_PICKER_PAGE_SIZE = 25;

/** Minimal structural view of a term store label row. */
interface ITermStoreLabelRow {
  name?: string | null;
  languageTag?: string | null;
  isDefault?: boolean | null;
}

/** Minimal structural view of a term store term row. */
interface ITermStoreTermRow {
  id?: string | null;
  labels?: ITermStoreLabelRow[] | null;
  childrenCount?: number | null;
  isDeprecated?: boolean | null;
  isAvailableForTagging?: boolean | ITermStoreTaggingRow[] | null;
  lastModifiedDateTime?: string | null;
}

/** `isAvailableForTagging` is reported per term set by the v2.1 API. */
interface ITermStoreTaggingRow {
  setId?: string | null;
  isAvailable?: boolean | null;
}

/** Minimal structural view of the term store response envelope. */
interface ITermStoreTermsResponse {
  value?: ITermStoreTermRow[] | null;
  "@odata.count"?: number | null;
  "@odata.nextLink"?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function readBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function readNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

/** Removes trailing slashes from an absolute URL. */
export function trimTrailingSlashes(value: string): string {
  return value.replace(/\/+$/, "");
}

/**
 * Normalises a term set id to the bare, lower-case GUID form.
 *
 * The term store accepts GUIDs with or without braces and in any casing, but
 * the picker compares ids, so a single canonical form keeps comparisons stable.
 *
 * Tolerates `undefined` / non-string input so a host that forgets to pass
 * `termSetId` gets an empty id (and the picker's "no term set" state) instead
 * of a `TypeError` during render.
 */
export function normaliseTermSetId(termSetId: string | undefined | null): string {
  if (typeof termSetId !== "string") return "";
  return termSetId.trim().replace(/^\{/, "").replace(/\}$/, "").toLowerCase();
}

/**
 * Builds the term store REST URL used to page through terms.
 *
 * Uses the `getLegacyChildren` function, which is the only term store endpoint
 * that supports `$skiptoken` paging and returns the full term projection
 * (`labels`, `childrenCount`, `isDeprecated`, …). The plain
 * `/sets/{id}/terms` collection rejects `$skip` and a `$select` that includes
 * `isAvailableForTagging`, which is why it answered `400 Bad Request`.
 *
 * Without `parentTermId` the request lists the **root terms** of the term set;
 * with it, the request lists the **direct children** of that term. Both are
 * scoped to `termSetId`, so the picker can never escape the configured set.
 *
 * @param webAbsoluteUrl - Absolute URL of the target web.
 * @param termSetId - Id of the term set (braces optional).
 * @param parentTermId - Parent term id, or `undefined` for the root level.
 * @param top - Number of rows to request.
 * @param skiptoken - Continuation token from the previous page, if any.
 */
export function buildTermsRequestUrl(
  webAbsoluteUrl: string,
  termSetId: string,
  parentTermId: string | undefined,
  top: number,
  skiptoken?: string,
): string {
  const base = trimTrailingSlashes(webAbsoluteUrl);
  const set = normaliseTermSetId(termSetId);
  const parent = parentTermId ? normaliseTermSetId(parentTermId) : undefined;

  const path = parent
    ? `/_api/v2.1/termStore/sets/${set}/terms/${parent}/getLegacyChildren`
    : `/_api/v2.1/termStore/sets/${set}/getLegacyChildren`;

  const params = [`$top=${Math.max(1, Math.floor(top))}`];
  if (skiptoken) params.push(`$skiptoken=${encodeURIComponent(skiptoken)}`);

  return `${base}${path}?${params.join("&")}`;
}

/**
 * Extracts the `$skiptoken` continuation token from an `@odata.nextLink`.
 *
 * Returns `undefined` when the link is missing or carries no token, which is
 * how the term store signals the last page.
 */
export function readSkiptoken(nextLink: unknown): string | undefined {
  const link = readString(nextLink);
  if (!link) return undefined;

  const queryIndex = link.indexOf("?");
  if (queryIndex < 0) return undefined;

  const params = new URLSearchParams(link.slice(queryIndex + 1));
  const token = params.get("$skiptoken");
  return token && token.length > 0 ? token : undefined;
}

/**
 * Resolves the display name of a term from its labels.
 *
 * Prefers the label matching `languageTag`, then the term's default label, then
 * the first label the service returned. Returns `undefined` when the term has
 * no usable label.
 */
export function getTermLabel(
  labels: readonly ITaxonomyPickerLabel[] | undefined,
  languageTag?: string,
): string | undefined {
  if (!labels || labels.length === 0) return undefined;

  if (languageTag) {
    const wanted = languageTag.toLowerCase();
    const match = labels.find(
      (label) => label.languageTag?.toLowerCase() === wanted && label.name.length > 0,
    );
    if (match) return match.name;
  }

  const fallback = labels.find((label) => label.isDefault && label.name.length > 0);
  if (fallback) return fallback.name;

  return labels.find((label) => label.name.length > 0)?.name;
}

/**
 * Normalises a raw term store response into a page of picker items.
 *
 * `consumedHits` reports how many raw rows the page contained *before*
 * filtering, because the term store paginates over original row positions.
 *
 * @param response - Parsed JSON body of the terms request.
 * @param requestedTop - Number of rows requested, used to infer `hasMore`.
 * @param languageTag - Preferred label language.
 * @param parentPath - Path segments of the parent term, used to build `path`.
 */
export function parseTermsResponse(
  response: unknown,
  requestedTop = TAXONOMY_PICKER_PAGE_SIZE,
  languageTag?: string,
  parentPath: readonly string[] = [],
): ITaxonomyPickerPage {
  if (!isRecord(response)) {
    return { terms: [], hasMore: false, consumedHits: 0 };
  }

  const typed = response as ITermStoreTermsResponse;
  const rawRows = Array.isArray(typed.value) ? typed.value : [];
  const seen = new Set<string>();
  const terms: ITaxonomyPickerPageItem[] = [];

  for (const row of rawRows) {
    const item = mapTermRow(row, languageTag, parentPath);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    terms.push(item);
  }

  // `$skiptoken` is authoritative: the service only emits `@odata.nextLink`
  // while another page exists. Fall back to the page-size heuristic for
  // responses that omit the link entirely.
  const nextSkiptoken = readSkiptoken(typed["@odata.nextLink"]);
  const hasMore = nextSkiptoken !== undefined || rawRows.length >= Math.max(1, requestedTop);

  return {
    terms,
    hasMore,
    consumedHits: rawRows.length,
    nextSkiptoken,
    total: readNumber(typed["@odata.count"]),
  };
}

function mapTermRow(
  row: ITermStoreTermRow,
  languageTag: string | undefined,
  parentPath: readonly string[],
): ITaxonomyPickerPageItem | undefined {
  const id = readString(row.id);
  if (!id) return undefined;

  const labels = mapLabels(row.labels);
  const name = getTermLabel(labels, languageTag);
  if (!name) return undefined;

  const pathSegments = [...parentPath, name];

  return {
    id: normaliseTermSetId(id),
    name,
    path: pathSegments.join("|"),
    pathSegments,
    childrenCount: readNumber(row.childrenCount),
    isDeprecated: readBoolean(row.isDeprecated),
    isAvailableForTagging: readTaggingFlag(row.isAvailableForTagging),
    lastModifiedDateTime: readString(row.lastModifiedDateTime),
    labels,
  };
}

/**
 * Reads `isAvailableForTagging`, which the v2.1 API reports either as a plain
 * boolean or as one row per term set.
 */
function readTaggingFlag(value: ITermStoreTermRow["isAvailableForTagging"]): boolean | undefined {
  if (typeof value === "boolean") return value;
  if (!Array.isArray(value)) return undefined;

  const row = value.find((entry) => typeof entry?.isAvailable === "boolean");
  return row ? (row.isAvailable as boolean) : undefined;
}

function mapLabels(rows: ITermStoreLabelRow[] | null | undefined): ITaxonomyPickerLabel[] {
  if (!Array.isArray(rows)) return [];

  const labels: ITaxonomyPickerLabel[] = [];
  for (const row of rows) {
    const name = readString(row.name);
    if (!name) continue;
    labels.push({
      name,
      languageTag: readString(row.languageTag),
      isDefault: readBoolean(row.isDefault),
    });
  }
  return labels;
}

/**
 * Appends `incoming` to `existing`, dropping duplicates by `id` while
 * preserving the original order.
 */
export function mergeTermPages<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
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

/** Maps a picker option onto the PnP-compatible `IPickerTerm` shape. */
export function toTaxonomyPickerTerm(term: {
  id: string;
  name: string;
  path: string;
  termSetId: string;
  childrenCount?: number;
  isDeprecated?: boolean;
  isAvailableForTagging?: boolean;
  lastModifiedDateTime?: string;
  labels?: ITaxonomyPickerLabel[];
}): ITaxonomyPickerTerm {
  return {
    key: term.id,
    id: term.id,
    name: term.name,
    path: term.path,
    termSetId: term.termSetId,
    childrenCount: term.childrenCount,
    isDeprecated: term.isDeprecated,
    isAvailableForTagging: term.isAvailableForTagging,
    lastModifiedDateTime: term.lastModifiedDateTime,
    labels: term.labels,
  };
}

/**
 * Returns `true` when the error looks like SharePoint throttling.
 *
 * SharePoint signals throttling with HTTP 429 or a 503 carrying `Retry-After`.
 */
export function isThrottlingError(error: unknown): boolean {
  if (!isRecord(error)) return false;
  const status = error.statusCode ?? error.status;
  return status === 429 || status === 503;
}
