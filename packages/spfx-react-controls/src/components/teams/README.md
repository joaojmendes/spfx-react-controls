# Teams

Displays a user's Microsoft Teams memberships in a sortable grid with the team name, description,
archived state, and a visibility badge. You supply the teams and handle paging and navigation;
the control makes no network requests.

## Features

- Columns: Team and Visibility. Click a header to sort; the initial order is the order of `teams`.
- Archived teams show an archive icon and an Archived badge; other teams show a team avatar.
- Visibility badge: red for `'Private'`, green for any other value. A missing value is shown as
  the localized "Public" label.
- Row height adapts: taller rows when at least one team has a description.
- Infinite scroll in a virtualized grid: `onLoadMore` is called near the end of the list while
  `hasNextPage` is `true`.
- Skeleton, error, and empty states, plus a row click callback.

## Usage

```tsx
import { Teams, type ITeam } from '@spteck/spfx-react-controls';

const teams: ITeam[] = [
  {
    id: '02bd9fd6-8f93-4758-87c3-1fb73740a315',
    displayName: 'Mark 8 Project Team',
    description: 'Planning and launch of the Mark 8 product line.',
    visibility: 'Private',
  },
  {
    id: '13be6971-79db-4f33-9d41-b25589ca25af',
    displayName: 'Contoso Life',
    visibility: 'Public',
  },
  {
    id: '8090c93e-ba7c-433e-9f39-08c7ba07c0b3',
    displayName: 'Retail 2025',
    isArchived: true,
  },
];

<Teams
  teams={teams}
  virtualizedHeight={480}
  onRowClick={(team) => console.log('Open', team.displayName)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/teams`.

### Loading data from Microsoft Graph

`GET /me/joinedTeams` returns the teams the signed-in user belongs to; the least-privileged
delegated permission is `Team.ReadBasic.All`. It populates only `id`, `displayName`,
`description`, `isArchived`, and `tenantId`, and it doesn't support paging parameters, so load it
once. For `visibility` or `webUrl`, call `GET /teams/{team-id}` (also `Team.ReadBasic.All`).
Graph returns visibility in lowercase (`private`, `public`); capitalize it if you want the red
`Private` badge. The example reads the SPFx context from `SPFxControlsProvider`.

```tsx
import * as React from 'react';
import { Teams, useSPFxContext, type ITeam } from '@spteck/spfx-react-controls';

export const MyTeams: React.FC = () => {
  const context = useSPFxContext();
  const [teams, setTeams] = React.useState<ITeam[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string>();

  React.useEffect(() => {
    if (!context) return;
    const load = async (): Promise<void> => {
      try {
        const client = await context.msGraphClientFactory.getClient('3');
        const response: { value: ITeam[] } = await client.api('/me/joinedTeams').get();
        setTeams(response.value);
      } catch {
        setError('Unable to load your teams.');
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, [context]);

  return <Teams teams={teams} isLoading={isLoading} error={error} virtualizedHeight={480} />;
};
```

## Props

### `Teams`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `teams` | `ITeam[]` | — | **Required.** Teams to display. |
| `isLoading` | `boolean` | `false` | Shows a skeleton while `teams` is empty. |
| `isLoadingMore` | `boolean` | `false` | A next-page request is in progress. |
| `hasNextPage` | `boolean` | `false` | More teams can be loaded. |
| `onLoadMore` | `() => void` | — | Called when the grid is scrolled near the end and `hasNextPage` is `true`. |
| `onRowClick` | `(team: ITeam) => void` | — | Called when a row is selected or a team name is clicked. Navigation is up to you. |
| `error` | `string` | — | Error message shown instead of the grid. |
| `virtualizedHeight` | `number` | `600` | Height of the virtualized grid in pixels. |
| `className` | `string` | — | CSS class applied to the root element. |

### `TeamsSkeleton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `8` | Number of skeleton rows. |

## Types

### `ITeam`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Team identifier, used as the row key. |
| `displayName` | `string` | **Required.** Team name. |
| `description` | `string` | Shown under the name, truncated. |
| `visibility` | `string` | Visibility label, for example `'Private'` or `'Public'`. |
| `isArchived` | `boolean` | Shows the archived icon and badge. |
| `webUrl` | `string` | Not displayed; use it in `onRowClick` to open the team. |
