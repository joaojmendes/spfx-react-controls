# BackgroundImage

Renders an image that covers its container, with optional content layered on top. Use it for banners, image cards, and section backgrounds.

## Features

- Uses a real `<img>` element, so `srcSet`, `sizes`, lazy loading, and fetch priority work as usual.
- `object-fit`, `object-position`, and opacity control.
- Border radius from Fluent UI tokens or any CSS value.
- Children are layered over the full image area.

## Usage

```tsx
import { BackgroundImage, Stack } from '@spteck/spfx-react-controls';
import { Title1, Body1 } from '@fluentui/react-components';

<BackgroundImage
  src="https://contoso.sharepoint.com/sites/intranet/SiteAssets/banners/lisbon-office.jpg"
  alt="Contoso Lisbon office"
  radius="large"
  loading="eager"
  fetchPriority="high"
  style={{ height: 320 }}
>
  <Stack direction="vertical" gap="s" style={{ padding: 40, background: 'rgba(0, 0, 0, 0.45)', height: '100%' }}>
    <Title1 style={{ color: '#fff' }}>Welcome to Contoso</Title1>
    <Body1 style={{ color: '#fff' }}>News, tools, and resources for every employee.</Body1>
  </Stack>
</BackgroundImage>
```

Also available from the focused entry point `@spteck/spfx-react-controls/background-image`.

The root fills its parent (`width` and `height` are `100%`) and children are positioned over the image, so give the component or its parent an explicit height.

## Props

### `BackgroundImage`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | — | **Required.** Image URL. |
| `srcSet` | `string` | — | Responsive image candidates for different screen densities or widths. |
| `sizes` | `string` | — | Sizes hint used with `srcSet` (for example `"(max-width: 600px) 100vw, 50vw"`). |
| `alt` | `string` | `''` | Image alternative text. Leave empty for decorative images. |
| `opacity` | `number` | `1` | Image opacity from 0 to 1 (values outside the range are clamped). |
| `objectFit` | `React.CSSProperties['objectFit']` | `'cover'` | CSS `object-fit` of the image. |
| `objectPosition` | `React.CSSProperties['objectPosition']` | `'center'` | CSS `object-position` of the image. |
| `radius` | `'none' \| 'small' \| 'medium' \| 'large' \| 'xLarge' \| 'circular' \| string` | `'none'` | Border radius. Named values map to Fluent UI `borderRadius` tokens; any other string is used as a CSS value. |
| `loading` | `'lazy' \| 'eager'` | `'lazy'` | Image loading strategy. Use `eager` for images visible on page load. |
| `fetchPriority` | `'high' \| 'low' \| 'auto'` | `'auto'` | Fetch priority hint for the image. |
| `children` | `React.ReactNode` | — | Content rendered on top of the image. |
| `className` | `string` | — | Additional CSS class for the root. |
| `style` | `React.CSSProperties` | — | Style overrides for the root, applied as a generated CSS class. |
