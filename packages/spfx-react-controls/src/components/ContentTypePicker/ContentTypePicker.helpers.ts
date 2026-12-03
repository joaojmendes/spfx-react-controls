import { SPHttpClient } from '@microsoft/sp-http';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { escapeODataString } from '../FieldPicker/FieldPicker.helpers';
import type {
  IContentTypePickerContentType,
  IContentTypePickerQueryOptions,
} from './IContentTypePickerProps';

const LIST_ID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const CONTENT_TYPE_FIELDS = 'Id,StringId,Name,Description,Group,Hidden,ReadOnly,DocumentTemplate,DocumentTemplateUrl';

function buildContentTypesUrl(query: IContentTypePickerQueryOptions): URL {
  if (!query.webAbsoluteUrl) throw new Error('The target SharePoint web URL is required.');

  const listId = query.listId?.trim().replace(/^\{(.*)\}$/, '$1');
  if (listId && !LIST_ID_PATTERN.test(listId)) throw new Error('Invalid SharePoint list ID.');

  const url = new URL(query.webAbsoluteUrl);
  const scope = listId ? `/lists(guid'${listId}')` : '';
  url.pathname = `${url.pathname.replace(/\/+$/, '')}/_api/web${scope}/ContentTypes`;
  url.search = '';
  url.hash = '';
  url.searchParams.set('$select', CONTENT_TYPE_FIELDS);
  if (query.orderBy) url.searchParams.set('$orderby', query.orderBy);

  const explicitFilter = query.filter?.trim();
  const group = query.group?.trim();
  const filters = explicitFilter ? [explicitFilter] : [
    ...(group ? [`Group eq '${escapeODataString(group)}'`] : []),
    ...(query.includeHidden === false ? ['Hidden eq false'] : []),
    ...(query.includeReadOnly === false ? ['ReadOnly eq false'] : []),
  ];
  if (filters.length > 0) url.searchParams.set('$filter', filters.join(' and '));
  return url;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null
    ? value as Record<string, unknown>
    : undefined;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

function readContentType(value: unknown): IContentTypePickerContentType | undefined {
  const row = asRecord(value);
  if (!row) return undefined;
  const id = readString(row.StringId) || readString(asRecord(row.Id)?.StringValue);
  if (!id) return undefined;
  return {
    Id: { StringValue: id },
    StringId: id,
    Name: readString(row.Name),
    Description: readString(row.Description),
    Group: readString(row.Group),
    Hidden: typeof row.Hidden === 'boolean' ? row.Hidden : undefined,
    ReadOnly: typeof row.ReadOnly === 'boolean' ? row.ReadOnly : undefined,
    DocumentTemplate: readString(row.DocumentTemplate),
    DocumentTemplateUrl: readString(row.DocumentTemplateUrl),
  };
}

/** Loads the catalog, following SharePoint's continuation links. */
export async function loadContentTypesWithRest(
  client: BaseComponentContext['spHttpClient'] | undefined,
  query: IContentTypePickerQueryOptions,
  signal: AbortSignal,
): Promise<IContentTypePickerContentType[]> {
  if (!client) throw new Error('The SPFx context or a custom content type loader is required.');

  const firstUrl = buildContentTypesUrl(query);
  const visited = new Set<string>();
  const contentTypes: IContentTypePickerContentType[] = [];
  let url: URL | undefined = firstUrl;

  while (url && !signal.aborted) {
    if (url.origin !== firstUrl.origin || visited.has(url.href)) {
      throw new Error('Invalid SharePoint content type continuation link.');
    }
    visited.add(url.href);
    const response = await client.get(url.href, SPHttpClient.configurations.v1, {
      headers: { Accept: 'application/json;odata.metadata=none' },
      signal,
    });
    if (!response.ok) throw new Error(`SharePoint returned HTTP ${response.status}.`);

    const body = asRecord(await response.json());
    const verbose = asRecord(body?.d);
    const rows = body?.value ?? verbose?.results;
    if (!Array.isArray(rows)) throw new Error('Invalid SharePoint content type response.');
    for (const row of rows) {
      const contentType = readContentType(row);
      if (contentType) contentTypes.push(contentType);
    }
    const next = readString(body?.['@odata.nextLink'] ?? body?.['odata.nextLink'] ?? verbose?.__next);
    url = next ? new URL(next, url) : undefined;
  }

  return contentTypes;
}
