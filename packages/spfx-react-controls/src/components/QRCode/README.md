# QRCode

Generates a QR code as an SVG, with optional Fluent UI actions to copy the encoded value and download
the code as SVG, PNG, or JPEG. Use it to share page links, Teams meeting links, Wi-Fi details, or
contact cards from an SPFx web part.

## Features

- Encodes a string or an array of string segments; the smallest QR version that fits is chosen.
- Error correction levels `L`, `M`, `Q`, and `H`, with optional level boosting.
- Solid or gradient background and foreground.
- Styles for data modules (13 shapes) and for the outer and inner finder patterns.
- Embedded logo image, optionally clearing ("excavating") the modules behind it.
- Optional toolbar with **Copy** and a **Download** menu; add your own actions with `renderActions`.
- Responsive mode that shrinks the SVG with its container, up to `size`.
- Invalid or oversized values render an error message instead of throwing.
- The ref exposes the `<svg>` element and a `download()` method.

## Usage

```tsx
import * as React from 'react';
import { QRCode } from '@spteck/spfx-react-controls';

export const PageQRCode: React.FC = () => (
  <QRCode
    value="https://contoso.sharepoint.com/sites/marketing/SitePages/Launch.aspx"
    size={220}
    level="Q"
    ariaLabel="Open the product launch page"
    showActions
    downloadFileName="product-launch"
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/qr-code`.

### Styled code with a logo

```tsx
<QRCode
  value="https://contoso.sharepoint.com/sites/hr"
  size={260}
  level="H"
  gradient={{
    type: 'linear',
    rotation: 35,
    stops: [
      { offset: '0%', color: '#0f6cbd' },
      { offset: '100%', color: '#6b2fb8' },
    ],
  }}
  dataModulesSettings={{ style: 'rounded', lineWidth: 0.72 }}
  finderPatternOuterSettings={{ style: 'rounded-lg' }}
  finderPatternInnerSettings={{ style: 'circle' }}
  imageSettings={{
    src: 'https://contoso.sharepoint.com/sites/hr/SiteAssets/logo.png',
    width: 52,
    height: 52,
    excavate: true,
  }}
/>
```

Use level `H` when you embed a logo, so the code stays readable.

### Segments and custom actions

```tsx
import { Button } from '@fluentui/react-components';

<QRCode
  value={['WIFI:T:WPA;S:', 'Contoso Guest', ';P:', 'Fluent2026', ';;']}
  showActions
  downloadFormats={['png']}
  onCopy={(value) => console.log('Copied', value)}
  renderActions={({ download }) => (
    <Button size="small" appearance="subtle" onClick={() => download('svg')}>
      Save as SVG
    </Button>
  )}
/>;
```

### Download from code

```tsx
import type { QRCodeHandle } from '@spteck/spfx-react-controls';

const qrRef = React.useRef<QRCodeHandle>(null);

<QRCode ref={qrRef} value="https://contoso.sharepoint.com/sites/events" />;

qrRef.current?.download({ name: 'events', format: 'png', size: 1024 });
```

## Requirements

- An image in `imageSettings.src` is loaded from that URL. For PNG and JPEG downloads it is loaded
  again with `crossOrigin="anonymous"` and drawn on a canvas, so the host must send CORS headers
  (or use a data URI); otherwise the download does not start.
- The copy action uses `navigator.clipboard.writeText`, with a `document.execCommand('copy')` fallback.

## Props

### `QRCode`

`QRCode` forwards a `QRCodeHandle` ref.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| string[]` | — | **Required.** Value to encode. An array is encoded as separate segments, which can produce a smaller code. |
| `size` | `number` | `128` | Size of the SVG in pixels; the maximum width when `responsive` is set. |
| `level` | `QRCodeErrorCorrectionLevel` | `'M'` | Error correction level: `'L'`, `'M'`, `'Q'`, or `'H'`. |
| `marginSize` | `number` | `4` | Quiet zone around the code, in modules. Rounded down to an integer. |
| `minVersion` | `number` | `1` | Lowest QR version (1–40) to use. |
| `boostLevel` | `boolean` | `true` | Raises the error correction level when that does not increase the version. |
| `background` | `string \| QRCodeGradientSettings` | `'#FFFFFF'` | Background color or gradient. |
| `gradient` | `QRCodeGradientSettings` | — | Gradient applied to the data modules and finder patterns. |
| `dataModulesSettings` | `QRCodeDataModulesSettings` | — | Color and shape of the data modules. Color defaults to `#000000` and style to `'square'`. |
| `finderPatternOuterSettings` | `QRCodeFinderPatternOuterSettings` | — | Color and shape of the outer finder squares. Style defaults to `'square'`. |
| `finderPatternInnerSettings` | `QRCodeFinderPatternInnerSettings` | — | Color and shape of the inner finder squares. Style defaults to `'square'`. |
| `imageSettings` | `QRCodeImageSettings` | — | Image embedded in the code. |
| `svgProps` | `React.SVGProps<SVGSVGElement>` | — | Extra props for the `<svg>`. |
| `className` | `string` | — | Class name on the wrapper, not the SVG. |
| `style` | `React.CSSProperties` | — | Inline style on the wrapper, not the SVG. |
| `responsive` | `boolean` | `false` | Makes the SVG shrink with its container, keeping `size` as the maximum. |
| `ariaLabel` | `string` | localized "QR Code" | Accessible name of the SVG. Overrides `svgProps['aria-label']`. |
| `showActions` | `boolean` | `false` | Shows the toolbar with the copy and download actions. |
| `showCopyAction` | `boolean` | `true` | Shows **Copy** in the toolbar. |
| `downloadFormats` | `readonly QRCodeDownloadFormat[]` | `['svg', 'png', 'jpeg']` | Formats offered in the **Download** menu. An empty array hides the menu. |
| `downloadFileName` | `string` | `'qr-code'` | File name, without extension, used by the download action. |
| `downloadSize` | `number` | `500` | Width and height, in pixels, of files from the download action. |
| `onCopy` | `(value: string) => void` | — | Called after the value is copied. Array values are joined. |
| `onDownload` | `(format: QRCodeDownloadFormat) => void` | — | Called after a download is requested from the toolbar. |
| `renderActions` | `(context: QRCodeActionContext) => React.ReactNode` | — | Extra toolbar content, rendered after the default actions. |
| `errorContent` | `React.ReactNode \| ((error: Error) => React.ReactNode)` | — | Shown when the code cannot be generated. By default, an error message bar. |

