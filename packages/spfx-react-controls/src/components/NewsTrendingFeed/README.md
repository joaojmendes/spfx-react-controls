# NewsTrendingFeed

A "Trending News" widget: a titled card with a vertical list of news items, each showing a square thumbnail, category, and headline. Use it in sidebars, dashboards, and "most popular" panels.

## Features

- Title header with an optional "view all" button.
- Items with a `linkUrl` open in a new tab on click, Enter, or Space.
- Optional item limit and fixed-height scrolling list.
- Headlines are clamped to two lines, with the full headline in a tooltip.

## Usage

```tsx
import { NewsTrendingFeed, INewsFeedItem } from '@spteck/spfx-react-controls';

const items: INewsFeedItem[] = [
  {
    id: '1',
    category: 'NEWS',
    headline: 'Contoso opens new Lisbon office',
    imageUrl: 'https://contoso.sharepoint.com/sites/news/SiteAssets/lisbon-office.jpg',
    linkUrl: 'https://contoso.sharepoint.com/sites/news/SitePages/Lisbon-office.aspx',
  },
  {
    id: '2',
    category: 'HR',
    headline: 'Open enrolment for benefits starts Monday',
    imageUrl: 'https://contoso.sharepoint.com/sites/hr/SiteAssets/benefits.jpg',
    linkUrl: 'https://contoso.sharepoint.com/sites/hr/SitePages/Benefits.aspx',
  },
  {
    id: '3',
    category: 'IT',
    headline: 'Windows updates scheduled for this weekend',
    imageUrl: 'https://contoso.sharepoint.com/sites/it/SiteAssets/updates.jpg',
    linkUrl: 'https://contoso.sharepoint.com/sites/it/SitePages/Updates.aspx',
  },
];

<NewsTrendingFeed
  title="Top stories"
  items={items}
  maxItems={5}
  onViewAll={() => window.open('https://contoso.sharepoint.com/sites/news/SitePages/News.aspx', '_blank')}
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/news-trending-feed`.

## Props

### `NewsTrendingFeed`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `INewsFeedItem[]` | — | **Required.** News items to display. Only `id`, `category`, `headline`, `imageUrl`, and `linkUrl` are used. See [`INewsFeedItem`](../NewsFeed/README.md#inewsfeeditem). |
| `title` | `string` | Localized "Trending News" | Widget title. |
| `imageSize` | `number` | `64` | Width and height of each thumbnail in pixels. |
| `maxItems` | `number` | — | Maximum number of items to show. Shows all items when omitted. |
| `onViewAll` | `() => void` | — | When set, shows a "view all" arrow button in the header that calls this handler. |
| `height` | `number \| string` | — | Fixed height of the list area (pixels or CSS length). The list scrolls when items overflow. |
| `className` | `string` | — | Additional CSS class for the root card. |

`locale` and `timeZone` are declared on `INewsTrendingFeedProps` but currently have no effect because the widget does not display dates.
