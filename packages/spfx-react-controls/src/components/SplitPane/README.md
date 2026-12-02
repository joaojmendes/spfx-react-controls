# SplitPane

Renders two panes side by side (or stacked) with a draggable handle between them. Use it for
master–detail views, such as a document list next to a preview.

## Features

- Horizontal (left | right) or vertical (top | bottom) split.
- Initial size in px or as a percentage of the container.
- Minimum and maximum size for the first pane and a minimum size for the second pane.
- Resize with the mouse, touch, or the keyboard.
- The handle is a focusable `role="separator"` with `aria-valuenow`, `aria-valuemin`,
  `aria-valuemax` and a localized `aria-label` ("Resize pane").
- Can be rendered without a handle (`resizable={false}`).

## Usage

```tsx
import { SplitPane } from '@spteck/spfx-react-controls';

<div style={{ height: 480 }}>
  <SplitPane
    direction="horizontal"
    defaultSize="35%"
    minSize={200}
    minSecondarySize={320}
    primaryContent={
      <ul>
        <li>Q3 Sales Report.xlsx</li>
        <li>Contoso Brand Guidelines.pdf</li>
        <li>Project Phoenix Kickoff.pptx</li>
      </ul>
    }
    secondaryContent={<p>Select a document to see its preview.</p>}
  />
</div>
```

Also available from the focused entry point `@spteck/spfx-react-controls/split-pane`.

The root fills its parent (`width: 100%`, `height: 100%`), so give the parent a height. Each pane
scrolls its own content.

### Vertical split with size callbacks

```tsx
<div style={{ height: 600 }}>
  <SplitPane
    direction="vertical"
    defaultSize={360}
    minSize={150}
    maxSize={480}
    minSecondarySize={120}
    resizerSize={8}
    onResizeEnd={(size) => localStorage.setItem('contoso-editor-height', String(size))}
    primaryContent={<div>Editor</div>}
    secondaryContent={<div>Output</div>}
  />
</div>
```

### Keyboard

Focus the handle and use the arrow keys (`ArrowLeft` / `ArrowRight` for a horizontal split,
`ArrowUp` / `ArrowDown` for a vertical split) to move it by 10 px, or by 50 px while holding
`Shift`. Each key press calls both `onResize` and `onResizeEnd`.

## Props

### `SplitPane`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `primaryContent` | `React.ReactNode` | — | **Required.** Content of the first pane (left or top). |
| `secondaryContent` | `React.ReactNode` | — | **Required.** Content of the second pane. It fills the remaining space. |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | `'horizontal'` places the panes left and right; `'vertical'` places them top and bottom. |
| `defaultSize` | `string \| number` | `'50%'` | Initial size of the first pane: a number in px or a percentage string such as `'40%'`. Any other string uses half of the container. Read once on mount. |
| `minSize` | `number` | `100` | Minimum size of the first pane in px. |
| `maxSize` | `number` | `Infinity` | Maximum size of the first pane in px. |
| `minSecondarySize` | `number` | `100` | Minimum size of the second pane in px, enforced while resizing. |
| `resizerSize` | `number` | `6` | Thickness of the handle in px. |
| `resizable` | `boolean` | `true` | Shows the handle and allows resizing. |
| `onResize` | `(size: number) => void` | — | Called while resizing with the first pane size in px. |
| `onResizeEnd` | `(size: number) => void` | — | Called when resizing ends with the first pane size in px. |
| `className` | `string` | — | Additional CSS class for the root element. |
| `styles` | `React.CSSProperties` | — | Inline styles merged into the root element. |

`ISplitPaneProps` extends `IBaseProps`, but only `className` and `styles` are applied. The other
inherited spacing and sizing props have no effect.
