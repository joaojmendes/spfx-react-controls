import type { IListPickerPage, IListPickerPageItem } from "./IListPickerPage";

/**
 * Sort order supported by the SharePoint lists REST query.
 *
 * Mirrors the `LibsOrderBy` enum of the PnP `ListPicker` control so hosts can
 * migrate without changing their code.
 */
export enum LibsOrderBy {
  /** Order by list id. */
  Id = 1,
  /** Order by list title. */
  Title = 2,
}

/**
 * Default page size used for list discovery and search.
 *
 * SharePoint REST returns at most 100 rows per request by default; 25 keeps the
 * first paint fast and matches the `SitePicker` default.
 */
export const LIST_PICKER_PAGE_SIZE = 25;

/** Base template id of a document library. */
export const DOCUMENT_LIBRARY_BASE_TEMPLATE = 101;

/** Query options that shape the lists REST request. */
export interface IListPickerQueryOptions {
  /** SharePoint BaseTemplate id(s) to include. */
  baseTemplate?: number | number[];
  /** Raw OData filter. Takes precedence over `baseTemplate` / `includeHidden`. */
  filter?: string;
  /** Include hidden lists. Defaults to `true` (PnP parity). */
  includeHidden?: boolean;
  /** Sort order for the result set. */
  orderBy?: LibsOrderBy;
  /** Only return lists containing a content type with this id prefix. */
  contentTypeId?: string;
}

/** Minimal structural view of a SharePoint list row we depend on. */
interface ISharePointListRow {
  Id?: string | null;
  Title?: string | null;
  BaseTemplate?: number | null;
  ItemCount?: number | null;
  LastItemModifiedDate?: string | null;
  ContentTypes?: { Id?: { StringValue?: string | null } | null }[] | null;
}

