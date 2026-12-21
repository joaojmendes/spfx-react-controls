# CallToActionGroup

An ordered, serializable group of call-to-action **buttons and links** composed
from Fluent UI React v9 primitives (`Button`, `Link`). Designed as a single
stable contract that hosts (SPFx web parts, SPAs, and consumer widgets such as
Image Canvas) can render, edit, and persist without embedding HTML, scripts, or
callbacks in serialized data.

## Presentation vs. action behavior (A1.1)

Visual presentation (`type`, `size`, `appearance`, `icon`, `label`) is separate
from what an item **does**:

- **Navigation (`url`)** — buttons *and* links can carry a destination URL.
  Items with a `url` always render a **semantic anchor** — even when presented
  with the Fluent button look — support same-window and new-window
  navigation (`openInNewWindow` forces `rel="noopener noreferrer"`), and
  **never dispatch `onAction`**.
- **Host action (`actionId`)** — buttons without a URL dispatch their
  **host-owned** `actionId` exactly once per activation. The control never
  derives an `actionId` from the item id or the URL; authorization stays with
  the host.
- **Edit mode (`editable`)** — section layout: one header row with the
  localized group title ("Call actions") on the start edge and the labeled
  primary **Add action** button on the end edge, with the reorder/remove/
  duplicate item list below. The view button row is not rendered in edit
  mode, so nothing navigates or fires while editing. When the editor form
  opens inside a scrollable host (`.fui-PanelContent`), it is scrolled into
  view automatically.
- **Suppressed interaction (`interactionDisabled`)** — view presentation is
  kept but navigation and host action execution are blocked, with no editing
  controls. Independent of `editable`; use for preview or locked contexts.

## Features

- **Button and link items** with Fluent `appearance` (`primary`, `secondary`,
  `outline`, `subtle`, `transparent`) and `size` (`small`, `medium`, `large`).
- **Theme-only colors** — styling comes from the Fluent UI v9 `tokens` object;
  custom colors are intentionally not part of the contract.
- **Icons via IconPicker vocabulary** — both buttons and links store an icon
  name (e.g. `fluent:home-20-regular`) resolved by the control through Iconify.
- **Safe URLs** — URLs (both types) are validated against a single protocol
  allowlist (`http:`, `https:`, `mailto:`, `tel:`) shared by the item editor
  and runtime sanitization; `javascript:`, `data:`, and unknown schemes are
  rejected, and oversized URLs are **rejected instead of truncated**. An
  explicitly supplied invalid or malformed `url` rejects the whole item —
  even when a valid `actionId` exists — so navigation is never silently
  converted into a host action; only an absent `url` falls back to the host
  action.
- **Required destinations** — items without a safe `url` (any type) or a
  host `actionId` (buttons) are dropped by sanitization and blocked by the
  editor before saving.
- **Container-aware layout** — measured with a `ResizeObserver` on the
  rendered element (never the viewport). Below `narrowThreshold` (default
  480px) with `fullWidthWhenNarrow`, items stack and stretch to full width.
  No horizontal overflow. Long button labels wrap and the buttons **grow
  vertically** instead of clipping at narrow widths.
- **Controlled edit mode** — `editable` exposes accessible add/edit/remove
  chrome (the **Add action** control is a primary, medium Fluent button with
  a visible, localized label) plus **reorder** (drag handle with pointer and
  keyboard support via
  the repository's dnd-kit pattern) and **duplicate** (a copy with a fresh
  stable id inserted right after the original; capped at the collection
  limit). None of this chrome exists in view-only mode. The editor form
  (label, type, size, appearance, destination URL,
  new-window, icon via `IconPicker`) commits sanitized items through
  `onChange`, preserves stable ids and the host `actionId`, clears
  button-only presentation when the type switches to link, and never fires
  host actions. Malformed persisted JSON is tolerated: items are dropped, not
  thrown on.

## Import

```tsx
// Explicit focused entrypoint (recommended for consumers):
import { CallToActionGroup } from '@spteck/spfx-react-controls/call-to-action-group';
// or the root barrel:
import { CallToActionGroup } from '@spteck/spfx-react-controls';
```

## Usage

