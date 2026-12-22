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
| `footer` | `React.ReactNode` | Optional content rendered inside the integrated content surface (IC6), directly below the rich text surface (e.g. a call-to-action button group). When present, `contentBackground` and `contentPadding` are applied to a shared wrapper that contains both the text surface and the footer, so they paint as one block and move, resize and adapt to the block width together. Follows the content position and the free-layout block, is never part of the serialized document, and stays out of the editing surface. Without a footer the surface renders `contentBackground`/`contentPadding` directly, unchanged. |
| `minHeight` | `string \| number` | Minimum frame height (image geometry). Default `16rem`. The frame grows with its content. |
| `freeLayout` | `IImageTextOverlayFreeLayout` | Controlled free-layout config — enables drag/resize positioning and replaces the nine presets. See [Free positioning](#free-positioning). |
| `defaultFreeLayout` | `IImageTextOverlayFreeLayout` | Initial free layout for uncontrolled usage. Default `{ x: 0, y: 0, width: 1 }`. |
| `onFreeLayoutChange` | `(layout) => void` | Called exactly once when a drag/resize interaction completes with a changed layout. |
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

## Free positioning

Supply `freeLayout` (controlled) or `defaultFreeLayout` (uncontrolled) to move
beyond the nine presets: in editable mode the content block gets a dedicated
**drag handle** and two **resize handles** (left/right edges).

### Coordinate system

`IImageTextOverlayFreeLayout` uses **normalized values relative to the image
frame — never the browser viewport**:

| Field | Meaning |
| --- | --- |
| `x` | proportion of the **available horizontal travel** (`frame width − content width`). `0` pins the block to the left edge, `1` to the right edge. |
| `y` | proportion of the **available vertical travel** (`frame height − content height`). `0` is the top edge; it has no visible effect while the frame hugs the content. |
| `width` | proportion of the **available frame width**. `1` spans the full frame. |

All axes are clamped to `[0, 1]` (out-of-range or non-finite values are
normalized), and the frame's boundary constraints make overflow impossible:
positions and sizes can never push the block outside the frame, and text
never clips or scrolls horizontally.

### Controlled configuration and persistence

The **consumer owns the configuration**. With `freeLayout` +
`onFreeLayoutChange`, the control reports each **committed** layout:

- once per completed drag/resize interaction — never during intermediate
  pointer moves;
- never when the interaction is canceled (`Escape` or pointer cancellation
  restore the previous layout);
- never for rich-text edits — layout changes do **not** trigger the
  rich-text `onChange` callback and never remount the TipTap editor.

Persist the value wherever your scenario stores web part properties. In
read-only mode (`editable={false}`) the configured layout is reproduced
exactly, without any editing handles.

### Interaction

- **Mouse / touch / pen** — drag the dotted pill or an edge pill; everything
  runs on Pointer Events with `touch-action: none` and explicit pointer
  capture, so the gesture survives the pointer leaving the handle or the
  window. The grabbed edge follows the pointer and the opposite edge stays
  anchored: dragging the **left** handle *left* grows the width, the
  **right** handle *right*.
- **Keyboard** — each handle is focusable: arrow keys nudge (0.5% of the
  travel per press, exact in normalized units for both dragging and
  resizing), Page keys step 5%, `Enter` starts/commits a keyboard
  interaction, `Escape` reverts, and leaving a handle's focus commits like a
  natural confirmation.
- **Resizing is edge-based.** With `L = x · (1 − width)` and `R = L +
  width`, the right handle preserves `L` (max width `1 − L`) and the left
  handle preserves `R` (max width `R`), for pointer and keyboard alike.
  Reaching a frame boundary therefore yields the largest in-frame width —
  for example, a 400px block at 200px left in an 800px frame grows to
  **600px, never 800px**. Shrinking floors at 10% of the frame (24px
  pointer minimum).
- During an interaction a transient layout is applied to the DOM only; it is
  committed when the interaction completes. A completed interaction with no
  net movement (e.g. a plain click) never fires `onFreeLayoutChange`;
  canceled interactions (`Escape`, `pointercancel`, lost pointer capture, or
  editing being disabled mid-gesture) restore the previous layout without
  any callback.
- **Discoverability** — handles are fully visible on coarse-pointer (touch)
  devices, where hover does not exist, and fade in on hover/focus for fine
  pointers. They are small edge targets and never intercept clicks meant for
  the rich-text editor, including at narrow widths.

### Responsive behavior

Positions stay **relative to the frame**: when the container is resized the
normalized layout still maps onto the new geometry, so the relative
positioning is preserved. Content height stays natural, the frame grows when
needed, and resizing the container never mutates the persisted (normalized)
layout values. The content block is measured with a `ResizeObserver` that
re-attaches whenever the control enters or leaves free mode, so switching
from a preset to free positioning after mount (and back) reproduces the
configured layout correctly — without remounting the TipTap editor.

### Content positioning vs rich-text alignment

`contentPosition` / free layout **move the content block inside the frame**.
Paragraph alignment *inside* the block always belongs to the rich-text
editor's alignment toolbar — the overlay never derives or overrides
`text-align` from the layout configuration.

## Not included yet

CTA (call-to-action) support is planned for a later phase and is
intentionally not part of this release.