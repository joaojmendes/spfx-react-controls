import type { IFolderPickerFolder, IFolderPickerPage, IFolderPickerPageItem } from "./IFolderPickerPage";

/**
 * Default page size used for folder discovery and search.
 *
 * SharePoint REST returns at most 100 rows per request by default; 25 keeps the
 * first paint fast and matches the `SitePicker` / `ListPicker` default.
 */
export const FOLDER_PICKER_PAGE_SIZE = 25;

/** Query options that shape the folders REST request. */
export interface IFolderPickerQueryOptions {
  /** Server-relative URL of the folder whose children are listed. */
  folderServerRelativeUrl: string;
}

/** A single segment of the folder path rendered above the picker. */
export interface IFolderPickerPathSegment {
  /** Display name of the segment. */
  name: string;
  /** Server-relative URL of the folder the segment points at. */
  serverRelativeUrl: string;
  /** `true` for the segment that represents the folder currently browsed. */
  isCurrent: boolean;
}

/** Minimal structural view of a SharePoint folder row we depend on. */
interface ISharePointFolderRow {
  Name?: string | null;
  ServerRelativeUrl?: string | null;
  ItemCount?: number | null;
  TimeLastModified?: string | null;
}

/** Minimal structural view of the SharePoint REST response envelope. */
interface ISharePointFoldersResponse {
  value?: ISharePointFolderRow[] | null;
  "@odata.nextLink"?: string | null;
  "odata.nextLink"?: string | null;
  d?: {
    results?: ISharePointFolderRow[] | null;
    __next?: string | null;
  } | null;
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

/** Removes trailing slashes from a server-relative or absolute URL. */
export function trimTrailingSlashes(value: string): string {
  const trimmed = value.replace(/\/+$/, "");
  return trimmed || (value.startsWith("/") ? "/" : "");
}

/**
 * Percent-encodes a server-relative folder path for use inside a REST URL.
 *
 * SharePoint resolves `GetFolderByServerRelativeUrl` against the literal path,
 * so the `/` separators must stay unencoded — encoding them (`%2F`) makes the
 * endpoint return `404`. Only the characters that would break the URL (spaces,
 * `#`, `?`, `%`, …) are escaped, segment by segment.
 */
export function encodeFolderPath(serverRelativeUrl: string): string {
  return serverRelativeUrl
    .split("/")
    .map((segment) => encodeURIComponent(segment).replace(/'/g, "''"))
    .join("/");
}

/** Returns the last path segment of a server-relative URL. */
export function getFolderName(serverRelativeUrl: string): string {
  const trimmed = trimTrailingSlashes(serverRelativeUrl);
  const index = trimmed.lastIndexOf("/");
  return index >= 0 ? trimmed.slice(index + 1) : trimmed;
}

/**
 * Builds the SharePoint REST URL used to page through folders.
 *
 * Without a search term the request lists the **direct children** of the
 * current folder. With a search term it switches to `/_api/web/folders`, which
 * returns every folder in the web, and bounds the result set to the current
 * folder with `startswith(ServerRelativeUrl, '<current>/')` so the search is
 * recursive but never escapes the browsed subtree.
 *
 * @param webAbsoluteUrl - Absolute URL of the target web.
 * @param options - Query options (the folder being browsed).
 * @param skip - Number of rows to skip (0-based offset).
 * @param top - Number of rows to request.
 * @param searchText - Optional search term.
 */
export function buildFoldersRequestUrl(
  webAbsoluteUrl: string,
  options: IFolderPickerQueryOptions,
  skip: number,
  top: number,
  searchText = "",
): string {
  const base = trimTrailingSlashes(webAbsoluteUrl);
  const select = ["Name", "ServerRelativeUrl", "ItemCount", "TimeLastModified"];
  const params: string[] = [
    `$select=${encodeURIComponent(select.join(","))}`,
    `$top=${Math.max(1, Math.floor(top))}`,
    `$skip=${Math.max(0, Math.floor(skip))}`,
    "$orderby=Name",
  ];

  const term = searchText.trim();
  if (term.length > 0) {
    const scope = trimTrailingSlashes(options.folderServerRelativeUrl);
    const scopePrefix = scope === "/" ? "/" : `${scope}/`;
    const filter = [
      `substringof('${escapeODataString(term)}',Name)`,
      `startswith(ServerRelativeUrl,'${escapeODataString(scopePrefix)}')`,
    ].join(" and ");
    params.push(`$filter=${encodeURIComponent(filter)}`);
    return `${base}/_api/web/folders?${params.join("&")}`;
  }

  const root = trimTrailingSlashes(options.folderServerRelativeUrl) || "/";
  const folder = encodeFolderPath(root);
  return `${base}/_api/web/GetFolderByServerRelativeUrl('${folder}')/Folders?${params.join("&")}`;
}

/**
 * Normalises a raw SharePoint folders response into a page of picker options.
 *
 * `consumedHits` reports how many raw rows the page contained *before*
 * filtering, because SharePoint paginates over original row positions.
 *
 * @param response - Parsed JSON body of the folders request.
 * @param requestedTop - Number of rows requested, used to infer `hasMore`.
 */
export function parseFoldersResponse(
  response: unknown,
  requestedTop = FOLDER_PICKER_PAGE_SIZE,
): IFolderPickerPage {
  if (!isRecord(response)) {
    return { folders: [], hasMore: false, consumedHits: 0 };
  }

  const typed = response as ISharePointFoldersResponse;
  const verboseRows = typed.d?.results;
  const rawRows = Array.isArray(typed.value)
    ? typed.value
    : Array.isArray(verboseRows)
      ? verboseRows
      : [];
  const seen = new Set<string>();
  const folders: IFolderPickerPageItem[] = [];

  for (const row of rawRows) {
    const item = mapFolderRow(row);
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    folders.push(item);
  }

  // SharePoint REST has no `moreResultsAvailable` flag. A full page means
  // another page may exist; a short page means the end was reached. An
  // `odata.nextLink` is authoritative when the service provides one.
  const hasNextLink =
    readString(typed["@odata.nextLink"]) !== undefined ||
    readString(typed["odata.nextLink"]) !== undefined ||
    readString(typed.d?.__next) !== undefined;
  const hasMore = hasNextLink || rawRows.length >= Math.max(1, requestedTop);

  return { folders, hasMore, consumedHits: rawRows.length };
}

function mapFolderRow(row: ISharePointFolderRow): IFolderPickerPageItem | undefined {
  const serverRelativeUrl = readString(row.ServerRelativeUrl);
  if (!serverRelativeUrl) return undefined;

  const name = readString(row.Name) ?? getFolderName(serverRelativeUrl);
  if (!name) return undefined;

  return {
    id: serverRelativeUrl,
    name,
    serverRelativeUrl,
    itemCount: typeof row.ItemCount === "number" ? row.ItemCount : undefined,
    timeLastModified: readString(row.TimeLastModified),
  };
}

/**
 * Appends `incoming` to `existing`, dropping duplicates by `id` while
 * preserving the original order.
 */
export function mergeFolderPages<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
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
 * Builds the breadcrumb path from the root folder down to the current folder.
 *
 * The first segment always represents the root folder, so the path is never
 * empty when a root is known.
 */
export function buildFolderPath(
  rootServerRelativeUrl: string,
  currentServerRelativeUrl: string,
): IFolderPickerPathSegment[] {
  const root = trimTrailingSlashes(rootServerRelativeUrl);
  const current = trimTrailingSlashes(currentServerRelativeUrl);

  if (!root) {
    return current
      ? [{ name: getFolderName(current), serverRelativeUrl: current, isCurrent: true }]
      : [];
  }

  const segments: IFolderPickerPathSegment[] = [
    {
      name: getFolderName(root) || root,
      serverRelativeUrl: root,
      isCurrent: root === current,
    },
  ];

  if (current === root || !current.startsWith(`${root}/`)) return segments;

  let accumulated = root;
  for (const part of current.slice(root.length + 1).split("/")) {
    if (!part) continue;
    accumulated = `${accumulated}/${part}`;
    segments.push({
      name: part,
      serverRelativeUrl: accumulated,
      isCurrent: accumulated === current,
    });
  }

  return segments;
}

/**
 * Returns the parent folder of `currentServerRelativeUrl`, clamped to the root.
 *
 * Returns `undefined` when the current folder already is the root, so callers
 * can disable the "go up" action.
 */
export function getParentFolderUrl(
  rootServerRelativeUrl: string,
  currentServerRelativeUrl: string,
): string | undefined {
  const root = trimTrailingSlashes(rootServerRelativeUrl);
  const current = trimTrailingSlashes(currentServerRelativeUrl);
  if (!current || current === root) return undefined;

  const index = current.lastIndexOf("/");
  if (index <= 0) return undefined;

  const parent = current.slice(0, index);
  if (root && parent !== root && !parent.startsWith(`${root}/`)) return undefined;
  return parent;
}

/** Maps a picker option onto the PnP-compatible `IFolder` shape. */
export function toFolderPickerFolder(folder: {
  name: string;
  serverRelativeUrl: string;
}): IFolderPickerFolder {
  return { Name: folder.name, ServerRelativeUrl: folder.serverRelativeUrl };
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

/** Preserves actionable request failures instead of hiding the HTTP status. */
export function getFoldersErrorMessage(error: unknown): string {
  return error instanceof Error && error.message.length > 0
    ? error.message
    : "Unable to load folders. Please try again.";
}
