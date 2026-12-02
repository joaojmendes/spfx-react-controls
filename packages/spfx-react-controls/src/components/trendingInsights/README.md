# TrendingInsights

A virtualized list of trending documents and resources. Each row shows a
file-type icon, title, container name, and an optional trending score. Map your
data (for example Microsoft Graph `/me/insights/trending`) to `ITrendingItem`.

## Features

- Virtualized list for large result sets.
- Optional trending score per item.
- Skeleton loading, "load more" paging, and an error state with retry.
- Localized empty state.

## Usage

```tsx
import * as React from 'react';
import { TrendingInsights } from '@spteck/spfx-react-controls';
import type { ITrendingItem } from '@spteck/spfx-react-controls';

export const Trending: React.FC<{ items: ITrendingItem[] }> = ({ items }) => (
  <TrendingInsights
    title="Trending"
    items={items}
    showTrendingScore
    onItemClick={(item) => item.url && window.open(item.url, '_blank')}
  />
);
```

Also available from the focused entry point
`@spteck/spfx-react-controls/trending-insights`.

## Requirements

- No SPFx context is required. The control renders the `items` you pass.
- To load data from Graph, use `useGraphAPI` and map the response to
  `ITrendingItem[]`.

## Props

### `TrendingInsights`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ITrendingItem[]` | — | Items to display. An empty array shows the empty state. |
| `isLoading` | `boolean` | `false` | Shows the skeleton loader. |
| `isLoadingMore` | `boolean` | `false` | Shows the "load more" skeleton. Only relevant when `hasNextPage` is `true`. |
| `error` | `string` | — | Error message shown instead of the list. |
| `onRetry` | `() => void` | — | Called when the user clicks **Retry**. |
| `title` | `string` | — | Header title. Hidden when omitted. |
| `hasNextPage` | `boolean` | `false` | Enables infinite scroll. |
| `onLoadMore` | `() => void` | — | Called when the user scrolls to the end and `hasNextPage` is `true`. |
| `virtualizedHeight` | `number` | — | Height in pixels of the virtualized list. Required when `hasNextPage` is `true`. |
| `virtualizedItemSize` | `number` | `72` | Row height in pixels. |
| `onItemClick` | `(item: ITrendingItem) => void` | opens `item.url` | Called when a card is clicked. |
| `noItemsMessage` | `string` | localized | Message shown when `items` is empty. |
| `skeletonCount` | `number` | `6` | Number of skeleton cards while loading. |
| `showTrendingScore` | `boolean` | `false` | Shows "Trending score: X" on cards that have a `weight`. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |

### `ITrendingItem`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique identifier. |
| `title` | `string` | **Required.** Primary title. |
| `type` | `string` | Document type label (for example `xlsx`, `docx`, `Site`). |
| `containerName` | `string` | Container or site name. |
| `iconUrl` | `string` | Icon URL, data URI, or raw SVG. |
| `url` | `string` | URL opened when the card is clicked. |
| `weight` | `number` | Trending weight. Higher means more trending. |

### `TrendingInsightsSkeleton`

Renders the loading placeholder. Exported for custom layouts.
