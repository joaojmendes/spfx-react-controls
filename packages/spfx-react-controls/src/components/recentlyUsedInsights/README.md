# RecentlyUsedInsights

A virtualized list of recently used documents and resources. Each row shows a
file-type icon, title, subtitle, and last-accessed date. The control is
data-source agnostic: map your data (for example Microsoft Graph
`/me/insights/used`) to `IRecentlyUsedItem`.

## Features

- Virtualized list for large result sets.
- Skeleton loading, "load more" paging, and an error state with retry.
- File-type icon detection from `iconUrl`, `type`, `mediaType`, or Graph
  `resourceVisualization`.
- Localized empty state and date formatting by `locale` and `timeZone`.

## Usage

```tsx
import * as React from 'react';
import { RecentlyUsedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlyUsedItem } from '@spteck/spfx-react-controls';

export const Recent: React.FC<{ items: IRecentlyUsedItem[] }> = ({ items }) => (
  <RecentlyUsedInsights
    title="Recently used"
    items={items}
    onItemClick={(item) => item.url && window.open(item.url, '_blank')}
  />
);
```

Also available from the focused entry point
`@spteck/spfx-react-controls/recently-used-insights`.

## Requirements

- No SPFx context is required. The control renders the `items` you pass.
- To load data from Graph, use `useGraphAPI` and map the response to
  `IRecentlyUsedItem[]`.

## Props

### `RecentlyUsedInsights`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IRecentlyUsedItem[]` | — | Items to display. An empty array shows the empty state. |
| `isLoading` | `boolean` | `false` | Shows the skeleton loader. |
| `isLoadingMore` | `boolean` | `false` | Shows the "load more" skeleton. Only relevant when `hasNextPage` is `true`. |
| `error` | `string` | — | Error message shown instead of the list. |
| `onRetry` | `() => void` | — | Called when the user clicks **Retry**. |
| `title` | `string` | — | Header title. Hidden when omitted. |
| `hasNextPage` | `boolean` | `false` | Enables infinite scroll. |
| `onLoadMore` | `() => void` | — | Called when the user scrolls to the end and `hasNextPage` is `true`. |
| `virtualizedHeight` | `number` | — | Height in pixels of the virtualized list. Required when `hasNextPage` is `true`. |
| `virtualizedItemSize` | `number` | `72` | Row height in pixels. |
| `onItemClick` | `(item: IRecentlyUsedItem) => void` | — | Called when a card is clicked. |
| `noItemsMessage` | `string` | localized | Message shown when `items` is empty. |
| `skeletonCount` | `number` | `6` | Number of skeleton cards while loading. |
| `locale` | `string` | `navigator.language` | Locale for date formatting. |
| `timeZone` | `string` | resolved | IANA time zone for date formatting. |
| `className` | `string` | — | Extra class on the root container. |
| `style` | `React.CSSProperties` | — | Inline style on the root container. |

### `IRecentlyUsedItem`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique identifier. |
| `title` | `string` | **Required.** Display title. |
| `subtitle` | `string` | Secondary label. |
| `iconUrl` | `string` | Icon URL, data URI, or raw SVG. |
| `type` | `string` | Semantic type (for example `word`, `pdf`, `spsite`). |
| `mediaType` | `string` | MIME type. |
| `resourceType` | `string` | Resource type from external sources. |
| `fileName` | `string` | File name when `title` is not the file name. |
| `resourceVisualization` | `{ type?; mediaType?; title?; containerWebUrl?; containerDisplayName? }` | Graph-style visualization payload. |
| `resourceReference` | `{ type?; webUrl? }` | Graph-style reference payload. |
| `url` | `string` | URL opened on click when `onItemClick` is not provided. |
| `lastAccessedDateTime` | `string` | ISO date-time of last access. |

### `RecentlyUsedInsightsSkeleton`

Renders the loading placeholder. Exported for custom layouts.
