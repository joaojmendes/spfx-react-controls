# MyTeam

Renders a user's immediate team as an org-chart style view: the manager above the focal user,
followed by grids of peers and direct reports. You supply the people; the control doesn't fetch
them. Use it for "my team" or people-directory pages.

## Features

- Manager card above the current user, joined by a connector line.
- Peers and direct reports in responsive card grids, each with a count.
- Optional actions menu on manager, peer, and direct-report cards (chat, email, call, video
  call). A menu item appears only when its callback is set.
- Infinite scroll for direct reports and, when `onLoadMorePeers` is set, for peers. The load
  callback fires when the list is scrolled past 80%.
- Skeleton loading state and configurable empty messages.
- Inside `SPFxControlsProvider`, avatars are `UserCard` avatars with the Microsoft Graph photo
  and presence; otherwise they show initials.
- `renderMemberHeader` replaces the avatar, name, and job title inside each card.

## Usage

```tsx
import * as React from 'react';
import { MyTeam, type ITeamMember } from '@spteck/spfx-react-controls';

const manager: ITeamMember = {
  id: '5f2e1c8a-0001-4a7b-9c11-1d2e3f4a5b6c',
  displayName: 'Megan Bowen',
  jobTitle: 'Director of Engineering',
  mail: 'megan.bowen@contoso.com',
  userPrincipalName: 'megan.bowen@contoso.com',
};

const currentUser: ITeamMember = {
  id: '5f2e1c8a-0002-4a7b-9c11-1d2e3f4a5b6c',
  displayName: 'Alex Wilber',
  jobTitle: 'Engineering Manager',
  mail: 'alex.wilber@contoso.com',
  userPrincipalName: 'alex.wilber@contoso.com',
};

const peers: ITeamMember[] = [
  { id: 'p-001', displayName: 'Lynne Robbins', jobTitle: 'Product Manager', mail: 'lynne.robbins@contoso.com' },
  { id: 'p-002', displayName: 'Diego Siciliani', jobTitle: 'UX Design Lead', mail: 'diego.siciliani@contoso.com' },
];

const directReports: ITeamMember[] = [
  { id: 'd-001', displayName: 'Isaiah Langer', jobTitle: 'Senior Software Engineer', mail: 'isaiah.langer@contoso.com' },
  { id: 'd-002', displayName: 'Johanna Lorenz', jobTitle: 'Software Engineer', mail: 'johanna.lorenz@contoso.com' },
];

export const TeamView: React.FC = () => (
  <MyTeam
    manager={manager}
    currentUser={currentUser}
    peers={peers}
    directReports={directReports}
    totalDirectReports={directReports.length}
    onMemberClick={(member) => console.log('Selected', member.displayName)}
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/my-team`.

### Member actions

```tsx
const teamsLink = (path: string, member: ITeamMember): string =>
  `https://teams.microsoft.com/l/${path}/0/0?users=${encodeURIComponent(member.mail ?? '')}`;

<MyTeam
  currentUser={currentUser}
  peers={peers}
  directReports={directReports}
  onEmail={(member) => window.open(`mailto:${member.mail}`)}
  onTeamsChat={(member) => window.open(teamsLink('chat', member), '_blank')}
  onTeamsCall={(member) => window.open(teamsLink('call', member), '_blank')}
  onTeamsVideo={(member) => window.open(`${teamsLink('call', member)}&withVideo=true`, '_blank')}
/>;
```

### Infinite scroll

Direct reports always render in a scroll area capped by `directReportsMaxHeight`. Peers use a
scroll area only when `onLoadMorePeers` is set.

```tsx
<MyTeam
  currentUser={currentUser}
  totalDirectReports={totalDirectReports}
  directReports={loadedReports}
  hasNextPage={loadedReports.length < totalDirectReports}
  isLoadingMore={isLoadingReports}
  onLoadMore={loadNextReports}
  directReportsMaxHeight="350px"
  peers={loadedPeers}
  hasNextPagePeers={hasMorePeers}
  isLoadingMorePeers={isLoadingPeers}
  onLoadMorePeers={loadNextPeers}
  peersMaxHeight="350px"
