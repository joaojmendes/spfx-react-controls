# NewsCard

A vertical news card that shows an image, category, headline, body text, author, date, and engagement stats for a single `INewsItem`. Use it in grids and carousels of news or announcements.

## Features

- Two variants: `default` (image on top, text below) and `overlay` (full-bleed image with text over a gradient).
- Optional link or click handler on the headline.
- Views, likes, and comments counts with compact formatting (for example `1.2K`), plus an optional share button.
- Overdue accent that switches the border, category, and date to the warning colour.
- Locale and time-zone aware date formatting.
- Requests resized images from SharePoint thumbnail URLs (`getpreview.ashx` or URLs with `width`/`maxwidth` parameters) to match the rendered size.

## Usage

```tsx
import { NewsCard } from '@spteck/spfx-react-controls';

<NewsCard
  item={{
    id: 'news-1',
    category: 'NEWS',
    headline: 'Contoso opens new Lisbon office',
    bodyText: 'The new office hosts the product and design teams and opens to visitors in June.',
    author: 'Megan Bowen',
    date: '2026-05-10T09:00:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/news/SiteAssets/lisbon-office.jpg',
    views: 1240,
    likes: 87,
    comments: 12,
  }}
  linkUrl="https://contoso.sharepoint.com/sites/news/SitePages/Lisbon-office.aspx"
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/news-card`.

### Overlay variant

```tsx
<NewsCard
  variant="overlay"
  item={{
    category: 'FEATURED',
    headline: 'Q3 town hall recap',
    author: 'Adele Vance',
    date: new Date('2026-04-20'),
    imageUrl: 'https://contoso.sharepoint.com/sites/news/SiteAssets/townhall.jpg',
  }}
  maxWidth="100%"
  styles={{ flex: 1, minWidth: 220 }}
/>
```

### Click handler and share button

```tsx
import * as React from 'react';
import { NewsCard, INewsItem } from '@spteck/spfx-react-controls';

const newsItem: INewsItem = {
  id: 'news-2',
  category: 'ANNOUNCEMENT',
  headline: 'New expense policy takes effect on 1 July',
  bodyText: 'Review the updated travel and expense guidelines before submitting your next claim.',
  author: 'Alex Wilber',
  date: '2026-06-15T08:00:00Z',
  imageUrl: 'https://contoso.sharepoint.com/sites/finance/SiteAssets/expense-policy.jpg',
};

export const PolicyNewsCard: React.FC<{ onOpen: (id?: string) => void }> = ({ onOpen }) => (
  <NewsCard
    item={newsItem}
    onClick={() => onOpen(newsItem.id)}
    showShare
    onShare={(item) => void navigator.clipboard.writeText(item.headline)}
    headlineLines={2}
    bodyLines={3}
  />
);
```

## Requirements

- When `item.likes` is greater than 0, the heart icon is loaded from `https://raw.githubusercontent.com/microsoft/fluentui-emoji/` at runtime.

## Props

### `NewsCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `INewsItem` | — | **Required.** News content to display. See [`INewsItem`](#inewsitem). |
| `variant` | `'default' \| 'overlay'` | `'default'` | `default` stacks a 16:9 image above the text. `overlay` shows the image as a full-bleed background with text over a gradient (minimum height 280px). |
| `linkUrl` | `string` | — | When set, the headline renders as a link that opens this URL in a new tab. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | When set, the headline renders as a link that calls this handler. Ignored when `linkUrl` is also set. |
| `isOverDue` | `boolean` | `false` | Applies the warning colour to the border, category, date, and views count. |
| `maxWidth` | `string \| number` | `280` | Maximum card width. |
| `imageHeight` | `number` | `210` | Target image height in pixels used when requesting a resized SharePoint thumbnail in the `default` variant. The image is always displayed at 16:9. |
| `locale` | `string` | `navigator.language` | Locale used to format `item.date`. |
| `timeZone` | `string` | Browser time zone | IANA time zone used to format `item.date`. |
| `headlineLines` | `number` | — | Maximum number of headline lines before truncation. Not clamped when omitted. |
| `bodyLines` | `number` | — | Maximum number of body text lines before truncation. Not clamped when omitted. |
| `showBodyText` | `boolean` | `true` | Show the body text. Body text is always hidden on viewports 480px wide or narrower. |
| `showAuthorDate` | `boolean` | `true` | Show the author and date. |
| `showStats` | `boolean` | `true` | Show the views and likes counts. |
| `showComments` | `boolean` | `true` | Show the comments count. |
| `showShare` | `boolean` | `false` | Show a share button in the stats area. |
| `onShare` | `(item: INewsItem) => void` | — | Called with the card's item when the share button is clicked. |
| `className` | `string` | — | Additional CSS class for the card root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the card root. |

`INewsCardProps` extends `IBaseProps`, but only `className`, `styles`, and `maxWidth` are applied. `showCardSettings` is declared on the interface but currently has no effect.

The views count is shown whenever `item.views` is defined. Likes and comments are shown only when greater than 0.

Dates from the last seven days are shown in relative form; older dates use the `dd MMM yyyy` format. Strings that cannot be parsed as dates are shown as-is.

## Types

### `INewsItem`

Shared data shape for `NewsCard`, `NewsCardCompact`, `NewsBigCard`, `NewsFeed`, and `NewsTrendingFeed`. Exported from the package root.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | Optional unique identifier. |
| `headline` | `string` | — | **Required.** Card headline. Also used as the image `alt` text. |
| `category` | `string` | — | Category label shown above the headline (for example `NEWS`). |
| `bodyText` | `string` | — | Short description. |
| `author` | `string` | — | Author display name. |
| `date` | `string \| Date` | — | Published date as an ISO string, `Date`, or preformatted string. |
| `imageUrl` | `string` | — | Image URL. |
| `views` | `number` | — | Number of views. |
| `likes` | `number` | — | Number of likes. |
| `comments` | `number` | — | Number of comments. |
