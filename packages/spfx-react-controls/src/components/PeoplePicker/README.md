# PeoplePicker

A Fluent UI 9 people picker that composes the existing
[`ItemPicker`](../ItemPicker/README.md) and feeds it from the **Microsoft Graph
directory** (`GET /v1.0/users` with an OData `startswith` filter).

- Opening the picker loads the first page of people **without requiring search
  text** (default discovery).
- Typing performs a **debounced, server-side search** that resets pagination.
- Scrolling near the bottom **appends the next server-side page** (true infinite
  scroll).
- Clearing the search restores the default discovery view.
- Selection is preserved across pagination, searches and reopening.

## Import

```tsx
import { PeoplePicker } from '@spteck/spfx-react-controls';
import type { IPeoplePickerOption } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point
`@spteck/spfx-react-controls/people-picker`.

## Requirements

| Requirement | Detail |
| --- | --- |
| SPFx context | Wrap the picker in `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)); the picker reads `context.msGraphClientFactory`. Not needed when `searchPeople` is supplied. |
| Delegated permission | `User.Read.All` (or `User.ReadBasic.All` for basic profile fields) — requested through `package-solution.json` `webApiPermissionRequests`. |
| API | `GET /v1.0/users` with an OData `$filter` (`startswith` on `displayName`/`mail`/`userPrincipalName`), `$select` and `$top`. |

Add this entry to `webApiPermissionRequests` in `package-solution.json`:

```json
{
  "resource": "Microsoft Graph",
  "scope": "User.Read.All"
}
```

Results are **security-trimmed** by Microsoft Graph: the picker shows the people
the signed-in user can already access. Search indexing means the list is **not**
an exhaustive inventory of the whole directory.

## Props

### IPeoplePickerProps

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| context | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. Not required when `searchPeople` is supplied. |
| selectedOptions | `IPeoplePickerOption[]` | `[]` | Currently selected people (controlled). |
| onSelectionChange | `(selectedOptions: IPeoplePickerOption[]) => void` | — | Fired when the selection changes. |
| multiSelect | `boolean` | `false` | Allows more than one person. Without it, one person can be selected. |
| maxSelectedOptions | `number` | unlimited | Maximum number of people when `multiSelect` is set. |
| width | `string \| number` | — | CSS width of the picker. |
| className | `string` | — | Extra CSS class on the root container. |
| label | `string` | — | Label rendered above the picker. |
| placeholder | `string` | localized | Search input placeholder. |
| required | `boolean` | `false` | Appends `*` to the label. |
| disabled | `boolean` | `false` | Disables the picker. |
| pageSize | `number` | `25` | People requested per page. |
| searchDebounceMs | `number` | `300` | Debounce applied to the search input. |
| noResultsMessage | `string` | localized | Shown when no people match. |
| loadingMessage | `string` | localized | Shown while the first page loads. |
| loadingMoreMessage | `string` | localized | Shown while an additional page loads. |
| errorMessage | `string` | localized | Shown when the Graph request fails. |
| retryMessage | `string` | localized | Label of the retry action. |
| tagMaxWidth | `string \| number` | — | Maximum selected-tag label width. |
| searchPeople | `(query, from, size) => Promise<IPeopleSearchPage>` | — | Override for the Graph call (tests / custom routing). |

### IPeoplePickerOption

Extends `IItemPickerOption` with the person fields:

| Field | Type | Description |
| --- | --- | --- |
| id | `string` | Stable Microsoft Graph object id. |
| displayName | `string` | Person display name. |
| mail | `string \| undefined` | Primary e-mail address. |
| userPrincipalName | `string \| undefined` | User principal name, when available. |
| jobTitle | `string \| undefined` | Job title / role. |
| department | `string \| undefined` | Department. |
| webUrl | `string \| undefined` | Optional profile URL. |

## Localization

The picker ships a dedicated `peoplePicker` namespace in **every supported
locale** (46 bundles). Labels are derived from each locale's already-translated
`itemPicker`/`common` strings, so translations are native rather than English
fallbacks. A host can override any label per locale through the
`LocalizationProvider`, or read the resolved set with `usePeoplePickerStrings()`:

```tsx
import { usePeoplePickerStrings } from '@spteck/spfx-react-controls';

const strings = usePeoplePickerStrings();
// strings.placeholder, strings.noResultsFound, strings.searching, ...
```

## Basic usage

```tsx
import * as React from 'react';
import { PeoplePicker, type IPeoplePickerOption } from '@spteck/spfx-react-controls';

export const PeopleSelector: React.FC = () => {
  const [selected, setSelected] = React.useState<IPeoplePickerOption[]>([]);

  return (
    <PeoplePicker
      label="Choose a person"
      placeholder="Search people"
      pageSize={25}
      selectedOptions={selected}
      onSelectionChange={setSelected}
    />
  );
};
```

## Multiple selection

```tsx
<PeoplePicker
  label="Reviewers"
  multiSelect
  maxSelectedOptions={3}
  placeholder="Search and pick up to 3 people"
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>
```

## Custom data source

The custom loader receives the same paging contract as the SharePoint pickers:

```tsx
<PeoplePicker
  searchPeople={async (query, from, size) => {
    const page = await peopleService.search(query, from, size);
    return {
      people: page.items.map((item) => ({
        id: item.id,
        displayName: item.displayName,
        mail: item.mail,
        jobTitle: item.jobTitle,
        department: item.department,
      })),
      hasMore: page.hasMore,
      consumedHits: page.items.length,
      total: page.total,
    };
  }}
/>
```

## Pagination behaviour

The next offset advances by the number of **raw Graph hits consumed**
(`consumedHits`), not by the number of people that survived filtering. Microsoft
Graph paginates over the original hit positions, so advancing by the filtered
count would overlap pages and duplicate results.

Pagination stops when `hitsContainers[0].moreResultsAvailable` is `false`, or
when a page consumes zero hits (which cannot advance the offset). Duplicate
person ids are removed when pages are merged.

If a page's hits are all filtered out while more results are available, the
picker transparently fetches the next page within the same request, up to a
bounded number of consecutive empty pages (`MAX_EMPTY_PAGE_HOPS = 5`).

## Default discovery query

With no search text the picker calls `GET /v1.0/users?$select=…&$top=N` (no
filter), which lists the directory from the top. A non-empty query adds an OData
`$filter`:

```
startswith(displayName,'joa') or startswith(mail,'joa') or startswith(userPrincipalName,'joa')
```

Single quotes in the input are escaped, and the directory listing is
security-trimmed by Microsoft Graph (the caller only sees users they can read).

## Reliability

- **No request on mount** — the first page is requested only when the picker
  opens.
- **Repeated focus** — already-loaded results are reused; no duplicate request.
- **Stale responses** — a monotonic request token discards responses from
  superseded queries.
- **Concurrent requests** — page appends are serialised so the same offset is
  never requested twice.
- **Unmount** — in-flight responses are ignored after unmount.
- **Throttling / failures** — HTTP 429 and other errors surface the error state
  with a retry action; retries are user-driven, never unbounded.
- **Auth context** — results live in component state only, so they are never
  shared across authentication contexts.

## Accessibility

The picker inherits `ItemPicker`'s Fluent UI 9 `TagPicker` semantics: a labelled
combobox input, `role="listbox"` results, arrow-key navigation, `Escape` to
close, and dismissible tags with accessible labels. The first page loads on
keyboard open (`Enter`/`Space`/arrow keys) exactly as it does on mouse click.
Each option and tag shows an `Avatar` with the person's initials.
