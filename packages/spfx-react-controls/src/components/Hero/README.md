# Hero

A hero banner that renders images and videos with optional overlay text and a call-to-action button, in one of seven layouts. Use it at the top of intranet home pages, landing pages, and campaign sites.

## Features

- Seven layouts: `fullscreen`, `split`, `featured`, `mosaic`, `grid`, `filmstrip`, and `carousel`.
- Image and video items. YouTube, Vimeo, Dailymotion, Twitch, SoundCloud, Facebook, Streamable, Wistia, and Mixcloud URLs play through [`VideoPlayer`](../videoPlayer/README.md); all other video URLs (for example `.mp4` files) play in a native `<video>` element.
- Overlay with title, description, call-to-action button, nine text positions, and an adjustable gradient scrim.
- Automatic or per-mount rotation of items in the `fullscreen`, `split`, and `featured` layouts.
- Responsive: `split`, `featured`, and `mosaic` stack vertically on containers narrower than 576px.

## Usage

```tsx
import { Hero } from '@spteck/spfx-react-controls';

<Hero
  layout="fullscreen"
  height="560px"
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://contoso.sharepoint.com/sites/intranet/SiteAssets/hero/lisbon-office.jpg',
      alt: 'Contoso Lisbon office',
      title: 'Welcome to the new Lisbon office',
      description: 'Find your way around, book a desk, and meet the local team.',
      callToActionLabel: 'Explore the office',
      callToActionUrl: 'https://contoso.sharepoint.com/sites/lisbon',
      textPosition: 'center',
      overlayOpacity: 0.55,
    },
  ]}
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/hero`.

### Rotating items

```tsx
<Hero
  layout="split"
  height={420}
  rotation={{ mode: 'interval', intervalMs: 8000 }}
  items={[
    {
      id: '1',
      mediaType: 'image',
      src: 'https://contoso.sharepoint.com/sites/news/SiteAssets/hero/town-hall.jpg',
      title: 'Q3 town hall',
      callToActionLabel: 'Watch the recording',
      callToActionUrl: 'https://contoso.sharepoint.com/sites/news/SitePages/Town-hall.aspx',
    },
    {
      id: '2',
      mediaType: 'image',
      src: 'https://contoso.sharepoint.com/sites/news/SiteAssets/hero/benefits.jpg',
      title: 'Open enrolment starts Monday',
    },
    {
      id: '3',
      mediaType: 'image',
      src: 'https://contoso.sharepoint.com/sites/news/SiteAssets/hero/hackathon.jpg',
      title: 'Join the Contoso hackathon',
    },
  ]}
/>
```

### Background video

```tsx
<Hero
  layout="fullscreen"
  height="480px"
  items={[
    {
      id: 'video-1',
      mediaType: 'video',
      src: 'https://contoso.sharepoint.com/sites/marketing/SiteAssets/videos/brand.mp4',
      alt: 'Contoso brand video',
      title: 'Built for what is next',
      videoControls: false,
      loop: true,
    },
  ]}
/>
```

## Layouts

| Layout | Description |
| --- | --- |
| `fullscreen` | One item filling the container. Supports `rotation`. |
| `split` | Two items in equal columns. Supports `rotation`. |
| `featured` | Two items in a 2:1 column ratio. Supports `rotation`. |
| `mosaic` | One large item with up to four items beside it. With more than five items, the remaining items show in a vertical lane controlled by `mosaicOverflowMode`. |
| `grid` | All items in a grid; `height` sets the height of each cell and the container grows to fit. |
| `filmstrip` | All items in a horizontal strip; `height` sets the strip height. |
| `carousel` | All items in a [`Carousel`](../Carousel/README.md) with previous/next buttons. |

## Requirements

- Provider videos (YouTube, Vimeo, and others) load the provider's player SDK at runtime. See [`VideoPlayer`](../videoPlayer/README.md#requirements).

## Props

### `Hero`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IHeroItem[]` | — | **Required.** Items to display. |
| `layout` | `HeroLayout` | `'fullscreen'` | Layout variant. See [Layouts](#layouts). |
| `height` | `string \| number` | `'480px'` | Total container height, or the per-item height for `grid` and `filmstrip`. Numbers are pixels. |
| `borderRadius` | `string` | `tokens.borderRadiusMedium` | Border radius of each item cell. |
| `rotation` | `IHeroRotation` | — | Rotates through the items when there are more than the layout shows at once (one for `fullscreen`, two for `split` and `featured`). Ignored by other layouts. |
| `mosaicOverflowMode` | `'marquee' \| 'scroll'` | `'marquee'` | `mosaic` only, with more than five items: `marquee` auto-scrolls the extra items vertically and pauses on hover; `scroll` shows them in a manually scrolled list. |
| `className` | `string` | — | Additional CSS class for the root. |

`IHeroProps` extends [`IBaseProps`](../baseComponentProps/README.md); its spacing, sizing, `background`, and `styles` props are applied to the root container.

## Types

### `IHeroItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Unique identifier. |
| `mediaType` | `'image' \| 'video'` | — | **Required.** Media type. |
| `src` | `string` | — | **Required.** Image or video URL. |
| `alt` | `string` | — | Accessible label for the item. |
| `title` | `string` | — | Overlay title (up to two lines). |
| `description` | `string` | — | Overlay description (up to two lines). |
| `callToActionLabel` | `string` | — | Call-to-action button label. The button is shown only when `callToActionUrl` is also set. |
| `callToActionUrl` | `string` | — | URL opened in a new tab by the call-to-action button. |
| `textPosition` | `HeroTextPosition` | `'bottom-left'` | Overlay text position: `'top-left'`, `'top-center'`, `'top-right'`, `'center-left'`, `'center'`, `'center-right'`, `'bottom-left'`, `'bottom-center'`, or `'bottom-right'`. |
| `overlayOpacity` | `number` | `0.45` | Gradient scrim opacity from 0 to 1. |
| `autoPlay` | `boolean` | — | Video only. Native videos auto-play muted unless this is `false`. Provider videos auto-play muted only when this is `true` and `videoControls` is `false`. |
| `loop` | `boolean` | — | Video only. Loop playback. Native videos loop unless this is `false`. |
| `videoControls` | `boolean` | `true` | Video only. Show the player controls. Set to `false` for a silent background video. |

### `IHeroRotation`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `mode` | `'interval' \| 'refresh'` | — | **Required.** `interval` advances the visible items by one every `intervalMs`; `refresh` picks a random starting item on each mount. |
| `intervalMs` | `number` | `5000` | Milliseconds between rotations in `interval` mode. |