/>;
```

### Loading data from Microsoft Graph

The `ITeamMember` fields match Microsoft Graph `user` properties, so you can map these requests
directly:

| Data | Request | Delegated permission |
| --- | --- | --- |
| Manager | `GET /me/manager` | `User.Read.All` |
| Direct reports | `GET /me/directReports` | `User.Read` and `User.ReadBasic.All` |
| Peers | `GET /users/{manager-id}/directReports` (exclude the current user) | `User.Read` and `User.ReadBasic.All` |

`User.ReadBasic.All` returns only the basic profile (`id`, `displayName`, `givenName`, `surname`,
`mail`, `userPrincipalName`). Job titles need `User.Read.All`, which also covers the other two
requests.

## Requirements

- Optional: render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md))
  to show Microsoft Graph photos and presence. Each card then renders a `UserCard` avatar for the
  member's `userPrincipalName`, `mail`, or `id` (first available). Without the provider, initials
  are shown and no requests are made.
- Requests made by each `UserCard` avatar:

| Request | Delegated permission |
| --- | --- |
| `POST /$batch` containing `GET /users/{id}?$select=id,displayName,givenName,surname,mail,userPrincipalName,jobTitle,department,officeLocation` | `User.ReadBasic.All` |
| `POST /$batch` containing `GET /users/{id}/photo`, then `GET /users/{id}/photo/$value` | `ProfilePhoto.Read.All` |
| `POST /communications/getPresencesByUserId` | `Presence.Read.All` |

## Props

### `MyTeam`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `currentUser` | `ITeamMember` | — | Focal user shown in a larger card. When omitted (and not loading), a "no user" message is shown instead of the view. |
| `manager` | `ITeamMember` | — | Manager shown above the current user. |
| `peers` | `ITeamMember[]` | `[]` | Peers of the current user. |
| `directReports` | `ITeamMember[]` | `[]` | Direct reports of the current user. |
| `totalDirectReports` | `number` | — | Shown as a count next to the current user's name, for example `(12)`. |
| `isLoading` | `boolean` | `false` | Renders `MyTeamSkeleton` instead of the view. |
| `skeletonCount` | `number` | `6` | Number of skeleton cards while `isLoading` is `true`. |
| `hasNextPage` | `boolean` | `false` | More direct reports can be loaded. Adds `+` to the direct-reports count. |
| `isLoadingMore` | `boolean` | `false` | Shows a spinner at the end of the direct-reports grid. |
| `onLoadMore` | `() => void` | — | Called when the direct-reports list is scrolled past 80% and `hasNextPage` is `true`. |
| `directReportsMaxHeight` | `string \| number` | `'400px'` | Maximum height of the direct-reports scroll area. |
| `hasNextPagePeers` | `boolean` | `false` | More peers can be loaded. |
| `isLoadingMorePeers` | `boolean` | `false` | Shows a spinner at the end of the peers grid. |
| `onLoadMorePeers` | `() => void` | — | Called when the peers list is scrolled past 80% and `hasNextPagePeers` is `true`. Also puts peers in a scroll area. |
| `peersMaxHeight` | `string \| number` | `'400px'` | Maximum height of the peers scroll area. Applies only when `onLoadMorePeers` is set. |
| `onMemberClick` | `(member: ITeamMember) => void` | — | Called when a manager, peer, or direct-report card is clicked. The current user's card isn't clickable. |
| `onEmail` | `(member: ITeamMember) => void` | — | Adds an email item to the actions menu. |
| `onTeamsChat` | `(member: ITeamMember) => void` | — | Adds a chat item to the actions menu. |
| `onTeamsCall` | `(member: ITeamMember) => void` | — | Adds a call item to the actions menu. |
| `onTeamsVideo` | `(member: ITeamMember) => void` | — | Adds a video call item to the actions menu. |
| `renderMemberHeader` | `(member: IMemberCardHeaderProps) => React.ReactNode` | — | Replaces the header (avatar, name, job title) inside every card. Receives `userId`, `displayName`, `jobTitle`, and `avatarSize` (`56` for the current user, `48` otherwise). |
| `noPeersMessage` | `string` | Localized text | Shown when `peers` is empty. |
| `noDirectReportsMessage` | `string` | Localized text | Shown when `directReports` is empty. |
| `className` | `string` | — | CSS class applied to the root element. |
| `style` | `React.CSSProperties` | — | Inline style applied to the root element. |

### `MyTeamSkeleton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `6` | Number of skeleton cards in the direct-reports grid. |

### `MemberCardHeader`

The default card header. Use it inside `renderMemberHeader` to extend the default layout.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `userId` | `string` | — | **Required.** User principal name, mail, or object ID passed to `UserCard` when an SPFx context is available. |
| `displayName` | `string` | — | Name shown next to the avatar. |
| `jobTitle` | `string` | — | Job title shown under the name. |
| `avatarSize` | `number` | `48` | Avatar size in pixels. |
| `countLabel` | `string` | — | Text shown after the name, for example `(12)`. |

### `MemberCardActions`

The actions menu rendered on member cards.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `member` | `ITeamMember` | — | **Required.** Member passed to the callbacks. |
| `onEmail` | `(member: ITeamMember) => void` | — | Adds an email item. |
| `onTeamsChat` | `(member: ITeamMember) => void` | — | Adds a chat item. |
| `onTeamsCall` | `(member: ITeamMember) => void` | — | Adds a call item. |
| `onTeamsVideo` | `(member: ITeamMember) => void` | — | Adds a video call item. |

## Types

### `ITeamMember`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Unique identifier, usually the Microsoft Graph object ID. |
| `displayName` | `string` | Name shown on the card. |
| `jobTitle` | `string` | Job title shown under the name. |
| `mail` | `string` | Primary email address. |
| `userPrincipalName` | `string` | User principal name. Preferred identifier for the `UserCard` avatar. |
| `department` | `string` | Not displayed; passed through to callbacks. |
| `officeLocation` | `string` | Not displayed; passed through to callbacks. |
| `mobilePhone` | `string` | Not displayed; passed through to callbacks. |
| `businessPhones` | `string[]` | Not displayed; passed through to callbacks. |
| `imageUrl` | `string` | Not used by the default card header. |