```tsx
const [items, setItems] = React.useState<ICallToActionItem[]>([
  // Host-owned action button: dispatches 'save-record' on activation.
  { id: 'save', type: 'button', label: 'Save', actionId: 'save-record' },
  // Navigation button: semantic anchor styled as a Fluent primary button.
  {
    id: 'guide',
    type: 'button',
    label: 'Guide',
    url: 'https://example.com/guide',
    appearance: 'primary',
  },
  // Navigation link.
  {
    id: 'docs',
    type: 'link',
    label: 'Docs',
    url: 'https://example.com',
    openInNewWindow: true,
  },
]);

<CallToActionGroup
  items={items}
  onChange={setItems}
  editable
  onAction={(actionId) => dispatch(actionId)}
/>;
```

## Props (`ICallToActionGroupProps`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `ICallToActionItem[]` | — | Ordered items. Sanitized on entry (limits, protocols, defaults, destination required, duplicate ids dropped, malformed entries tolerated). Max `CALL_TO_ACTION_GROUP_MAX_ITEMS` (12) kept. |
| `onChange` | `(items: ICallToActionItem[]) => void` | — | Edit mode only. Fires after add/edit/remove/reorder/duplicate with the new array; the consumer owns persistence. Never fires in view mode. |
| `editable` | `boolean` | `false` | Shows add/edit/remove chrome; items render inert so nothing navigates or executes while editing. |
| `interactionDisabled` | `boolean` | `false` | Suppressed interaction, independent of `editable`: keeps the view presentation but blocks navigation and host action execution; no editing controls are shown. Root renders `data-call-to-action-group="disabled"`. |
| `alignment` | `'start' \| 'center' \| 'end'` | `'start'` | Justification of the group. |
| `fullWidthWhenNarrow` | `boolean` | `true` | Stack and stretch items when the container is narrower than `narrowThreshold`. |
| `narrowThreshold` | `number` | `480` | Container width (px) below which items go full width. |
| `onAction` | `(actionId: string, item: ICallToActionItem) => void \| Promise<void>` | — | Host action resolver. Dispatched only for host-owned action buttons (`actionId`, no `url`); never for navigation. |
| `className` / `style` | — | — | Root element hooks. |

## Item contract (`ICallToActionItem`)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` | Stable id; required, trimmed, max 128 characters; preserved across edits. |
| `type` | `'button' \| 'link'` | Visual presentation: Fluent `Button` look or a plain semantic `Link`. |
| `label` | `string` | Required, trimmed, max 80 characters. |
| `icon` | `string` | Optional IconPicker icon name; both types. |
| `size` | `'small' \| 'medium' \| 'large'` | Buttons only; default `medium`. Cleared on links. |
| `appearance` | Fluent appearances | Buttons only; default `primary`; theme colors only. Cleared on links. |
| `url` | `string` | Both types. Protocol allowlist (`http(s)`, `mailto`, `tel`), max 2048 — an explicitly supplied invalid or invalid-protocol/oversized/malformed URL rejects the item (never truncated, never converted into a host action); an absent `url` falls back to the button's `actionId`. |
| `openInNewWindow` | `boolean` | Items with `url`; forces `rel="noopener noreferrer"`. |
| `actionId` | `string` | Buttons only; opaque host-owned id, max 128 characters. Required when the button has no `url`. Never inferred from id/URL; never dispatched for navigation. |

## Behavior rules enforced on every item

1. `url` present → semantic anchor navigation; `onAction` never dispatched.
2. No `url` + `actionId` (button) → Fluent `Button`; `onAction(actionId, item)` dispatched exactly once per activation.
3. No destination → item is dropped by sanitization (and the editor blocks the save).
4. Edit mode → inert rendering; no navigation, no dispatch.
5. Malformed persisted values (nulls, wrong types, missing fields) → dropped, never thrown.
6. `interactionDisabled` → view presentation kept; no navigation, no dispatch, no editing controls.

Serialization helpers: `sanitizeCallToActionItems`, `sanitizeCallToActionItem`,
`isSafeCallToActionUrl`, `createCallToActionItemId`, and the limit constants are
exported from both the focused entrypoint and the root barrel for hosts that
persist items.
