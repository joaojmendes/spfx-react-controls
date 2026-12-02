# NewsFeed

Renders a collection of news items in one of several layouts (grid, list, filmstrip, marquee, carousel, feature, masonry, or trending) using `NewsCard`, `NewsBigCard`, `NewsCardCompact`, and `NewsTrendingFeed`. Use it for news sections on intranet pages.

## Features

- Eight implemented layouts, selected with the `layout` prop.
- Measures its container and switches to compact cards on narrow containers (grid and masonry below 480px, feature below 576px).
- Optional fixed height that turns the feed into a scroll region.
- Drag-and-drop reordering in the `grid`, `list`, `masonry`, and `feature` layouts, using a drag handle that appears when hovering a card.
- Display options (body text, author and date, stats, share button, line clamping) forwarded to every card.

## Usage

```tsx
import { NewsFeed, INewsFeedItem } from '@spteck/spfx-react-controls';

const items: INewsFeedItem[] = [
  {
    id: '1',
    category: 'NEWS',
    headline: 'Contoso opens new Lisbon office',
    bodyText: 'The new office hosts the product and design teams.',
    author: 'Megan Bowen',
    date: '2026-05-10T09:00:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/news/SiteAssets/lisbon-office.jpg',
    linkUrl: 'https://contoso.sharepoint.com/sites/news/SitePages/Lisbon-office.aspx',
    views: 1240,
  },
  {
    id: '2',
    category: 'HR',
    headline: 'Open enrolment for benefits starts Monday',
    bodyText: 'Review your health, dental, and pension options before 30 May.',
    author: 'Adele Vance',
    date: '2026-05-08T08:00:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/hr/SiteAssets/benefits.jpg',
    linkUrl: 'https://contoso.sharepoint.com/sites/hr/SitePages/Benefits.aspx',
  },
  {
    id: '3',
    category: 'IT',
    headline: 'Windows updates scheduled for this weekend',
    author: 'Alex Wilber',
    date: '2026-05-07T16:30:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/it/SiteAssets/updates.jpg',
    linkUrl: 'https://contoso.sharepoint.com/sites/it/SitePages/Updates.aspx',
  },
];

<NewsFeed layout="grid" items={items} />
```

Also available from the focused entry point `@spteck/spfx-react-controls/news-feed`.

### Scrollable list with a fixed height

```tsx
<NewsFeed layout="list" items={items} height={400} bodyLines={2} />
```

### Marquee

```tsx
<NewsFeed layout="marquee" marqueeDirection="horizontal" items={items} showBodyText={false} />
```

### Drag-and-drop reordering

```tsx
import * as React from 'react';
import { NewsFeed, INewsFeedItem } from '@spteck/spfx-react-controls';

export const SortableNews: React.FC<{ initialItems: INewsFeedItem[] }> = ({ initialItems }) => {
  const [items, setItems] = React.useState(initialItems);

  return (
    <NewsFeed
      layout="grid"
      items={items}
      draggable
      onItemsReorder={setItems}
    />
  );
};
```

Each card shows a drag handle on hover. The feed keeps the new order internally and resets it whenever the `items` prop changes.

## Layouts

| Layout | Description |
| --- | --- |
| `grid` | Responsive grid of `NewsCard` items (minimum card width 280px). Below 480px, a single column of `NewsCardCompact`. |
| `list` | Vertical list of `NewsCardCompact` items at every width. |
| `filmstrip` | Horizontally scrollable strip of `NewsCard` items (every fourth card uses the `overlay` variant). |
| `marquee` | Auto-scrolling ticker that pauses on hover. `vertical` scrolls flat `NewsCardCompact` items upward; `horizontal` scrolls `NewsCard` items sideways. |
| `carousel` | `Carousel` of `NewsCard` items with previous/next buttons. |
| `feature` | Groups of six items: a `NewsBigCard` overlay with two `NewsCard` items, then two `NewsCard` items with a `NewsBigCard` overlay. Below 576px, a list of `NewsCardCompact`. |
| `masonry` | CSS-columns masonry of `NewsCard` and `NewsBigCard` overlay items at their natural height (up to five columns depending on width). Below 480px, a list of `NewsCardCompact`. |
| `trending` | `NewsTrendingFeed` widget. Uses only `items`, `locale`, `timeZone`, and `height`. |

`mosaic` is accepted by the `NewsFeedLayout` type but is not implemented and renders the `grid` layout.

## Requirements

- When an item has `likes` greater than 0, the heart icon is loaded from `https://raw.githubusercontent.com/microsoft/fluentui-emoji/` at runtime.

## Props

### `NewsFeed`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `INewsFeedItem[]` | — | **Required.** News items to display. |
| `layout` | `NewsFeedLayout` | `'grid'` | Layout variant. See [Layouts](#layouts). |
| `marqueeDirection` | `'vertical' \| 'horizontal'` | `'vertical'` | Scroll direction for the `marquee` layout. |
| `height` | `number \| string` | — | Fixed feed height. When set, the feed becomes a vertical scroll region. |
| `locale` | `string` | `navigator.language` | Locale used to format item dates. |
| `timeZone` | `string` | Browser time zone | IANA time zone used to format item dates. |
| `headlineLines` | `number` | — | Maximum number of headline lines in each card. |
| `bodyLines` | `number` | — | Maximum number of body text lines in each card. |
| `showBodyText` | `boolean` | `true` | Show body text on each card. |
| `showAuthorDate` | `boolean` | `true` | Show the author and date on each card. |
| `showStats` | `boolean` | `true` | Show views and likes on each card. |
| `showComments` | `boolean` | `true` | Show the comments count on each card that supports it (`NewsCard`, `NewsBigCard`). |
| `showShare` | `boolean` | `false` | Show a share button on each card. |
| `onShare` | `(item: INewsItem) => void` | — | Called with the card's item when its share button is clicked. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | Click handler forwarded to every card. How it combines with an item's `linkUrl` depends on the card type; see [`NewsCard`](../NewsCard/README.md) and [`NewsCardCompact`](../NewsCardCompact/README.md). |
| `draggable` | `boolean` | `false` | Enable drag-and-drop reordering in the `grid`, `list`, `masonry`, and `feature` layouts. |
| `onItemsReorder` | `(reorderedItems: INewsFeedItem[]) => void` | — | Called with the full reordered array after a card is dropped in a new position. |
| `className` | `string` | — | Additional CSS class for the feed root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the feed root. |

`INewsFeedProps` extends `IBaseProps`, but only `className`, `styles`, and `height` are applied. `showCardSettings` is declared but currently has no effect.

## Types

### `INewsFeedItem`

Extends [`INewsItem`](../NewsCard/README.md#inewsitem).

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Unique key used as the React key and for drag-and-drop. |
| `linkUrl` | `string` | — | URL opened in a new tab when the card (or, for `NewsCard` and `NewsBigCard`, its headline) is clicked. |

### `NewsFeedLayout`

`'grid' | 'list' | 'filmstrip' | 'marquee' | 'carousel' | 'mosaic' | 'feature' | 'masonry' | 'trending'`
