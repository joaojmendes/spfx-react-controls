# RecentlySharedInsights

A virtualized list of documents recently shared with the user. Each row shows a
file-type icon, title, subtitle, who shared it, and an avatar group of the people
it was shared with. Map your data (for example Microsoft Graph
`/me/insights/shared`) to `IRecentlySharedItem`.

## Features

- Virtualized list for large result sets.
- Avatar group of recipients with an overflow count.
- Custom avatar rendering per recipient.
- Skeleton loading, "load more" paging, and an error state with retry.
- Localized empty state and date formatting by `locale` and `timeZone`.

## Usage

```tsx
import * as React from 'react';
import { RecentlySharedInsights } from '@spteck/spfx-react-controls';
import type { IRecentlySharedItem } from '@spteck/spfx-react-controls';

export const Shared: React.FC<{ items: IRecentlySharedItem[] }> = ({ items }) => (
  <RecentlySharedInsights
    title="Shared with me"
    items={items}
    onItemClick={(item) => item.url && window.open(item.url, '_blank')}
  />
);
```

Also available from the focused entry point
`@spteck/spfx-react-controls/recently-shared-insights`.

## Requirements

- No SPFx context is required. The control renders the `items` you pass.
- To load data from Graph, use `useGraphAPI` and map the response to
  `IRecentlySharedItem[]`.

## Props

### `RecentlySharedInsights`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IRecentlySharedItem[]` | — | Items to display. An empty array shows the empty state. |
| `isLoading` | `boolean` | `false` | Shows skeleton cards while loading. |
| `isLoadingMore` | `boolean` | `false` | Shows the "load more" skeleton. Only relevant when `hasNextPage` is `true`. |
| `error` | `string` | — | Error message shown instead of the list. |
| `onRetry` | `() => void` | — | Called when the user clicks **Retry**. |
| `title` | `string` | — | Header title. Hidden when omitted. |
| `hasNextPage` | `boolean` | `false` | Enables infinite scroll. |
| `onLoadMore` | `() => void` | — | Called when the user scrolls to the end and `hasNextPage` is `true`. |
| `virtualizedHeight` | `number` | — | Height in pixels of the virtualized list. Required when `hasNextPage` is `true`. |
| `virtualizedItemSize` | `number` | `72` | Row height in pixels. |
| `onItemClick` | `(item: IRecentlySharedItem) => void` | opens `item.url` | Called when a card is clicked. |
| `noItemsMessage` | `string` | localized | Message shown when `items` is empty. |
| `skeletonCount` | `number` | `6` | Number of skeleton cards while loading. |
| `renderAvatar` | `(user: IRecentlySharedUser, index: number) => React.ReactNode` | Fluent `AvatarGroupItem` | Custom avatar renderer for the `sharedWith` list. |
| `maxAvatars` | `number` | `5` | Maximum avatars shown inline before an overflow count. |
| `locale` | `string` | `navigator.language` | Locale for date formatting. |
| `timeZone` | `string` | resolved | IANA time zone for date formatting. |
| `className` | `string` | — | Extra class on the root container. |
| `style` | `React.CSSProperties` | — | Inline style on the root container. |

### `IRecentlySharedItem`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique identifier. |
| `title` | `string` | **Required.** Display title. |
| `subtitle` | `string` | Container name, site, or secondary label. |
| `iconUrl` | `string` | Icon URL, data URI, or raw SVG. |
| `url` | `string` | URL opened when the card is clicked. |
| `lastSharedDateTime` | `string` | ISO 8601 date-time of when the item was shared. |
| `sharedBy` | `string` | Display name of the person who shared the item. |
| `sharedWith` | `IRecentlySharedUser[]` | Users the item was shared with. Renders an avatar group. |

### `IRecentlySharedUser`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique identifier. |
| `displayName` | `string` | **Required.** Display name. |
| `imageUrl` | `string` | Profile photo URL. |

### `RecentlySharedInsightsSkeleton`

Renders the loading placeholder. Exported for custom layouts.
