# MermaidDiagram

Renders a [Mermaid](https://mermaid.js.org/) diagram (flowchart, sequence, Gantt, class, state, and
other Mermaid types) as inline SVG, from a definition string or from a text file URL. Use it to show
process flows, architecture, or timelines in SharePoint pages.

## Features

- Renders from an inline `source` string or fetches the definition from `url`.
- Picks the Mermaid `dark` or `default` theme from the SharePoint theme when `theme` is not set.
- Uses the Fluent UI base font family.
- Optional mouse-wheel zoom (25%–400%) and drag to pan.
- Loading, error, and empty states, with custom loading and error content.
- `onRendered` returns the generated SVG markup; `onError` reports fetch and syntax errors.

## Usage

```tsx
import * as React from 'react';
import { MermaidDiagram } from '@spteck/spfx-react-controls';

const approvalFlow = `flowchart LR
  A[Request submitted] --> B{Manager approval}
  B -- Approved --> C[HR review]
  B -- Rejected --> D[Notify requester]
  C --> E[Account provisioned]`;

export const ApprovalFlow: React.FC = () => <MermaidDiagram source={approvalFlow} />;
```

Also available from the focused entry point `@spteck/spfx-react-controls/mermaid-diagram`.

### Load from a file

```tsx
<MermaidDiagram
  url="https://contoso.sharepoint.com/sites/it/SiteAssets/diagrams/network.mmd"
  height={480}
  zoomable
  errorContent={(error) => <span>Diagram unavailable: {error.message}</span>}
/>
```

`source` takes precedence over `url`. The file is requested with `fetch(url)` and the response body is
used as the definition.

Pass stable (memoized) `onRendered` and `onError` callbacks. A new function identity renders the
diagram again and, with `url`, fetches the file again.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)) to pick the
  diagram theme from the SharePoint theme. Without it, and without `theme`, the `default` Mermaid theme
  is used.
- The Mermaid library is bundled with this package (`mermaid` dependency); nothing is loaded from a CDN.
- When `url` is set, the browser requests that URL at runtime. Cross-origin URLs must allow CORS.
- Mermaid is initialized with `securityLevel: 'loose'`, which allows HTML labels and click
  interactions in the definition. Render only trusted definitions.

## Props

### `MermaidDiagram`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `source` | `string` | — | Mermaid definition. Takes precedence over `url`. |
| `url` | `string` | — | URL of a `.mmd` or plain-text file with the definition. |
| `theme` | `MermaidTheme` | `'dark'` or `'default'` | Mermaid theme: `'default'`, `'neutral'`, `'dark'`, `'forest'`, or `'base'`. When omitted, `'dark'` is used for a dark SharePoint theme and `'default'` otherwise. |
| `backgroundColor` | `string` | — | Background color of the diagram container. |
| `className` | `string` | — | Class name on the root element. |
| `styles` | `React.CSSProperties` | — | Inline style on the root element. |
| `width` | `string \| number` | `'100%'` | Width of the container. |
| `height` | `string \| number` | `'auto'` | Height of the container. |
| `zoomable` | `boolean` | `false` | Enables mouse-wheel zoom and drag to pan. The zoom resets when the definition changes. |
| `onRendered` | `(svg: string) => void` | — | Called with the SVG markup after a successful render. |
| `onError` | `(error: Error) => void` | — | Called when the file cannot be fetched or the definition cannot be rendered. |
| `loadingContent` | `React.ReactNode` | spinner | Shown while the definition is fetched from `url`. |
| `errorContent` | `(error: Error) => React.ReactNode` | error message | Renders the error state. |

When neither `source` nor `url` is set, the control shows a localized "no source" message.
