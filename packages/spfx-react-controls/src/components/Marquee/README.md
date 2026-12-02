# Marquee

Continuously scrolls its children horizontally or vertically in a seamless loop. Use it for announcement tickers, logo strips, and auto-scrolling lists.

## Features

- Horizontal or vertical scrolling, forward or reversed.
- Seamless loop by repeating the children; repeated copies are hidden from assistive technologies.
- Optional pause on hover.
- Optional gradient fade on the edges.
- CSS animation only; no timers or measurements.

## Usage

```tsx
import { Marquee } from '@spteck/spfx-react-controls';

<Marquee pauseOnHover duration={60000}>
  <span>Q3 town hall on Thursday at 10:00</span>
  <span>·</span>
  <span>Open enrolment for benefits starts Monday</span>
  <span>·</span>
  <span>New Lisbon office opens in June</span>
</Marquee>
```

Also available from the focused entry point `@spteck/spfx-react-controls/marquee`.

### Vertical

Give the parent a fixed height so the content can scroll inside it.

```tsx
<div style={{ height: 160 }}>
  <Marquee orientation="vertical" duration={20000} gap="spacingHorizontalS">
    <div>IT: Windows updates scheduled for this weekend</div>
    <div>HR: Benefits enrolment closes on 30 May</div>
    <div>Facilities: Lisbon office car park closed on Friday</div>
  </Marquee>
</div>
```

### Logo strip

```tsx
<Marquee gap="spacingHorizontalXL" repeat={6} fadeEdgeSize="10%" reverse>
  <img src="https://contoso.sharepoint.com/sites/brand/SiteAssets/logos/fabrikam.png" alt="Fabrikam" height={40} />
  <img src="https://contoso.sharepoint.com/sites/brand/SiteAssets/logos/northwind.png" alt="Northwind Traders" height={40} />
  <img src="https://contoso.sharepoint.com/sites/brand/SiteAssets/logos/tailspin.png" alt="Tailspin Toys" height={40} />
</Marquee>
```

## Props

### `Marquee`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | **Required.** Content to scroll. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Scroll orientation. |
| `reverse` | `boolean` | `false` | Reverse the scroll direction. |
| `pauseOnHover` | `boolean` | `false` | Pause the animation while the pointer is over the marquee. |
| `repeat` | `number` | `4` | Number of times the children are repeated for a seamless loop. |
| `duration` | `number` | `100000` | Duration of one full animation cycle in milliseconds. Lower values scroll faster. |
| `gap` | `string` | `'spacingHorizontalM'` | Gap between items and repeated groups. Accepts `spacingHorizontalXS`, `spacingHorizontalS`, `spacingHorizontalM`, `spacingHorizontalL`, `spacingHorizontalXL`, `spacingHorizontalXXL`, or any CSS length. |
| `fadeEdges` | `boolean` | `true` | Show a gradient fade on both edges. |
| `fadeEdgeColor` | `string` | `tokens.colorNeutralBackground1` | Colour of the fade gradient. Match it to the background behind the marquee. |
| `fadeEdgeSize` | `string` | `'5%'` | Size of each fade gradient (CSS length). |
| `className` | `string` | — | Additional CSS class for the root. |
| `style` | `React.CSSProperties` | — | Inline styles for the root. |
