# TeamPicker

A Fluent UI 9 picker for Microsoft Teams teams that the signed-in user can
access through `/me/joinedTeams`.

The picker follows the same interaction as the other library pickers: lazy
first-page loading, debounced search, infinite scrolling, controlled selection,
single or multiple selection, loading/empty/error states, and loader overrides.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. Neither is needed when `loadTeams` is supplied.
- The default loader uses the SPFx Microsoft Graph client:

| Request | Delegated permission |
| --- | --- |
| `GET /me/joinedTeams` (follows `@odata.nextLink`) | `Team.ReadBasic.All` |

Add this entry to `webApiPermissionRequests` in `package-solution.json`:

```json
{
  "resource": "Microsoft Graph",
  "scope": "Team.ReadBasic.All"
}
```

## Basic usage

```tsx
import { useState } from 'react';
import {
  TeamPicker,
  type ITeamPickerOption,
} from '@spteck/spfx-react-controls';

const [teams, setTeams] = useState<ITeamPickerOption[]>([]);

<TeamPicker
  label="Choose a team"
  required
  placeholder="Search Teams"
  selectedOptions={teams}
  onSelectionChange={setTeams}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/team-picker`.

Wrap the application in `SPFxControlsProvider`, or pass `context` directly.

## Multiple selection

```tsx
<TeamPicker
  label="Project teams"
  multiSelect
  maxSelectedOptions={3}
  selectedOptions={selectedTeams}
  onSelectionChange={setSelectedTeams}
/>;
```

## Custom data source

The custom loader receives the same paging contract as the SharePoint pickers:

```tsx
<TeamPicker
  loadTeams={async (searchText, skip, top) => {
    const page = await teamService.search(searchText, skip, top);
    return {
      teams: page.items,
      hasMore: page.hasMore,
      consumedHits: page.items.length,
      total: page.total,
    };
  }}
/>;
```

The default Graph endpoint does not support OData query parameters. The
`TeamPicker` therefore loads the signed-in user's joined-team catalogue once,
filters it client-side, and exposes smaller local pages through infinite
scrolling. A custom `loadTeams` function can use true server-side search and
paging when a backend supports it.

Archived teams are excluded by default. Set `includeArchived` to include them.

Security trimming happens in Microsoft Graph: the control returns teams the
signed-in user has joined and their selected metadata; it does not grant access
to teams or team content.

## Props

### `TeamPicker`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. Not required when `loadTeams` is supplied. |
| `selectedOptions` | `ITeamPickerOption[]` | `[]` | Controlled selected teams. |
| `onSelectionChange` | `(selectedOptions: ITeamPickerOption[]) => void` | — | Called when teams are selected or removed. |
| `multiSelect` | `boolean` | `false` | Allows more than one team. Without it, one team can be selected. |
| `maxSelectedOptions` | `number` | — | Maximum number of teams when `multiSelect` is set. |
| `width` | `string \| number` | — | CSS width of the picker. |
| `className` | `string` | — | Extra class applied to the root. |
| `label` | `string` | — | Label rendered above the picker. |
| `placeholder` | `string` | `"Search…"` | Placeholder shown in the search input. |
| `required` | `boolean` | `false` | Appends `*` to the label. |
| `disabled` | `boolean` | `false` | Disables the picker. |
| `pageSize` | `number` | `25` | Teams rendered per page (local or custom loader). |
| `searchDebounceMs` | `number` | `300` | Search debounce in milliseconds. |
| `includeArchived` | `boolean` | `false` | Includes archived teams. |
| `noResultsMessage` | `string` | `"No results found"` | Message shown when no teams match. |
| `loadingMessage` | `string` | `"Searching…"` | Message shown while the first page loads. |
| `loadingMoreMessage` | `string` | `"Loading more…"` | Message shown while another page loads. |
| `errorMessage` | `string` | request error | Message shown when loading teams fails. |
| `retryMessage` | `string` | `"Retry"` | Retry action label. |
| `tagMaxWidth` | `string \| number` | — | Maximum width of the selected tag label. |
| `loadTeams` | `(searchText: string, skip: number, top: number) => Promise<ITeamPickerPage>` | — | Custom data source that replaces the Graph loader. |

### `ITeamPickerOption`

Extends `IItemPickerOption` with the team fields: `id`, `displayName`, and the optional
`description`, `visibility`, `isArchived`, `tenantId`, and `webUrl`.
