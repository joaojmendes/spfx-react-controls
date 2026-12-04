# ContentTypePicker

Select SharePoint content types with the same Fluent UI 2 tag picker used by
`FieldPicker` and `ListPicker`. The control loads the catalog on first open,
or earlier to resolve a controlled selection by ID. Search matches names,
IDs, groups and descriptions. Scrolling reveals more matches.

## Usage

```tsx
import { ContentTypePicker, ContentTypesOrderBy } from '@spteck/spfx-react-controls/content-type-picker';

<ContentTypePicker
  label="Content type"
  placeholder="Search content types"
  orderBy={ContentTypesOrderBy.Name}
  includeHidden={false}
  showBlankOption
  onSelectionChanged={(value) => console.log(value)}
/>;
```

Use the `SPFxControlsProvider` around your application or pass the SPFx context
directly. The control queries the current web using the signed-in user's access.
Pass `webAbsoluteUrl` for another web and `listId` to select from a list or library.

```tsx
import { useState } from 'react';
import { ContentTypePicker } from '@spteck/spfx-react-controls/content-type-picker';

export function LibraryContentTypes({ listId }: { listId: string }) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  return (
    <ContentTypePicker
      listId={listId}
      label="Library content types"
      multiSelect
      selectedContentTypes={selectedIds}
      onSelectionChange={(options) =>
        setSelectedIds(options.map(({ contentType }) => contentType.Id.StringValue))
      }
    />
  );
}
```

## Scope and filtering

| Prop | Behavior |
| --- | --- |
| `context`, `webAbsoluteUrl`, `listId` | Select the SPFx client and target web or list. |
| `group` | Limit the results to a content type group. |
| `includeHidden`, `includeReadOnly` | Both default to `true`. |
| `filter` | Apply an OData filter in place of the group and include flags. |
| `orderBy` | Order by `ContentTypesOrderBy.Name` or `ContentTypesOrderBy.Id`. |
| `filterItems` | Post-filter the loaded catalog before the search and paging steps. |
| `loadContentTypes` | Supply a custom catalog loader. It receives the query options and an abort signal. Apply the requested scope, filters and ordering in the loader. |

## Selection

Omit `selectedContentTypes` and `selectedOptions` to let the picker manage the
selection. To control it, supply a content type ID or an array of IDs with
`selectedContentTypes`, or pass rich option objects with `selectedOptions`.
Update the controlled value in the change handler.

- `onSelectionChanged` receives the SharePoint content type with its
  `Id.StringValue` and optional `StringId`. The handler receives an array in
  multi-select mode and `undefined` when a single selection is cleared.
- `onSelectionChange` receives an array of picker options with the underlying
  content type in `contentType`.
- `showBlankOption` displays a Clear selection action in single-select mode.
  Use `maxSelectedOptions` to limit the number of items in multi-select mode.

| Prop | Behavior |
| --- | --- |
| `label`, `placeholder` | Set the picker label and search hint. |
| `className`, `width` | Style and size the picker container. |
| `disabled` | Disable selection and search. |
| `searchDebounceMs` | Delay before applying a search. Defaults to 300 ms. |
| `noResultsMessage`, `loadingMessage`, `errorMessage`, `retryMessage` | Override the localized messages and retry label. |

The control is also exported from `@spteck/spfx-react-controls`.
