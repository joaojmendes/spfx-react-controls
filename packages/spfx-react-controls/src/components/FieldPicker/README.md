# FieldPicker

A SharePoint field (column) picker that composes the existing
[`ItemPicker`](../ItemPicker/README.md). The control owns the SharePoint fields
data source — default discovery, debounced server-side search and server-side
pagination — and delegates every piece of UI to `ItemPicker`.

The property surface mirrors the PnP
[`sp-dev-fx-controls-react` `FieldPicker`](https://pnp.github.io/sp-dev-fx-controls-react/controls/FieldPicker/)
so hosts can migrate without changing their code.

## Features

- **Default discovery** — opening the picker loads the first page of fields
  without requiring search text.
- **Debounced server-side search** — typing narrows the result set through an
  OData `substringof` filter over `Title` and `InternalName`; clearing the search
  restores discovery.
- **Infinite scroll** — scrolling near the bottom appends the next page using
  the correct `$skip` offset.
- **De-duplication** — fields are keyed by their internal name, so a field that
  appears on two pages is rendered once.
- **Selection persistence** — selected fields survive pagination, searching and
  reopening the picker.
- **Type-aware icons** — each field renders a glyph derived from its
  `TypeAsString`.
- **Reliability** — stale responses are discarded, concurrent duplicate requests
  are prevented, throttling is detected, and state updates stop after unmount.

## Data source

`GET {webAbsoluteUrl}/_api/web/lists(guid'{listId}')/fields` through the SPFx
`SPHttpClient`, running as the signed-in user. When `listId` is omitted the
request targets `GET {webAbsoluteUrl}/_api/web/fields` and returns the web's site
columns, matching the PnP control.

The request selects
`Id, Title, InternalName, TypeAsString, Hidden, ReadOnlyField, Group, Required`
and pages with `$top` / `$skip`.

> SharePoint REST does not expose a `moreResultsAvailable` flag. The data hook
> infers `hasMore` from the page size (a full page implies another page may
> exist) and honours `odata.nextLink` when the service provides one.

## Usage

```tsx
import { FieldPicker, FieldsOrderBy } from '@spteck/spfx-react-controls';

<FieldPicker
  label="Select your field(s)"
  listId="00000000-0000-0000-0000-000000000000"
  includeHidden={false}
  includeReadOnly={false}
  orderBy={FieldsOrderBy.Title}
  multiSelect
  onSelectionChanged={(fields) => console.log(fields)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/field-picker`.

The picker resolves the SPFx context from `SPFxControlsProvider`. Pass `context`
explicitly when rendering outside the provider:

```tsx
<FieldPicker context={this.props.context} listId={listId} onSelectionChanged={this.handleChange} />
```

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. Neither is needed when `loadFields` is supplied.
- SharePoint REST calls run as the signed-in user and need no API permission request.

| Request | Delegated permission |
| --- | --- |
| `GET {webAbsoluteUrl}/_api/web/lists(guid'{listId}')/fields?$select=…&$top=…&$skip=…` | None (SharePoint REST) |
| `GET {webAbsoluteUrl}/_api/web/fields?$select=…&$top=…&$skip=…` (when `listId` is omitted) | None (SharePoint REST) |

## Props

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `listId` | `string` | — | List whose columns are listed. Omit for site columns. |
| `className` | `string` | — | Extra class on the root container. |
| `disabled` | `boolean` | `false` | Disable the picker. |
| `includeHidden` | `boolean` | `true` | Include hidden fields. |
| `includeReadOnly` | `boolean` | `true` | Include read-only fields. |
| `group` | `string` | — | Only show fields of this group. |
| `filter` | `string` | — | Raw OData filter. Takes precedence over `includeHidden` / `includeReadOnly` / `group`. |
| `orderBy` | `FieldsOrderBy` | — | `FieldsOrderBy.Title` or `FieldsOrderBy.InternalName`. |
| `selectedFields` | `string \| string[]` | — | Controlled selection, expressed as internal names. |
| `multiSelect` | `boolean` | `false` | Allow selecting more than one field. |
| `label` | `string` | — | Label rendered above the picker. |
| `placeholder` | `string` | `"Search…"` | Placeholder for the search input. |
| `placeHolder` | `string` | — | **Deprecated.** Use `placeholder`. |
| `onSelectionChanged` | `(newValue: IFieldPickerField \| IFieldPickerField[]) => void` | — | Fired with the PnP `ISPField`-shaped payload. |
| `filterItems` | `(fields: IFieldPickerField[]) => IFieldPickerField[]` | — | Extra custom filtering applied after the built-in filtering. |
| `webAbsoluteUrl` | `string` | current web | Web whose fields are listed. |
| `showBlankOption` | `boolean` | `false` | Render a clear action. Single selection only. |
| `excludeFields` | `string[]` | — | Internal names to hide. Applied client-side. |
| `refreshToggle` | `boolean` | — | Changing the value reloads the first page. |
| `pageSize` | `number` | `25` | Fields requested per page. |
| `searchDebounceMs` | `number` | `300` | Debounce delay for the search input. |
| `width` | `string \| number` | — | CSS width. |
| `noResultsMessage` | `string` | `"No results found"` | Empty-state message. |
| `loadingMessage` | `string` | `"Searching…"` | Initial / search loading message. |
| `loadingMoreMessage` | `string` | `"Loading more…"` | Infinite-scroll loading message. |
| `errorMessage` | `string` | — | Message shown when the request fails. |
| `retryMessage` | `string` | `"Retry"` | Label for the retry action. |
| `loadFields` | `(searchText, skip, top) => Promise<IFieldPickerPage>` | — | Request override for tests / custom routing. |
| `selectedOptions` | `IFieldPickerOption[]` | — | Controlled selection, expressed as option objects. |
| `onSelectionChange` | `(selectedOptions: IFieldPickerOption[]) => void` | — | Fired with the resolved option objects. |
| `maxSelectedOptions` | `number` | — | Maximum number of selectable fields. |

## `useFieldPickerData`

The data hook is exported so hosts can build their own UI on the same data
source.

```tsx
const { fields, isLoading, hasMore, error, ensureLoaded, setSearchText, loadMore, retry } =
  useFieldPickerData({ listId, includeHidden: false, pageSize: 25 });
```

## Exports

The package root exports the component, the data hook, and the `FieldsOrderBy` enum:

```ts
import { FieldPicker, useFieldPickerData, FieldsOrderBy } from '@spteck/spfx-react-controls';
```

The constants, the icon helper, and the REST helpers are only exported from the focused
entry point:

```ts
import {
  FIELD_PICKER_PAGE_SIZE,
  getFieldIcon,
  buildFieldsFilter,
  buildFieldsRequestUrl,
  escapeODataString,
  parseFieldsResponse,
  mergeFieldPages,
} from '@spteck/spfx-react-controls/field-picker';
```

## Known limitations

- SharePoint REST has no `moreResultsAvailable` flag, so `hasMore` is inferred
  from the page size. A page that is exactly full but is the last page causes one
  extra request that returns no rows.
- `excludeFields` filtering happens client-side after the fetch, matching the
  PnP control. A page whose rows are all filtered out is skipped, bounded to
  five consecutive hops.
- `showBlankOption` is implemented as a clear action below the picker rather
  than an empty row inside the dropdown, because `ItemPicker` ignores sentinel
  option values.
- `filterItems` receives the PnP `ISPField` shape and its result is matched back
  to the loaded fields by `InternalName`.
