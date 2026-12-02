import type { IFieldPickerPage, IFieldPickerPageItem } from "./IFieldPickerPage";

/**
 * Sort order supported by the SharePoint fields REST query.
 *
 * Mirrors the `FieldsOrderBy` enum of the PnP `FieldPicker` control so hosts can
 * migrate without changing their code.
 */
export enum FieldsOrderBy {
  /** Order by field display name. */
  Title = "Title",
  /** Order by field internal name. */
  InternalName = "InternalName",
}

/**
 * Default page size used for field discovery and search.
 *
 * SharePoint REST returns at most 100 rows per request by default; 25 keeps the
 * first paint fast and matches the `SitePicker` / `ListPicker` default.
 */
export const FIELD_PICKER_PAGE_SIZE = 25;

/** Query options that shape the fields REST request. */
export interface IFieldPickerQueryOptions {
  /** Id of the list whose fields are listed. Omit for site columns. */
  listId?: string;
  /** Raw OData filter. Takes precedence over `includeHidden` / `includeReadOnly` / `group`. */
  filter?: string;
  /** Include hidden fields. Defaults to `true` (PnP parity). */
  includeHidden?: boolean;
  /** Include read-only fields. Defaults to `true` (PnP parity). */
  includeReadOnly?: boolean;
  /** Only return fields belonging to this group. */
  group?: string;
  /** Sort order for the result set. */
  orderBy?: FieldsOrderBy;
  /** Internal names of fields to hide from the result set. */
  excludeFields?: string[];
}

/** Minimal structural view of a SharePoint field row we depend on. */
interface ISharePointFieldRow {
  Id?: string | null;
  Title?: string | null;
  InternalName?: string | null;
  TypeAsString?: string | null;
  Hidden?: boolean | null;
  ReadOnlyField?: boolean | null;
  Group?: string | null;
  Required?: boolean | null;
}

/** Minimal structural view of the SharePoint REST response envelope. */
interface ISharePointFieldsResponse {
  value?: ISharePointFieldRow[] | null;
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
 * Builds the OData `$filter` expression for the fields query.
 *
 * Precedence follows the PnP control: an explicit `filter` wins over
 * `group`, `includeHidden` and `includeReadOnly`. A search term is always
 * appended so the picker can narrow an already filtered set.
 */
export function buildFieldsFilter(
  options: IFieldPickerQueryOptions,
  searchText: string,
): string | undefined {
  const clauses: string[] = [];

  const explicitFilter = options.filter?.trim();
  if (explicitFilter) {
    clauses.push(`(${explicitFilter})`);
  } else {
    const group = options.group?.trim();
    if (group) {
      clauses.push(`Group eq '${escapeODataString(group)}'`);
    }
    if (options.includeHidden === false) {
      clauses.push("Hidden eq false");
    }
    if (options.includeReadOnly === false) {
      clauses.push("ReadOnlyField eq false");
    }
  }

  const term = searchText.trim();
  if (term.length > 0) {
    const escaped = escapeODataString(term);
    clauses.push(`(substringof('${escaped}',Title) or substringof('${escaped}',InternalName))`);
  }

  return clauses.length > 0 ? clauses.join(" and ") : undefined;
}

/**
 * Builds the SharePoint REST URL used to page through fields.
 *
 * When `listId` is supplied the fields of that list are returned; otherwise the
 * web's site columns are returned — matching the PnP control.
 *
 * @param webAbsoluteUrl - Absolute URL of the target web.
 * @param options - Query options (list id, filter, ordering, ...).
 * @param skip - Number of rows to skip (0-based offset).
 * @param top - Number of rows to request.
 * @param searchText - Optional search term appended to the filter.
 */
export function buildFieldsRequestUrl(
  webAbsoluteUrl: string,
  options: IFieldPickerQueryOptions,
  skip: number,
  top: number,
  searchText = "",
): string {
  const base = webAbsoluteUrl.replace(/\/+$/, "");
  const listId = options.listId?.trim();
  const scope = listId ? `/lists(guid'${listId.replace(/[{}]/g, "")}')` : "";
  const select = [
    "Id",
    "Title",
    "InternalName",
    "TypeAsString",
    "Hidden",
    "ReadOnlyField",
    "Group",
    "Required",
  ];

  const params: string[] = [
    `$select=${encodeURIComponent(select.join(","))}`,
    `$top=${Math.max(1, Math.floor(top))}`,
    `$skip=${Math.max(0, Math.floor(skip))}`,
  ];

  if (options.orderBy === FieldsOrderBy.Title) params.push("$orderby=Title");
  else if (options.orderBy === FieldsOrderBy.InternalName) params.push("$orderby=InternalName");

  const filter = buildFieldsFilter(options, searchText);
  if (filter) params.push(`$filter=${encodeURIComponent(filter)}`);

  return `${base}/_api/web${scope}/fields?${params.join("&")}`;
}

/**
 * Normalises a raw SharePoint fields response into a page of picker options.
 *
 * `consumedHits` reports how many raw rows the page contained *before*
 * filtering, because SharePoint paginates over original row positions.
 *
 * @param response - Parsed JSON body of the fields request.
 * @param excludeFields - Internal names to drop from the result set.
 * @param requestedTop - Number of rows requested, used to infer `hasMore`.
 */
export function parseFieldsResponse(
  response: unknown,
  excludeFields?: readonly string[],
  requestedTop = FIELD_PICKER_PAGE_SIZE,
): IFieldPickerPage {
  if (!isRecord(response)) {
    return { fields: [], hasMore: false, consumedHits: 0 };
  }

  const typed = response as ISharePointFieldsResponse;
  const rawRows = Array.isArray(typed.value) ? typed.value : [];
  const excluded = new Set((excludeFields ?? []).map((name) => name.toLowerCase()));
  const seen = new Set<string>();
  const fields: IFieldPickerPageItem[] = [];

  for (const row of rawRows) {
    const item = mapFieldRow(row);
    if (!item) continue;
    if (excluded.has(item.internalName.toLowerCase())) continue;
    if (seen.has(item.internalName)) continue;
    seen.add(item.internalName);
    fields.push(item);
  }

  // SharePoint REST has no `moreResultsAvailable` flag. A full page means
  // another page may exist; a short page means the end was reached. An
  // `odata.nextLink` is authoritative when the service provides one.
  const hasNextLink = readString(typed["odata.nextLink"]) !== undefined;
  const hasMore = hasNextLink || rawRows.length >= Math.max(1, requestedTop);

  return { fields, hasMore, consumedHits: rawRows.length };
}

function mapFieldRow(row: ISharePointFieldRow): IFieldPickerPageItem | undefined {
  const internalName = readString(row.InternalName);
  if (!internalName) return undefined;

  const id = readString(row.Id) ?? internalName;
  const title = readString(row.Title) ?? internalName;

  return {
    id,
    internalName,
    title,
    typeAsString: readString(row.TypeAsString) ?? "Text",
    hidden: row.Hidden === true,
    readOnly: row.ReadOnlyField === true,
    group: readString(row.Group),
    required: row.Required === true ? true : undefined,
  };
}

/**
 * Appends `incoming` to `existing`, dropping duplicates by `internalName` while
 * preserving the original order.
 */
export function mergeFieldPages<T extends { internalName: string }>(
  existing: T[],
  incoming: T[],
): T[] {
  if (incoming.length === 0) return existing;

  const seen = new Set(existing.map((item) => item.internalName));
  const merged = [...existing];

  for (const item of incoming) {
    if (seen.has(item.internalName)) continue;
    seen.add(item.internalName);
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
