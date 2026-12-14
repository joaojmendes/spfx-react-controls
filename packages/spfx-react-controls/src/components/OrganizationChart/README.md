# OrganizationChart

A Microsoft Graph organization chart control (migrated from `@spteck/m365-widgets`). It renders the
signed-in tenant directory as an interactive org chart: the manager chain above a person, the person's
direct reports and peers, and an employee picker to move between people.

All data is read live from Microsoft Graph through the SPFx context —
`GET /users/{id}`, `/users/{id}/manager`, `/users/{id}/directReports` (paged, `@odata.nextLink`),
and `/users` search — so it always reflects the real tenant hierarchy.

## Requirements

- An SPFx host inside `SPFxControlsProvider` (the control reads the context and seeds its data
  hooks from it).
- Signed-in user directory permissions sufficient for Microsoft Graph user reads (the same scopes
  the people pickers use).

## Usage

The control reads its SPFx context and signed-in user from the shared `appGlobalStateAtom`. Seed the
atom once, before the chart mounts, and render it:

```tsx
import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  appGlobalStateAtom,
  OrganizationChart,
} from '@spteck/spfx-react-controls';
import { useSPFxContext } from '@spteck/spfx-react-controls/spfx';

export function TeamOrganizationChart(): JSX.Element {
  const context = useSPFxContext();
  const setAppGlobalState = useSetAtom(appGlobalStateAtom);
  const chartState = useAtomValue(appGlobalStateAtom);

  // Seed the chart host state so it reads the signed-in user's
  // tenant directory through Microsoft Graph.
  useEffect(() => {
    if (!context) return;
    setAppGlobalState((prev) => ({
      ...prev,
      context,
      aadUserId: context.pageContext.user?.loginName ?? '',
      userDisplayName: context.pageContext.user?.displayName ?? '',
    }));
  }, [context, setAppGlobalState]);

  // Mount the chart only after the atom is seeded: the internal data hooks
  // initialize conditionally on the context, so mounting too early causes a
  // React hook-count mismatch.
  if (!chartState?.context) return null;

  return <OrganizationChart />;
}
```

A full working example is available in the SPFx showcases (`spfx-showcase-spa`,
route `#/organization-chart`).

## Behavior

- **Employee picker** at the top (`UserPicker`): debounced server-side search over `/users` with
  paged loading; selecting a person makes them the focal user and reloads the direct reports and
  peers sections.
- **Manager chain**: `getAllManagers` expands `manager($levels=max)` so multi-level navigation works.
- **Direct reports**: lazy-loaded per focal user with infinite scroll (`PAGE_SIZE = 100` rows per
  page, `@odata.nextLink` continuation); reloads whenever the focal user changes.
- **Peers**: same paging strategy, derived from the focal user's manager.
- **Caching**: per-user `IUserData` cached through the centralized cache manager
  (`useCacheManager`), with `clearCache`/`clearAllCache` available from
  `useOrganizationChartData`.
- **Person cards**: name, job title, department, photo, and quick actions (chat, mail, call, video
  via `ECardActions`); the signed-in user is highlighted via `getCurrentUserId`.
- **Localization**: user-visible strings resolve through the `organizationChart`
  localization namespace (`useOrganizationChartStrings`).

## Host state (`appGlobalStateAtom`)

| Field            | Description                                                            |
| ---------------- | ---------------------------------------------------------------------- |
| `context`        | SPFx `BaseComponentContext` — required; drives all Graph access.       |
| `aadUserId`      | Signed-in user id (e.g. `pageContext.user.loginName`); initial focal user. |
| `userDisplayName`| Display name of the signed-in user.                                    |
| `containerWidth` | Optional; constrains the layout height calculation.                    |

The chart itself keeps `selectedUser` and `organizationTree` in the same atom as the user
navigates; hosts normally only seed `context`, `aadUserId`, and `userDisplayName`.

## Public exports

```tsx
export { OrganizationChart } from '@spteck/spfx-react-controls';
export { appGlobalStateAtom } from '@spteck/spfx-react-controls';
export type { IAppGlobalState, IAppGlobalContext } from '@spteck/spfx-react-controls';
```

## Files

```text
OrganizationChart/
├── atoms/appGlobalState.ts          Shared host state (jotai atom)
├── components/
│   ├── OrganizationChart/           Root control (picker + chain + reports)
│   ├── UserPicker/                  Debaunched employee search (Graph /users)
│   ├── RenderManagers/              Manager chain cards
│   ├── RenderSelectedUser/          Focal user card
│   ├── RenderDirectReports/         Paged direct reports, infinite scroll
│   ├── RenderPeers/                 Paged peers, infinite scroll
│   ├── PersonCard/                  Card, header, details, quick actions
│   └── RenderAttribute/             Label/value attribute rows
├── hooks/
│   ├── useOrganizationChartData.ts  Fetch/cache/paging orchestration
│   ├── useGraphAPIs.ts              Microsoft Graph queries
│   ├── useCacheManager.ts           Per-user data cache
│   ├── getCurrentUserId.ts          Signed-in user id for highlighting
│   └── useUtils.ts                  Sanitizers, color helpers
└── models/                          IUserProfile, IManager, IOrganizationNode, …
```