/** Minimal structural view of the SharePoint REST response envelope. */
interface ISharePointListsResponse {
  value?: ISharePointListRow[] | null;
  "odata.nextLink"?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/** Escapes a value for use inside an OData string literal. */
export function escapeODataString(value: string): string {
  return value.replace(/'/g, "''");
}

/**
 * Builds the OData `$filter` expression for the lists query.
 *
 * Precedence follows the PnP control: an explicit `filter` wins over
 * `baseTemplate` and `includeHidden`. A search term is always appended so the
 * picker can narrow an already filtered set.
 */
export function buildListsFilter(
  options: IListPickerQueryOptions,
  searchText: string,
): string | undefined {
  const clauses: string[] = [];

  const explicitFilter = options.filter?.trim();
  if (explicitFilter) {
    clauses.push(`(${explicitFilter})`);
  } else {
    const templates = normaliseBaseTemplates(options.baseTemplate);
    if (templates.length > 0) {
      const templateClause = templates
        .map((template) => `BaseTemplate eq ${template}`)
        .join(" or ");
      clauses.push(templates.length > 1 ? `(${templateClause})` : templateClause);
    }
    if (options.includeHidden === false) {
      clauses.push("Hidden eq false");
    }
  }

  const term = searchText.trim();
  if (term.length > 0) {
    clauses.push(`substringof('${escapeODataString(term)}',Title)`);
  }

  return clauses.length > 0 ? clauses.join(" and ") : undefined;
}

function normaliseBaseTemplates(baseTemplate: number | number[] | undefined): number[] {
  if (baseTemplate === undefined) return [];
  const values = Array.isArray(baseTemplate) ? baseTemplate : [baseTemplate];
  return values.filter((value) => Number.isFinite(value));
}

/**
 * Builds the SharePoint REST URL used to page through lists.
 *
 * @param webAbsoluteUrl - Absolute URL of the target web.
 * @param options - Query options (base template, filter, ordering, ...).
 * @param skip - Number of rows to skip (0-based offset).
 * @param top - Number of rows to request.
 * @param searchText - Optional search term appended to the filter.
 */
export function buildListsRequestUrl(
  webAbsoluteUrl: string,
  options: IListPickerQueryOptions,
  skip: number,
  top: number,
  searchText = "",
): string {
  const base = webAbsoluteUrl.replace(/\/+$/, "");
  const select = ["Id", "Title", "BaseTemplate", "ItemCount", "LastItemModifiedDate"];
  const params: string[] = [];

  if (options.contentTypeId) {
    select.push("ContentTypes/Id");
    params.push(`$expand=${encodeURIComponent("ContentTypes")}`);
  }

  params.unshift(`$select=${encodeURIComponent(select.join(","))}`);
  params.push(`$top=${Math.max(1, Math.floor(top))}`);
  params.push(`$skip=${Math.max(0, Math.floor(skip))}`);

  if (options.orderBy === LibsOrderBy.Id) params.push("$orderby=Id");
  else if (options.orderBy === LibsOrderBy.Title) params.push("$orderby=Title");

  const filter = buildListsFilter(options, searchText);
  if (filter) params.push(`$filter=${encodeURIComponent(filter)}`);

  return `${base}/_api/web/lists?${params.join("&")}`;
}

/**
 * Normalises a raw SharePoint lists response into a page of picker options.
 *
 * `consumedHits` reports how many raw rows the page contained *before*
 * filtering, because SharePoint paginates over original row positions.
 *
 * @param response - Parsed JSON body of the lists request.
 * @param contentTypeId - Optional content type id prefix used to filter rows.
 * @param requestedTop - Number of rows requested, used to infer `hasMore`.
 */
export function parseListsResponse(
  response: unknown,
  contentTypeId?: string,
  requestedTop = LIST_PICKER_PAGE_SIZE,
): IListPickerPage {
  if (!isRecord(response)) {
    return { lists: [], hasMore: false, consumedHits: 0 };
  }

  const typed = response as ISharePointListsResponse;
  const rawRows = Array.isArray(typed.value) ? typed.value : [];
  const prefix = contentTypeId?.toUpperCase();
  const seen = new Set<string>();
  const lists: IListPickerPageItem[] = [];

  for (const row of rawRows) {
    const item = mapListRow(row, prefix);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    lists.push(item);
  }

  // SharePoint REST has no `moreResultsAvailable` flag. A full page means
  // another page may exist; a short page means the end was reached. An
  // `odata.nextLink` is authoritative when the service provides one.
  const hasNextLink = readString(typed["odata.nextLink"]) !== undefined;
  const hasMore = hasNextLink || rawRows.length >= Math.max(1, requestedTop);

  return { lists, hasMore, consumedHits: rawRows.length };
}

function mapListRow(
  row: ISharePointListRow,
  contentTypePrefix: string | undefined,
): IListPickerPageItem | undefined {
  const id = readString(row.Id);
  const title = readString(row.Title);
  if (!id || !title) return undefined;

  if (contentTypePrefix) {
    const contentTypes = row.ContentTypes ?? [];
    const matches = contentTypes.some((contentType) => {
      const value = readString(contentType?.Id?.StringValue);
      return value !== undefined && value.toUpperCase().startsWith(contentTypePrefix);
    });
    if (!matches) return undefined;
  }

  const baseTemplate = typeof row.BaseTemplate === "number" ? row.BaseTemplate : 0;

  return {
    id,
    title,
    baseTemplate,
    itemCount: typeof row.ItemCount === "number" ? row.ItemCount : undefined,
    lastItemModifiedDate: readString(row.LastItemModifiedDate),
  };
}

/**
 * Appends `incoming` to `existing`, dropping duplicates by `id` while
 * preserving the original order.
 */
export function mergeListPages<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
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
 * Returns `true` when the error looks like SharePoint throttling.
 *
 * SharePoint signals throttling with HTTP 429 or a 503 carrying `Retry-After`.
 */
export function isThrottlingError(error: unknown): boolean {
  if (!isRecord(error)) return false;
  const status = error.statusCode ?? error.status;
  return status === 429 || status === 503;
}
