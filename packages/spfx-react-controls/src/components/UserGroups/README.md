# UserGroups

Displays a user's group memberships in a sortable grid with the group name, a colored group-type
badge, and the group email. You supply the groups and handle paging and navigation; the control
makes no network requests.

## Features

- Columns: Group, Group type, and Email. Click a header to sort; the initial order is the order of
  `groups`.
- Group type badge colors, matched by substring: `Unified` (success), `Security` (danger),
  `DynamicMembership` (warning), anything else (informative).
- Infinite scroll in a virtualized grid: `onLoadMore` is called near the end of the list while
  `hasNextPage` is `true`.
- Skeleton, error, and empty states. The skeleton row count follows `virtualizedHeight`.
- Row click callback, triggered by selecting a row or clicking the group name.

## Usage

```tsx
import { UserGroups, GroupType, type IGroupMembership } from '@spteck/spfx-react-controls';

const groups: IGroupMembership[] = [
  {
    id: '02bd9fd6-8f93-4758-87c3-1fb73740a315',
    displayName: 'HR Taskforce',
    groupType: GroupType.Unified,
    mail: 'HRTaskforce@contoso.com',
  },
  {
    id: '6f3c8e2a-41d7-4c8b-9a5e-2b7d1c0e9f44',
    displayName: 'Finance Approvers',
    groupType: GroupType.Security,
  },
  {
    id: 'a7d1e9c3-5b2f-4e6a-8c0d-3f9b1e7a2c58',
    displayName: 'Sales Team',
    groupType: GroupType.Distribution,
    mail: 'sales@contoso.com',
  },
];

<UserGroups
  groups={groups}
  virtualizedHeight={480}
  onRowClick={(group) => console.log('Open', group.displayName)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/user-groups`.

### Loading data from Microsoft Graph

`GET /me/memberOf` returns the signed-in user's direct memberships; the least-privileged delegated
permission is `User.Read`. The response also contains directory roles and administrative units,
so keep only `#microsoft.graph.group` items. The example reads the SPFx context from
`SPFxControlsProvider` and follows `@odata.nextLink` for paging.

```tsx
import * as React from 'react';
import {
  GroupType,
  UserGroups,
  useSPFxContext,
  type IGroupMembership,
} from '@spteck/spfx-react-controls';

interface IGraphDirectoryObject {
  '@odata.type': string;
  id: string;
  displayName?: string | null;
  mail?: string | null;
  description?: string | null;
  groupTypes?: string[];
  securityEnabled?: boolean;
}

interface IGraphPage {
  value: IGraphDirectoryObject[];
  '@odata.nextLink'?: string;
}

const toMembership = (group: IGraphDirectoryObject): IGroupMembership => ({
  id: group.id,
  displayName: group.displayName ?? '',
  mail: group.mail ?? undefined,
  description: group.description ?? undefined,
  groupType: group.groupTypes?.length
    ? group.groupTypes.join(', ')
    : group.securityEnabled
      ? GroupType.Security
      : GroupType.Distribution,
});

export const MyGroups: React.FC = () => {
  const context = useSPFxContext();
  const [groups, setGroups] = React.useState<IGroupMembership[]>([]);
  const [nextLink, setNextLink] = React.useState<string>();
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [error, setError] = React.useState<string>();

  const loadPage = React.useCallback(
    async (url: string): Promise<void> => {
      if (!context) return;
      try {
        const client = await context.msGraphClientFactory.getClient('3');
        const page: IGraphPage = await client.api(url).get();
        const pageGroups = page.value
          .filter((item) => item['@odata.type'] === '#microsoft.graph.group')
          .map(toMembership);
        setGroups((current) => [...current, ...pageGroups]);
        setNextLink(page['@odata.nextLink']);
      } catch {
        setError('Unable to load your groups.');
      }
    },
    [context],
  );

  React.useEffect(() => {
    void loadPage('/me/memberOf').then(() => setIsLoading(false));
  }, [loadPage]);

  const handleLoadMore = (): void => {
    if (!nextLink || isLoadingMore) return;
    setIsLoadingMore(true);
    void loadPage(nextLink).then(() => setIsLoadingMore(false));
  };

  return (
    <UserGroups
      groups={groups}
      isLoading={isLoading}
      isLoadingMore={isLoadingMore}
      hasNextPage={!!nextLink}
      onLoadMore={handleLoadMore}
      error={error}
      virtualizedHeight={480}
    />
  );
};
```

## Props

### `UserGroups`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `groups` | `IGroupMembership[]` | — | **Required.** Groups to display. |
| `isLoading` | `boolean` | `false` | Shows a skeleton while `groups` is empty. |
| `isLoadingMore` | `boolean` | `false` | A next-page request is in progress. |
| `hasNextPage` | `boolean` | `false` | More groups can be loaded. |
| `onLoadMore` | `() => void` | — | Called when the grid is scrolled near the end and `hasNextPage` is `true`. |
| `onRowClick` | `(group: IGroupMembership) => void` | — | Called when a row is selected or a group name is clicked. Navigation is up to you. |
| `error` | `string` | — | Error message shown instead of the grid. |
| `virtualizedHeight` | `number` | `600` | Height of the virtualized grid in pixels. |
| `className` | `string` | — | CSS class applied to the root element. |

### `UserGroupsSkeleton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `8` | Number of skeleton rows. |

## Types

### `IGroupMembership`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Group identifier, used as the row key. |
| `displayName` | `string` | **Required.** Group name. |
| `groupType` | `string` | Group type label shown in the badge. Use `GroupType` values or any text. |
| `mail` | `string` | Group email address. |
| `description` | `string` | Not displayed; passed through to `onRowClick`. |
| `siteUrl` | `string` | Not displayed; passed through to `onRowClick`. |

### `GroupType`

| Member | Value |
| --- | --- |
| `Unified` | `'Unified'` |
| `Security` | `'Security'` |
| `DynamicMembership` | `'DynamicMembership'` |
| `Distribution` | `'Distribution'` |
