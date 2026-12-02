# SitePicker

A SharePoint site picker that composes the existing [`ItemPicker`](../ItemPicker/ItemPicker.tsx) and feeds it from the **Microsoft Graph Search API** (`POST /v1.0/search/query`, `entityTypes: ["site"]`).

- Opening the picker loads the first page of sites **without requiring search text** (default discovery).
- Typing performs a **debounced, server-side search** that resets pagination.
- Scrolling near the bottom **appends the next server-side page** (true infinite scroll).
- Clearing the search restores the default discovery view.
- Selection is preserved across pagination, searches and reopening.

## Import

```tsx
import { SitePicker } from '@spteck/spfx-react-controls';
import type { ISitePickerOption } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/site-picker`.

## Requirements

| Requirement | Detail |
| --- | --- |
| SPFx context | Wrap the tree in `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)); the picker reads `context.msGraphClientFactory`. Not needed when `searchSites` is supplied. |
| Delegated permission | `Sites.Read.All` — requested through `package-solution.json` `webApiPermissionRequests`. |
| API | `POST /v1.0/search/query` with `entityTypes: ["site"]`. |

Results are **security-trimmed** by Microsoft Graph: the picker shows the sites the signed-in user can already access. Search indexing means the list is **not** an exhaustive inventory of every accessible site.

## Props

### ISitePickerProps

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| selectedOptions | `ISitePickerOption[]` | `[]` | Currently selected sites (controlled). |
| onSelectionChange | `(selectedOptions: ISitePickerOption[]) => void` | — | Fired when the selection changes. |
| maxSelectedOptions | `number` | unlimited | Maximum number of selectable sites. |
| width | `string \| number` | — | CSS width of the picker. |
| className | `string` | — | Extra CSS class on the root container. |
| placeholder | `string` | localized | Search input placeholder. |
| noResultsMessage | `string` | localized | Shown when no sites match. |
| loadingMessage | `string` | localized | Shown while the first page loads. |
| loadingMoreMessage | `string` | localized | Shown while an additional page loads. |
| errorMessage | `string` | localized | Shown when the Graph request fails. |
| retryMessage | `string` | localized | Label of the retry action. |
| searchDebounceMs | `number` | `300` | Debounce applied to the search input. |
| disabled | `boolean` | `false` | Disables the picker. |
| pageSize | `number` | `25` | Sites requested per page (Graph allows up to 1000). |
| searchSites | `(query, from, size) => Promise<ISiteSearchPage>` | — | Override for the Graph call (tests / custom routing). |

### ISitePickerOption

Extends `IItemPickerOption`:

| Field | Type | Description |
| --- | --- | --- |
| id | `string` | Stable Microsoft Graph site id. |
| displayName | `string` | Site display name. |
| webUrl | `string` | Absolute site URL. |
| description | `string \| undefined` | Optional site description. |

## Examples

### Basic usage

```tsx
import * as React from 'react';
import { SitePicker, type ISitePickerOption } from '@spteck/spfx-react-controls';

export const SiteSelector: React.FC = () => {
  const [selected, setSelected] = React.useState<ISitePickerOption[]>([]);

  return (
    <SitePicker
      selectedOptions={selected}
      onSelectionChange={setSelected}
      placeholder="Search sites…"
      width={420}
    />
  );
};
```

### Single selection with a custom page size

```tsx
<SitePicker
  selectedOptions={selected}
  onSelectionChange={setSelected}
  maxSelectedOptions={1}
  pageSize={50}
  searchDebounceMs={400}
/>
```

### Custom messages

```tsx
<SitePicker
  selectedOptions={selected}
  onSelectionChange={setSelected}
  loadingMessage="Loading your sites…"
  noResultsMessage="No sites match your search."
  errorMessage="Could not reach Microsoft Graph."
  retryMessage="Try again"
/>
```

## Pagination behaviour

| Page | `from` | `size` |
| --- | --- | --- |
| 1 | 0 | 25 |
| 2 | 25 | 25 |
| 3 | 50 | 25 |

The next offset advances by the number of **raw Graph hits consumed** (`consumedHits`), not by the number of sites that survived filtering. Microsoft Graph paginates over the original hit positions, so advancing by the filtered count would overlap pages and duplicate results.

Pagination stops when `hitsContainers[0].moreResultsAvailable` is `false`, or when a page consumes zero hits (which cannot advance the offset). Duplicate site ids are removed when pages are merged.

If a page's hits are all filtered out while more results are available, the picker transparently fetches the next page within the same request, up to a bounded number of consecutive empty pages (`MAX_EMPTY_PAGE_HOPS = 5`). This prevents an empty dropdown that cannot be scrolled while guaranteeing the loop always terminates.

## Default discovery query

The Graph Search API rejects an empty `queryString`. The picker therefore sends the KQL free-text wildcard `*` for the unfiltered view:

```json
{
  "requests": [
    {
      "entityTypes": ["site"],
      "query": { "queryString": "*" },
      "from": 0,
      "size": 25
    }
  ]
}
```

`*` is a documented KQL wildcard and returns the security-trimmed set of sites indexed for the user. It is **not** a guaranteed complete enumeration — indexing latency and the tenant's search schema affect completeness.

## Reliability

- **No request on mount** — the first page is requested only when the picker opens.
- **Repeated focus** — already-loaded results are reused; no duplicate request.
- **Stale responses** — a monotonic request token discards responses from superseded queries.
- **Concurrent requests** — page appends are serialised so the same offset is never requested twice.
- **Unmount** — in-flight responses are ignored after unmount.
- **Throttling / failures** — HTTP 429 and other errors surface the error state with a retry action; retries are user-driven, never unbounded.
- **Auth context** — results live in component state only, so they are never shared across authentication contexts.

## Accessibility

The picker inherits `ItemPicker`'s Fluent UI 9 `TagPicker` semantics: a labelled combobox input, `role="listbox"` results, arrow-key navigation, `Escape` to close, and dismissible tags with accessible labels. The first page loads on keyboard open (`Enter`/`Space`/arrow keys) exactly as it does on mouse click.
