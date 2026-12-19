# ImageTextOverlay

Rich text content composed over a background image. It combines
[BackgroundImage](../BackgroundImage/README.md) with the
[TextControl](../TextControl/README.md) toolbar, content surface, and contextual
table toolbar, driven by **one shared TipTap editor instance**. Use it for
hero-style web parts where authors edit text that lives on top of an image.

## Composition

- `BackgroundImage` renders the image layer with full `src`/`srcSet`/`sizes`/
  `opacity` forwarding.
- `TextControlToolbar` renders **above the image frame in normal flow** — never
  absolutely positioned or floating.
- `TextControlContent` renders the editing surface with the additive
  `appearance="overlay"` option: transparent surface, white default text, and
  a visible focus indicator.
- `TextControlTableToolbar` opens portaled above the selected table, exactly as
  in TextControl.
- The existing [TextControl](../TextControl/README.md) is unchanged; this
  control reuses its value contract and types.

## API

Follows the TextControl `value` / `defaultValue` / `onChange` contract and
reuses its `TextControlChange`, `TextControlToolbarOptions`, and font types:

```tsx
import { ImageTextOverlay } from '@spteck/spfx-react-controls';
// or the focused entrypoint:
import { ImageTextOverlay } from '@spteck/spfx-react-controls/image-text-overlay';

<ImageTextOverlay
  src="https://contoso.sharepoint.com/sites/it/photo.jpg"
  alt="Office lobby"
  imageOpacity={0.85}
  scrimColor="#000000"
  scrimOpacity={0.35}
  contentPosition="bottom-left"
  defaultValue="<h2>Welcome</h2><p>Edit text directly on the image.</p>"
  onChange={({ html }) => save(html)}
/>
```

### Key properties

| Prop | Type | Description |
| --- | --- | --- |
| `src`, `srcSet`, `sizes`, `alt` | strings | Forwarded to `BackgroundImage`. |
| `imageOpacity` | `number` | Image opacity `0–1`. Independent of the scrim. Default `1`. |
| `scrimColor` | `string` | Scrim CSS color — any valid CSS color (named, hex, RGB, RGBA, HSL, CSS variables). Default `#000000`. |
| `scrimOpacity` | `number` | Scrim layer opacity `0–1`, clamped. Rendered on a dedicated layer so alpha colors combine naturally with the layer opacity. Default `0`. |
| `value` / `defaultValue` / `onChange` | TextControl contract | Controlled or uncontrolled HTML with `TextControlChange` payload. |
| `editable` | `boolean` | Read-only mode hides the toolbar. Default `true`. |
| `contentBackground` | `string` | Content surface CSS color — transparent, solid, or alpha. Painted exactly once. Default `transparent`. |
| `contentColor` | `string` | Default overlay text color; authored inline colors win. Default `#ffffff`. |
| `contentPosition` | `ImageTextOverlayContentPosition` | One of nine positions: `top-left`, `top-center`, `top-right`, `center-left`, `center`, `center-right`, `bottom-left`, `bottom-center`, `bottom-right`. Default `bottom-left`. |
| `contentWidth` | `string \| number` | Preferred width. Default: `65%` on frames ≥ 480px, `100%` on narrow frames, always clamped with `max-width: 100%`. |
| `contentPadding` | `string \| number` | Inner padding of the content surface. Default `1.5rem`. |
| `minHeight` | `string \| number` | Minimum frame height (image geometry). Default `16rem`. The frame grows with its content. |
| `toolbar` / `fontFamilies` / `fontFamily` | TextControl types | Toolbar groups and font picker configuration, same as TextControl. |
| `onFocus` / `onBlur` / `className` / `style` | — | Same semantics as TextControl. |

## Responsive layout

- The **frame grows with its content**; `minHeight` only guarantees the image
  geometry.
- Paragraph alignment belongs to the rich text editor's alignment toolbar — the
  content position never sets text alignment.
- Content width defaults to `65%` on wide containers and `100%` on narrow ones
  (480px threshold, measured with a `ResizeObserver`), always clamped to the
  available width so text never clips or overflows horizontally.
- Because the main toolbar sits in normal flow above the image frame, showing
  or hiding it never changes image geometry or content placement inside the
  frame. The TipTap editor instance survives resizes, toolbar visibility
  changes, and mode changes.

## Not included yet

Drag/resize of the overlay content and CTA (call-to-action) support are planned
for later phases and are intentionally not part of this MVP.