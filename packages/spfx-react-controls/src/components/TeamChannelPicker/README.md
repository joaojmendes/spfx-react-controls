# TeamChannelPicker

A Fluent UI 9 picker for channels in a Microsoft Teams team.

The `teamId` prop is required. The default Graph loader calls
`GET /teams/{teamId}/channels`, follows `@odata.nextLink`, and returns only
channels the signed-in user can access. Private and shared channels that the
user cannot access are omitted by Microsoft Graph.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. Neither is needed when `loadChannels` is supplied.
- The default loader uses the SPFx Microsoft Graph client:

| Request | Delegated permission |
| --- | --- |
| `GET /teams/{teamId}/channels?$select=…` (follows `@odata.nextLink`) | `Channel.ReadBasic.All` |

Add this entry to `webApiPermissionRequests` in `package-solution.json`:

```json
{
  "resource": "Microsoft Graph",
  "scope": "Channel.ReadBasic.All"
}
```

## Basic usage

```tsx
import { useState } from 'react';
import {
  TeamChannelPicker,
  type ITeamChannelPickerOption,
} from '@spteck/spfx-react-controls';

const [channels, setChannels] = useState<ITeamChannelPickerOption[]>([]);

<TeamChannelPicker
  teamId={selectedTeamId}
  label="Choose a channel"
  placeholder="Search channels"
  selectedOptions={channels}
  onSelectionChange={setChannels}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/team-channel-picker`.

Wrap the application in `SPFxControlsProvider`, or pass `context` directly.

## Multiple selection

```tsx
<TeamChannelPicker
  teamId={team.id}
  multiSelect
  maxSelectedOptions={3}
  selectedOptions={selectedChannels}
  onSelectionChange={setSelectedChannels}
/>;
```

## Custom data source

`loadChannels` receives the selected team id as its first argument:

```tsx
<TeamChannelPicker
  teamId={team.id}
  loadChannels={async (teamId, searchText, skip, top) => {
    const page = await channelService.search(teamId, searchText, skip, top);
    return {
      channels: page.items,
      hasMore: page.hasMore,
      consumedHits: page.items.length,
      total: page.total,
    };
  }}
/>;
```

The default Graph catalogue is loaded once for a team, cached, searched
client-side, and paged locally. Changing `teamId` clears the previous channels,
selection view, and stale requests.

Archived channels are excluded by default. Set `includeArchived` to include
them.

## Props

### `TeamChannelPicker`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `teamId` | `string` | — | **Required.** Team whose accessible channels are listed. The picker is disabled while it is empty. |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `selectedOptions` | `ITeamChannelPickerOption[]` | `[]` | Controlled selected channels. Options whose `teamId` belongs to another team are not shown. |
| `onSelectionChange` | `(selectedOptions: ITeamChannelPickerOption[]) => void` | — | Called when channels are selected or removed. |
| `multiSelect` | `boolean` | `false` | Allows more than one channel. Without it, one channel can be selected. |
| `maxSelectedOptions` | `number` | — | Maximum number of channels when `multiSelect` is set. |
| `width` | `string \| number` | — | CSS width of the picker. |
| `className` | `string` | — | Extra class applied to the root. |
| `label` | `string` | — | Label rendered above the picker. |
| `placeholder` | `string` | `"Search…"` | Placeholder shown in the search input. |
| `required` | `boolean` | `false` | Appends `*` to the label. |
| `disabled` | `boolean` | `false` | Disables the picker. |
| `pageSize` | `number` | `25` | Channels rendered per page. |
| `searchDebounceMs` | `number` | `300` | Search debounce in milliseconds. |
| `includeArchived` | `boolean` | `false` | Includes archived channels. |
| `noResultsMessage` | `string` | `"No results found"` | Message shown when no channels match. |
| `loadingMessage` | `string` | `"Searching…"` | Message shown while the first page loads. |
| `loadingMoreMessage` | `string` | `"Loading more…"` | Message shown while another page loads. |
| `errorMessage` | `string` | request error | Message shown when loading channels fails. |
| `retryMessage` | `string` | `"Retry"` | Retry action label. |
| `tagMaxWidth` | `string \| number` | — | Maximum width of the selected tag label. |
| `loadChannels` | `(teamId: string, searchText: string, skip: number, top: number) => Promise<ITeamChannelPickerPage>` | — | Custom data source that replaces the Graph loader. |

### `ITeamChannelPickerOption`

Extends `IItemPickerOption` with the channel fields: `id`, `teamId`, `displayName`, and the
optional `description`, `membershipType` (`standard`, `private`, `shared`, or another value
returned by Graph), `isArchived`, `isFavoriteByDefault`, `tenantId`, and `webUrl`.
