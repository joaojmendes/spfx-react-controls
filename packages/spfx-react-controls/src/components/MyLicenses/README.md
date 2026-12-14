# MyLicenses

Displays software licenses in a sortable, resizable grid with a product icon, description,
category, status badge, and seat usage. It accepts any license source (Microsoft 365, Adobe,
GitHub, and so on); you load and map the data.

## Features

- Columns: License, Description, Category, Status, and Seats (`used / total`). Click a header to
  sort; the grid starts sorted by license name.
- Built-in product icons matched from the license name (for example Microsoft 365, Teams,
  SharePoint, Power BI, Azure DevOps, GitHub Copilot). `iconUrl` overrides the match, and a
  certificate icon is used when nothing matches.
- Status badge colors: `Active` (success), `Expired` (danger), `Suspended` (warning), `Pending`
  (informative); other values use a subtle badge. Matching is case-insensitive.
- Optional column picker (`showColumnSelector`). The License column is always visible.
- Skeleton, error, and empty states, plus optional infinite scroll.
- Row click callback (`onRowClick`).

## Usage

```tsx
import { MyLicenses, type ILicense } from '@spteck/spfx-react-controls';

const licenses: ILicense[] = [
  {
    id: 'm365-e5',
    name: 'Microsoft 365 E5',
    description: 'Enterprise productivity and security suite',
    category: 'Microsoft 365',
    status: 'Active',
    seats: 250,
    seatsUsed: 212,
  },
  {
    id: 'copilot',
    name: 'Microsoft 365 Copilot',
    category: 'Microsoft 365',
    status: 'Pending',
    seats: 50,
    seatsUsed: 12,
  },
  {
    id: 'gh-copilot',
    name: 'GitHub Copilot Business',
    category: 'GitHub',
    status: 'Expired',
  },
];

<MyLicenses
  licenses={licenses}
  showColumnSelector
  onRowClick={(license) => console.log('Selected', license.name)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/my-licenses`.

### Loading, error, and empty states

```tsx
<MyLicenses licenses={licenses} isLoading={isLoading} error={error} />
```

The skeleton shows while `isLoading` is `true` and `licenses` is empty. `error` replaces the grid
with an error message. An empty `licenses` array shows `noItemsMessage`.

### Infinite scroll

```tsx
<MyLicenses
  licenses={licenses}
  virtualizedHeight={480}
  enableInfiniteScroll
  hasNextPage={hasNextPage}
  isLoadingMore={isLoadingMore}
  onLoadMore={loadNextPage}
/>;
```

### Loading data from Microsoft Graph

`GET /me/licenseDetails` returns the signed-in user's Microsoft 365 licenses. The least-privileged
delegated permission is `LicenseAssignment.Read.All`, and Microsoft Graph also requires the user to
hold a supported Microsoft Entra role for this call (see
[List licenseDetails](https://learn.microsoft.com/graph/api/user-list-licensedetails)). The
example reads the SPFx context from `SPFxControlsProvider`.

```tsx
import * as React from 'react';
import { MyLicenses, useSPFxContext, type ILicense } from '@spteck/spfx-react-controls';

interface IGraphLicenseDetails {
  id: string;
  skuPartNumber: string;
  servicePlans: { servicePlanName: string }[];
}

export const MyM365Licenses: React.FC = () => {
  const context = useSPFxContext();
  const [licenses, setLicenses] = React.useState<ILicense[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string>();

  React.useEffect(() => {
    if (!context) return;
    const load = async (): Promise<void> => {
      try {
        const client = await context.msGraphClientFactory.getClient('3');
        const response: { value: IGraphLicenseDetails[] } = await client
          .api('/me/licenseDetails')
          .get();
        setLicenses(
          response.value.map((detail) => ({
            id: detail.id,
            name: detail.skuPartNumber,
            description: `${detail.servicePlans.length} service plans`,
            category: 'Microsoft 365',
          })),
        );
      } catch {
        setError('Unable to load license details.');
      } finally {
        setIsLoading(false);
      }
    };
    void load();
  }, [context]);

  return <MyLicenses licenses={licenses} isLoading={isLoading} error={error} />;
};
```

## Requirements

- `iconUrl` is rendered with `InlineSVG`, so it must be SVG: an SVG URL, a `data:image/svg+xml`
  URI, or SVG markup. Remote URLs are downloaded at runtime with `fetch` and must allow
  cross-origin requests. Other image formats aren't displayed. The built-in product icons are
  bundled with the library.

## Props

### `MyLicenses`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `licenses` | `ILicense[]` | `[]` | Licenses to display. |
| `isLoading` | `boolean` | `false` | Shows a skeleton while `licenses` is empty. |
| `error` | `string` | — | Error message shown instead of the grid. |
| `onRetry` | `() => void` | — | Accepted but not used: the error state has no Retry button. |
| `noItemsMessage` | `string` | Localized "No licenses found." | Message shown when `licenses` is empty. |
| `onRowClick` | `(item: ILicense) => void` | — | Called when a row is selected. Enables single-row selection. |
| `defaultVisibleColumnIds` | `string[]` | `['name', 'description', 'category', 'status', 'seats']` | Columns visible on first render. Read once when the control mounts. |
| `showColumnSelector` | `boolean` | `false` | Shows a Columns menu to show or hide columns. |
| `enableInfiniteScroll` | `boolean` | `false` | Calls `onLoadMore` when the grid is scrolled near the end. |
| `onLoadMore` | `() => void` | — | Called to load the next page. Requires `enableInfiniteScroll`. |
| `hasNextPage` | `boolean` | `false` | More licenses can be loaded. |
| `isLoadingMore` | `boolean` | `false` | A next-page request is in progress. |
| `virtualizedHeight` | `number` | — | Fixed grid height in pixels. Needed for infinite scroll, because the grid must overflow. |
| `className` | `string` | — | CSS class applied to the root container. |
| `style` | `React.CSSProperties` | — | Inline style applied to the root container. |

### `MyLicensesSkeleton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` | `6` | Number of skeleton rows. |

## Types

### `ILicense`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Unique identifier, used as the row key. |
| `name` | `string` | **Required.** License or product name. Also used to pick the built-in icon. |
| `description` | `string` | Edition, plan, or short description. |
| `status` | `string` | Status label, for example `Active`, `Expired`, `Suspended`, or `Pending`. |
| `iconUrl` | `string` | SVG icon that overrides the built-in icon. |
| `category` | `string` | Vendor or category, for example `Microsoft 365` or `Adobe`. |
| `expiryDate` | `string \| Date` | Not displayed; passed through to `onRowClick`. |
| `seats` | `number` | Total seats. The Seats column shows `—` when omitted. |
| `seatsUsed` | `number` | Seats in use. Defaults to `0` when `seats` is set. |
| `[key: string]` | `unknown` | Any additional fields you want to carry through. |
