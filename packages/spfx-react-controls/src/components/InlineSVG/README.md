# InlineSVG

Inlines an SVG into the DOM so it can be styled with CSS (for example `fill="currentColor"`). The
source can be a URL, a data URI, or a raw SVG string. Use it for icons, logos, and illustrations that
must follow the Fluent UI theme.

## Features

- Accepts a URL, a `data:image/svg+xml` URI (base64 or URL-encoded), or a raw `<svg>` string.
- Caches fetched SVGs in memory per URL; clear the cache with `clearInlineSVGCache()`.
- Removes `<script>` and `<foreignObject>` elements, `on*` event attributes, and `javascript:` URLs
  before rendering.
- Sets or replaces the `<title>` and `<desc>` for accessibility, and overrides `width` / `height`.
- Optional `preProcessor` to rewrite the SVG text, for example to replace fixed colors with `currentColor`.
- Optional unique IDs (`uniquifyIDs`) so gradients and masks do not collide when the same SVG is
  rendered more than once.
- Loading content (`loader`) and fallback content (`children`).

## Usage

```tsx
import * as React from 'react';
import { tokens } from '@fluentui/react-components';
import { InlineSVG } from '@spteck/spfx-react-controls';

export const BrandLogo: React.FC = () => (
  <InlineSVG
    src="https://contoso.sharepoint.com/sites/brand/SiteAssets/contoso-logo.svg"
    width={120}
    height={40}
    title="Contoso"
    preProcessor={(code) => code.replace(/fill="#[a-fA-F0-9]{6}"/g, 'fill="currentColor"')}
    style={{ color: tokens.colorBrandForeground1 }}
    loader={<span>Loading logo…</span>}
    onError={(error) => console.warn(error.message)}
  >
    <span>Contoso</span>
  </InlineSVG>
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/inline-svg`.

`children` are rendered instead of the SVG when the request fails, the content cannot be parsed as
SVG, or the code runs without a `window`.

### Raw SVG string

```tsx
const statusIcon = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="40" fill="currentColor" />
</svg>`;

<InlineSVG src={statusIcon} width={24} height={24} title="Online" />;
```

### Same SVG rendered several times

```tsx
const gradientBadgeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="badge"><stop offset="0%" stop-color="#0f6cbd" /><stop offset="100%" stop-color="#50e6ff" /></linearGradient>
  </defs>
  <circle cx="50" cy="50" r="40" fill="url(#badge)" />
</svg>`;

<InlineSVG src={gradientBadgeSvg} width={48} height={48} uniquifyIDs />
<InlineSVG src={gradientBadgeSvg} width={64} height={64} uniquifyIDs />
```

Each instance appends a random hash to every `id` and updates `url(#id)` and `href="#id"` references.

## Requirements

- URL sources are downloaded with `fetch` at runtime. Cross-origin URLs must allow CORS. The response
  content type must be `image/svg+xml`, `text/plain`, or `application/xml` (or be absent).
- The SVG is injected with `dangerouslySetInnerHTML` after the sanitizing step above. Prefer sources
  you trust.

## Props

### `InlineSVG`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | — | **Required.** URL, data URI, or raw SVG string. |
| `cacheRequests` | `boolean` | `true` | Caches fetched SVGs in memory, keyed by URL. |
| `title` | `string \| null` | — | Replaces the SVG `<title>`. `null` removes it. |
| `description` | `string` | — | Replaces the SVG `<desc>`. |
| `uniquifyIDs` | `boolean` | `false` | Makes IDs unique to avoid collisions between instances. |
| `uniqueHash` | `string` | random 8 characters | Suffix used by `uniquifyIDs`. |
| `baseURL` | `string` | `''` | Prefix added to rewritten `url(#id)` and `href` references when `uniquifyIDs` is set. |
| `preProcessor` | `(code: string) => string` | — | Transforms the SVG text before it is parsed. |
| `fetchOptions` | `RequestInit` | — | Options for the `fetch` request, for example headers or `credentials`. |
| `loader` | `React.ReactNode` | — | Shown while the SVG loads. |
| `children` | `React.ReactNode` | — | Fallback shown when the SVG cannot be loaded or parsed. |
| `innerRef` | `React.Ref<SVGSVGElement \| null>` | — | Receives the rendered `<svg>` element after it is inserted. |
| `onLoad` | `(src: string, isCached: boolean) => void` | — | Called after the SVG is rendered. `isCached` is `true` when it came from the cache. |
| `onError` | `(error: Error) => void` | — | Called when `src` is empty, the data URI is invalid, or the request fails. |
| `width` | `number \| string` | — | Sets the SVG `width` attribute. |
| `height` | `number \| string` | — | Sets the SVG `height` attribute. |
| `className` | `string` | — | Class name on the wrapper `<div>`. |
| `style` | `React.CSSProperties` | — | Inline style on the wrapper `<div>`. |

The request runs again when `src` or `cacheRequests` change; changing only `fetchOptions` does not
trigger a new request.

## Types

| Export | Description |
| --- | --- |
| `InlineSVGStatus` | `'idle' \| 'loading' \| 'loaded' \| 'failed' \| 'unsupported'`. |
| `clearInlineSVGCache()` | Clears the in-memory SVG cache shared by all instances. |
