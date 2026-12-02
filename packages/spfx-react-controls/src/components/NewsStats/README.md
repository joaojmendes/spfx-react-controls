# NewsStats

A compact row of engagement stats (views, likes, and comments) with an optional share button. It is used by the news cards and can be reused in custom news layouts.

## Features

- Views, likes, and comments shown as icon buttons with the count underneath and a tooltip.
- Compact number formatting (for example `1.2K`, `1.5M`).
- Optional share button that does not propagate clicks to a parent card.
- Renders nothing when there is nothing to show.

## Usage

```tsx
import { NewsStats } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<NewsStats
  views={1240}
  likes={87}
  comments={12}
  color={tokens.colorNeutralForeground3}
  showShare
  onShare={() => void navigator.clipboard.writeText('https://contoso.sharepoint.com/sites/news/SitePages/Lisbon-office.aspx')}
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/news-stats`.

## Requirements

- When `likes` is greater than 0, the heart icon is loaded from `https://raw.githubusercontent.com/microsoft/fluentui-emoji/` at runtime.

## Props

### `NewsStats`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string` | — | **Required.** Colour of the icons and counts. |
| `views` | `number` | — | Views count. Shown whenever defined, including 0. |
| `likes` | `number` | — | Likes count. Shown only when greater than 0. |
| `comments` | `number` | — | Comments count. Shown only when greater than 0 and `showComments` is `true`. |
| `showComments` | `boolean` | `true` | Show the comments count. |
| `isOverDue` | `boolean` | `false` | Shows the views icon and count in the warning colour. |
| `iconSize` | `number` | `20` | Font size in pixels of the views icon. The comments and share icons are slightly smaller. |
| `heartSize` | `number` | `16` | Width and height in pixels of the heart image. |
| `paddingTop` | `string` | — | Top padding of the row (CSS length). |
| `showShare` | `boolean` | `false` | Show a share button. |
| `onShare` | `() => void` | — | Called when the share button is clicked. |
