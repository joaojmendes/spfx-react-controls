# NewsBigCard

A large news card with a prominent image beside the category, headline, body text, author, date, and stats. Use it to feature a single story, for example at the top of a news page.

## Features

- Two variants: `default` (image column on the left, content on the right) and `overlay` (full image background with a gradient and text on top).
- Optional link or click handler on the headline.
- Views, likes, and comments counts, plus an optional share button.
- Overdue accent and locale/time-zone aware date formatting.

## Usage

```tsx
import { NewsBigCard } from '@spteck/spfx-react-controls';

<NewsBigCard
  item={{
    category: 'FEATURED',
    headline: 'Contoso announces its 2026 sustainability goals',
    bodyText: 'Our new commitments cover renewable energy, supply-chain emissions, and office waste reduction across all regions.',
    author: 'Megan Bowen',
    date: '2026-05-10T09:00:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/news/SiteAssets/sustainability.jpg',
    views: 3200,
    likes: 140,
  }}
  linkUrl="https://contoso.sharepoint.com/sites/news/SitePages/Sustainability-2026.aspx"
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/news-big-card`.

### Overlay variant

```tsx
<NewsBigCard
  variant="overlay"
  item={{
    category: 'EVENTS',
    headline: 'Join the Contoso hackathon in Lisbon',
    bodyText: 'Three days of building, learning, and sharing with teams from every region.',
    author: 'Adele Vance',
    date: new Date('2026-06-01'),
    imageUrl: 'https://contoso.sharepoint.com/sites/news/SiteAssets/hackathon.jpg',
  }}
  height={400}
  headlineLines={2}
  bodyLines={2}
/>
```

## Requirements

- When `item.likes` is greater than 0, the heart icon is loaded from `https://raw.githubusercontent.com/microsoft/fluentui-emoji/` at runtime.

## Props

### `NewsBigCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `INewsItem` | — | **Required.** News content to display. See [`INewsItem`](../NewsCard/README.md#inewsitem). |
| `variant` | `'default' \| 'overlay'` | `'default'` | Visual variant. |
| `imageWidth` | `number` | `320` | Width of the image column in pixels (`default` variant). |
| `height` | `number \| string` | `340` | Card height in pixels or any CSS length. In the `overlay` variant it sets the minimum height. |
| `linkUrl` | `string` | — | When set, the headline renders as a link that opens this URL in a new tab. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | When set, the headline renders as a link that calls this handler. Ignored when `linkUrl` is also set. |
| `isOverDue` | `boolean` | `false` | Applies the warning colour accent to the card, category, date, and views count. |
| `maxWidth` | `string \| number` | `'100%'` | Maximum card width. |
| `locale` | `string` | `navigator.language` | Locale used to format `item.date`. |
| `timeZone` | `string` | Browser time zone | IANA time zone used to format `item.date`. |
| `headlineLines` | `number` | — | Maximum number of headline lines before truncation. Not clamped when omitted. |
| `bodyLines` | `number` | — | Maximum number of body text lines before truncation. Not clamped when omitted. |
| `showBodyText` | `boolean` | `true` | Show the body text. |
| `showAuthorDate` | `boolean` | `true` | Show the author and date. |
| `showStats` | `boolean` | `true` | Show the views and likes counts. |
| `showComments` | `boolean` | `true` | Show the comments count. |
| `showShare` | `boolean` | `false` | Show a share button in the stats area. |
| `onShare` | `(item: INewsItem) => void` | — | Called with the card's item when the share button is clicked. |
| `className` | `string` | — | Additional CSS class for the card root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the card root. |

`INewsBigCardProps` extends `IBaseProps`, but only `className`, `styles`, `maxWidth`, and `height` are applied.

The views count is shown whenever `item.views` is defined. Likes and comments are shown only when greater than 0.

Dates from the last seven days are shown in relative form; older dates use the `dd MMM yyyy` format. Strings that cannot be parsed as dates are shown as-is.
