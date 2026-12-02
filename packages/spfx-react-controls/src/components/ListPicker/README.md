# ListPicker

A SharePoint list and document library picker that composes the existing
[`ItemPicker`](../ItemPicker/README.md). The control owns the SharePoint lists
data source — default discovery, debounced server-side search and server-side
pagination — and delegates every piece of UI to `ItemPicker`.

The property surface mirrors the PnP
[`sp-dev-fx-controls-react` `ListPicker`](https://pnp.github.io/sp-dev-fx-controls-react/controls/ListPicker/)
so hosts can migrate without changing their code.

## Features

- **Default discovery** — opening the picker loads the first page of lists
  without requiring search text.
- **Debounced server-side search** — typing narrows the result set through an
  OData `substringof` filter; clearing the search restores discovery.
- **Infinite scroll** — scrolling near the bottom appends the next page using
  the correct `$skip` offset.
- **De-duplication** — lists are keyed by their stable SharePoint id, so a list
  that appears on two pages is rendered once.
- **Selection persistence** — selected lists survive pagination, searching and
  reopening the picker.
- **Reliability** — stale responses are discarded, concurrent duplicate requests
  are prevented, throttling is detected, and state updates stop after unmount.

## Data source

`GET {webAbsoluteUrl}/_api/web/lists` through the SPFx `SPHttpClient`, running
as the signed-in user. Results are therefore trimmed to the lists that user can
already access.

The request selects `Id, Title, BaseTemplate, ItemCount, LastItemModifiedDate`
and pages with `$top` / `$skip`.

> SharePoint REST does not expose a `moreResultsAvailable` flag. The data hook
> infers `hasMore` from the page size (a full page implies another page may
> exist) and honours `odata.nextLink` when the service provides one.

## Usage

```tsx
import { ListPicker } from '@spteck/spfx-react-controls';

<ListPicker
  label="Choose a list"
  baseTemplate={101}
  multiSelect
  onSelectionChanged={(ids) => console.log(ids)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/list-picker`.

The picker resolves the SPFx context from `SPFxControlsProvider`. Pass `context`
explicitly when rendering outside the provider:

```tsx
<ListPicker context={this.props.context} onSelectionChanged={this.handleChange} />
```

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. Neither is needed when `loadLists` is supplied.
- SharePoint REST calls run as the signed-in user and need no API permission request.

| Request | Delegated permission |
| --- | --- |
| `GET {webAbsoluteUrl}/_api/web/lists?$select=…&$top=…&$skip=…` | None (SharePoint REST) |

## Props

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `className` | `string` | — | Extra class on the root container. |
| `disabled` | `boolean` | `false` | Disable the picker. |
| `baseTemplate` | `number \| number[]` | — | SharePoint BaseTemplate id(s) to include. |
| `filter` | `string` | — | Raw OData filter. Takes precedence over `baseTemplate` / `includeHidden`. |
| `includeHidden` | `boolean` | `true` | Include hidden lists. |
| `orderBy` | `LibsOrderBy` | — | `LibsOrderBy.Id` or `LibsOrderBy.Title`. |
| `selectedList` | `string \| string[]` | — | Controlled selection, expressed as list ids. |
| `multiSelect` | `boolean` | `false` | Allow selecting more than one list. |
| `label` | `string` | — | Label rendered above the picker. |
| `placeHolder` | `string` | — | **Deprecated.** Use `placeholder`. |
| `placeholder` | `string` | `"Search…"` | Placeholder for the search input. |
| `onSelectionChanged` | `(newValue: string \| string[]) => void` | — | Fired with list ids. |
| `webAbsoluteUrl` | `string` | current web | Web whose lists are listed. |
| `contentTypeId` | `string` | — | Only return lists containing this content type id prefix. |
| `refreshToggle` | `boolean` | — | Changing the value reloads the first page. |
| `pageSize` | `number` | `25` | Lists requested per page. |
| `searchDebounceMs` | `number` | `300` | Debounce delay for the search input. |
| `width` | `string \| number` | — | CSS width. |
| `noResultsMessage` | `string` | `"No results found"` | Empty-state message. |
| `loadingMessage` | `string` | `"Searching…"` | Initial / search loading message. |
| `loadingMoreMessage` | `string` | `"Loading more…"` | Infinite-scroll loading message. |
| `errorMessage` | `string` | — | Message shown when the request fails. |
| `retryMessage` | `string` | `"Retry"` | Label for the retry action. |
| `loadLists` | `(searchText, skip, top) => Promise<IListPickerPage>` | — | Request override for tests / custom routing. |
| `selectedOptions` | `IListPickerOption[]` | — | Controlled selection, expressed as option objects. |
| `onSelectionChange` | `(selectedOptions: IListPickerOption[]) => void` | — | Fired with the resolved option objects. |
| `maxSelectedOptions` | `number` | — | Maximum number of selectable lists. |

## `useListPickerData`

The data hook is exported so hosts can build their own UI on the same data
source.

```tsx
const { lists, isLoading, hasMore, error, ensureLoaded, setSearchText, loadMore, retry } =
  useListPickerData({ baseTemplate: 101, pageSize: 25 });
```

## Exports

The package root exports the component, the data hook, and the `LibsOrderBy` enum:

```ts
import { ListPicker, useListPickerData, LibsOrderBy } from '@spteck/spfx-react-controls';
```

The constants and REST helpers are only exported from the focused entry point:

```ts
import {
  LIST_PICKER_PAGE_SIZE,
  DOCUMENT_LIBRARY_BASE_TEMPLATE,
  buildListsFilter,
  buildListsRequestUrl,
  escapeODataString,
  parseListsResponse,
  mergeListPages,
} from '@spteck/spfx-react-controls/list-picker';
```

## Known limitations

- SharePoint REST has no `moreResultsAvailable` flag, so `hasMore` is inferred
  from the page size. A page that is exactly full but is the last page causes one
  extra request that returns no rows.
- `contentTypeId` filtering happens client-side after the fetch, matching the
  PnP control. A page whose rows are all filtered out is skipped, bounded to
  five consecutive hops.
- `ItemCount` is only populated for lists the current user can enumerate; it may
  be absent for some list types.
