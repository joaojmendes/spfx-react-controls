# CompanyDirectory

A Microsoft Graph company directory control (migrated from `@spteck/m365-widgets`). It renders a
searchable employee directory of the signed-in tenant: a search box, grid/list layout toggle, and
person cards showing name, job title, department, email, phone, office and a quick-actions menu
(chat, mail, call, video).

All data is read live from Microsoft Graph through the SPFx context — `GET /users` (search/browse,
paged, `@odata.nextLink`) and `/users/{id}/photo/$value` — so it always reflects the real tenant
directory.

## Requirements

- An SPFx host inside `SPFxControlsProvider` (the control reads the context and seeds its data
  hooks from it).
- Signed-in user directory permissions sufficient for Microsoft Graph user reads (the same scopes
  the people pickers use).

## Usage

The control reads its SPFx context and theme from the shared `appGlobalStateAtom`. Seed the atom
once, before the directory mounts, and render it:

```tsx
import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  companyDirectoryStateAtom,
  CompanyDirectoryControl,
} from '@spteck/spfx-react-controls';
import { useSPFxContext } from '@spteck/spfx-react-controls/spfx';

export function CompanyDirectorySection(): JSX.Element {
  const context = useSPFxContext();
  const setAppGlobalState = useSetAtom(companyDirectoryStateAtom);
  const state = useAtomValue(companyDirectoryStateAtom);

  // Seed the host state so the directory reads the tenant directory
  // through Microsoft Graph.
  useEffect(() => {
    if (!context) return;
    setAppGlobalState((prev) => ({ ...prev, context }));
  }, [context, setAppGlobalState]);

  // Mount only after the atom is seeded: the internal components read the
  // seeded context, so mounting too early renders nothing.
  if (!state?.context) return null;

  return (
    <CompanyDirectoryControl
      title="Company Directory"
      context={context}
      containerHeight={600}
    />
  );
}
```

A full working example is available in the SPFx showcases
(`spfx-react-controls-web`).

## Behavior

- **Search box** at the top: server-side search over `/users` with a bounded result limit; the
  submitted query and the input value are kept separate so typing does not reload results. No
  query shows the default directory view.
- **Grid / list layout toggle** (`GridButtons`): switches between card grid and compact list
  renderings of the same user set.
- **Paging**: direct-report and user-list requests use `$top` page sizing with true Graph
  `@odata.nextLink` continuation (`hasMore`/`nextPageToken`), not client-side slicing of the
  full collection.
- **Person cards**: name, job title, department, photo (via `/users/{id}/photo/$value`) and quick
  actions (chat, mail, call, video).
- **Empty/error states**: `RenderNoUsers` for empty result sets, skeletons while loading, and
  typed error surfacing from the Graph hooks.
- **Localization**: user-visible strings resolve through the `companyDirectory`
  localization namespace (`useCompanyDirectoryStrings`).

## Host state (`appGlobalStateAtom`)

| Field   | Description                                             |
| ------- | ------------------------------------------------------- |
| context | SPFx `IAppGlobalContext` (context + `pageContext.user`) |
| theme   | Fluent UI `Theme` used by tooltips and cards            |

## Notes

- The `IApplicationContext` contract of the original `@spteck/react-controls-v2` does not exist in
  this library; the migrated `IAppGlobalContext` (SPFx `BaseComponentContext` extended with the
  loose page-context fields the widgets read) is the replacement, shared with OrganizationChart.
- The root export aliases this control's state atom as
  `companyDirectoryStateAtom` (and its host-state type as
  `ICompanyDirectoryHostState`) so it never collides with OrganizationChart's
  `appGlobalStateAtom`/`IAppGlobalState`. The unaliased names live in the
  `./components/CompanyDirectory` entrypoint if you prefer explicit imports.