### `QRCodeActions`

The toolbar used by `QRCode`, exported for custom layouts. Build its `context` with
`useQRCodeActions({ value, qrCodeRef, downloadFileName, downloadSize, onCopy, onDownload })`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `QRCodeActionContext` | — | **Required.** Value and `copy` / `download` functions. |
| `formats` | `readonly QRCodeDownloadFormat[]` | — | **Required.** Formats in the **Download** menu. |
| `showCopyAction` | `boolean` | — | **Required.** Shows **Copy**. |
| `renderActions` | `(context: QRCodeActionContext) => React.ReactNode` | — | Extra toolbar content. |

## Types

### `QRCodeHandle`

| Member | Type | Description |
| --- | --- | --- |
| `svg` | `SVGSVGElement \| null` | The rendered SVG element. |
| `download` | `(options: QRCodeDownloadOptions) => void` | Downloads the code. Options: `name` (default `'react-qr-code'`), `format` (`'svg'`, `'png'`, or `'jpeg'`; default `'svg'`), `size` in pixels (default `500`). |

### `QRCodeActionContext`

| Property | Type | Description |
| --- | --- | --- |
| `value` | `string` | Encoded text (array values joined). |
| `copy` | `() => Promise<void>` | Copies `value` to the clipboard and calls `onCopy`. |
| `download` | `(format: QRCodeDownloadFormat) => void` | Downloads with `downloadFileName` and `downloadSize`, then calls `onDownload`. |

### `QRCodeGradientSettings`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'linear' \| 'radial'` | — | **Required.** Gradient type. |
| `stops` | `{ offset: string; color: string }[]` | — | **Required.** Color stops, for example `{ offset: '50%', color: '#0f6cbd' }`. |
| `rotation` | `number` | — | Rotation in degrees. |

### `QRCodeDataModulesSettings`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string` | `'#000000'` | Module color. Ignored when `gradient` is set. |
| `style` | `QRCodeDataModulesStyle` | `'square'` | `'square'`, `'square-sm'`, `'pinched-square'`, `'rounded'`, `'leaf'`, `'vertical-line'`, `'horizontal-line'`, `'circuit-board'`, `'circle'`, `'diamond'`, `'star'`, `'heart'`, or `'hashtag'`. |
| `randomSize` | `boolean` | — | Gives modules random sizes. |
| `size` | `number` | `1` | Module size multiplier for fillable styles. Keep between 0.75 and 1 for reliable scanning. Ignored with `randomSize`. |
| `lineWidth` | `number` | `1` (`0.5` for `circuit-board`) | Stroke width for `vertical-line`, `horizontal-line`, `rounded`, and `circuit-board`. Keep between 0.25 and 1. |

### `QRCodeFinderPatternOuterSettings` and `QRCodeFinderPatternInnerSettings`

| Property | Type | Description |
| --- | --- | --- |
| `color` | `string` | Finder pattern color. Ignored when `gradient` is set. |
| `style` | `QRCodeFinderPatternOuterStyle` / `QRCodeFinderPatternInnerStyle` | Outer: `'square'`, `'pinched-square'`, `'rounded-sm'`, `'rounded'`, `'rounded-lg'`, `'circle'`, `'inpoint-sm'`, `'inpoint'`, `'inpoint-lg'`, `'outpoint-sm'`, `'outpoint'`, `'outpoint-lg'`, `'leaf-sm'`, `'leaf'`, `'leaf-lg'`. Inner: the same plus `'diamond'`, `'star'`, `'heart'`, `'hashtag'`, and `'microchip'`. |

### `QRCodeImageSettings`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | — | **Required.** Image URL or data URI. |
| `width` | `number` | — | **Required.** Image width in pixels. |
| `height` | `number` | — | **Required.** Image height in pixels. |
| `excavate` | `boolean` | — | Clears the modules behind the image. |
| `x` | `number` | centered | Horizontal offset from the top-left corner. |
| `y` | `number` | centered | Vertical offset from the top-left corner. |
| `opacity` | `number` | `1` | Image opacity, from 0 to 1. |
| `crossOrigin` | `'anonymous' \| 'use-credentials' \| '' \| undefined` | — | `crossorigin` attribute of the embedded image. |

### Helpers

| Export | Description |
| --- | --- |
| `DEFAULT_QR_CODE_DOWNLOAD_FORMATS` | `['svg', 'png', 'jpeg']`. |
| `getQRCodeTextValue(value)` | Returns the value as a single string (arrays joined). |
| `copyQRCodeValue(value)` | Copies text to the clipboard; rejects when copying is not possible. |
| `useQRCodeStyles()` | Returns the class names used by the control. |
