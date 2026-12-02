# NewsCardCompact

A horizontal news card with a thumbnail beside the category, headline, body text, author, date, and stats. Use it for news lists, sidebars, and narrow layouts.

## Features

- Three variants: `default` (rounded card with border and shadow), `flat` (no border, radius, or shadow; bottom separator only), and `overlay` (background image with text at the bottom).
- Thumbnail on the left or right.
- The whole card is clickable and keyboard accessible (Enter or Space) when `linkUrl` or `onClick` is set.
- Views, likes, and comments counts, plus an optional share button.
- Overdue accent and locale/time-zone aware date formatting.

## Usage

```tsx
import { NewsCardCompact } from '@spteck/spfx-react-controls';

<NewsCardCompact
  item={{
    category: 'NEWS',
    headline: 'Contoso opens new Lisbon office',
    bodyText: 'The new office hosts the product and design teams.',
    author: 'Megan Bowen',
    date: '2026-05-10T09:00:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/news/SiteAssets/lisbon-office.jpg',
    views: 1240,
  }}
  linkUrl="https://contoso.sharepoint.com/sites/news/SitePages/Lisbon-office.aspx"
  maxWidth={480}
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/news-card-compact`.

### News list

```tsx
import { NewsCardCompact, Stack, INewsItem } from '@spteck/spfx-react-controls';

const items: (INewsItem & { url: string })[] = [
  {
    id: '1',
    category: 'HR',
    headline: 'Open enrolment for benefits starts Monday',
    author: 'Adele Vance',
    date: '2026-05-12T08:00:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/hr/SiteAssets/benefits.jpg',
    url: 'https://contoso.sharepoint.com/sites/hr/SitePages/Benefits.aspx',
  },
  {
    id: '2',
    category: 'IT',
    headline: 'Windows updates scheduled for this weekend',
    author: 'Alex Wilber',
    date: '2026-05-11T16:30:00Z',
    imageUrl: 'https://contoso.sharepoint.com/sites/it/SiteAssets/updates.jpg',
    url: 'https://contoso.sharepoint.com/sites/it/SitePages/Updates.aspx',
  },
];

<Stack direction="vertical" gap="s">
  {items.map((item) => (
    <NewsCardCompact
      key={item.id}
      item={item}
      variant="flat"
      imagePosition="right"
      linkUrl={item.url}
      showBodyText={false}
    />
  ))}
</Stack>
```

## Requirements

- When `item.likes` is greater than 0, the heart icon is loaded from `https://raw.githubusercontent.com/microsoft/fluentui-emoji/` at runtime.

## Props

### `NewsCardCompact`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `item` | `INewsItem` | — | **Required.** News content to display. See [`INewsItem`](../NewsCard/README.md#inewsitem). |
| `variant` | `'default' \| 'flat' \| 'overlay'` | `'default'` | Visual variant. `overlay` uses `item.imageUrl` as the card background. |
| `imagePosition` | `'left' \| 'right'` | `'left'` | Thumbnail position in the `default` and `flat` variants. |
| `imageWidth` | `number` | `120` | Thumbnail width in pixels. |
| `height` | `number` | — | Card height in pixels. In the `overlay` variant it sets the minimum height (160px when omitted). |
| `linkUrl` | `string` | — | Opens this URL in a new tab when the card or headline is clicked. |
| `onClick` | `(ev: React.MouseEvent<HTMLDivElement>) => void` | — | Called when the card is clicked or activated with Enter or Space. Takes priority over `linkUrl` for card clicks; a headline click opens `linkUrl` when both are set. |
| `isOverDue` | `boolean` | `false` | Applies the warning colour accent to the card, category, author, and date. |
| `maxWidth` | `string \| number` | `'100%'` | Maximum card width. |
| `locale` | `string` | `navigator.language` | Locale used to format `item.date`. |
| `timeZone` | `string` | Browser time zone | IANA time zone used to format `item.date`. |
| `headlineLines` | `number` | — | Maximum number of headline lines before truncation. Not clamped when omitted. |
| `bodyLines` | `number` | `1` | Maximum number of body text lines before truncation. |
| `showBodyText` | `boolean` | `true` | Show the body text. Body text is always hidden on viewports 480px wide or narrower. |
| `showAuthorDate` | `boolean` | `true` | Show the author and date. |
| `showStats` | `boolean` | `true` | Show the views and likes counts. |
| `showShare` | `boolean` | `false` | Show a share button in the stats area. |
| `onShare` | `(item: INewsItem) => void` | — | Called with the card's item when the share button is clicked. |
| `className` | `string` | — | Additional CSS class for the card root. |
| `styles` | `React.CSSProperties` | — | Inline styles merged onto the card root. |

`INewsCardCompactProps` extends `IBaseProps`, but only `className`, `styles`, `maxWidth`, and `height` are applied. `showComments` and `showCardSettings` are declared on the interface but currently have no effect; the comments count is always shown when `item.comments` is greater than 0.

Dates from the last seven days are shown in relative form; older dates use the `dd MMM yyyy` format. Strings that cannot be parsed as dates are shown as-is.

### `NewsCardCompactMeta`

The author, date, and stats row used inside `NewsCardCompact`. Exported for building custom compact cards.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `author` | `string` | — | Author display name. |
| `dateText` | `string` | — | Preformatted date text. |
| `views` | `number` | — | Views count. |
| `likes` | `number` | — | Likes count. |
| `comments` | `number` | — | Comments count. |
| `showComments` | `boolean` | `true` | Show the comments count. |
| `isOverlay` | `boolean` | `false` | Render a single white row for use on dark overlay backgrounds. |
| `isOverDue` | `boolean` | `false` | Apply the warning colour to the author, date, and views count. |
| `showAuthorDate` | `boolean` | `true` | Show the author and date. |
| `showStats` | `boolean` | `true` | Show the views and likes counts. |
| `showShare` | `boolean` | `false` | Show a share button. |
| `onShare` | `() => void` | — | Called when the share button is clicked. |
| `className` | `string` | — | Additional CSS class. |
| `style` | `React.CSSProperties` | — | Inline styles. |

The row renders nothing when there is no author, date, or stat to show.
