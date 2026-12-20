# CallToActionGroup

An ordered, serializable group of call-to-action **buttons and links** composed
from Fluent UI React v9 primitives (`Button`, `Link`). Designed as a single
stable contract that hosts (SPFx web parts, SPAs, and consumer widgets such as
Image Canvas) can render, edit, and persist without embedding HTML, scripts, or
callbacks in serialized data.

## Features

- **Button and link items** with Fluent `appearance` (`primary`, `secondary`,
  `outline`, `subtle`, `transparent`) and `size` (`small`, `medium`, `large`).
- **Theme-only colors** — styling comes from the Fluent UI v9 `tokens` object;
  custom colors are intentionally not part of the contract.
- **Icons via IconPicker vocabulary** — items store an icon name
  (e.g. `fluent:home-20-regular`) resolved by the control through Iconify.
- **Safe URLs** — link URLs are validated against an allowlist
  (`http:`, `https:`, `mailto:`, `tel:`); `javascript:`, `data:`, and unknown
  schemes are rejected at sanitize time. New-window links always force
  `rel="noopener noreferrer"`.
- **Container-aware layout** — measured with a `ResizeObserver` on the
  rendered element (never the viewport). Below `narrowThreshold` (default
  480px) with `fullWidthWhenNarrow`, items stack and stretch to full width.
  No horizontal overflow.
- **Controlled edit mode** — `editable` exposes accessible add/edit/remove
  chrome; the editor form (label, type, size, appearance, URL, new-window,
  icon via `IconPicker`) commits sanitized items through `onChange`, and item
  activation never fires host actions while editing.
- **Host-owned authorization** — buttons forward an opaque `actionId` to the
  host's `onAction` resolver; the control never executes serialized callbacks.

## Import

```tsx
import { CallToActionGroup } from '@spteck/spfx-react-controls';
// or the focused entrypoint:
import { CallToActionGroup } from '@spteck/spfx-react-controls/call-to-action-group';
```

## Usage

```tsx
const [items, setItems] = React.useState<ICallToActionItem[]>([
  { id: 'save', type: 'button', label: 'Save', actionId: 'save-record' },
  { id: 'docs', type: 'link', label: 'Docs', url: 'https://example.com', openInNewWindow: true },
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
| `items` | `ICallToActionItem[]` | — | Ordered items. Sanitized on entry (limits, protocols, defaults, duplicate ids dropped). Max `CALL_TO_ACTION_GROUP_MAX_ITEMS` (12) kept. |
| `onChange` | `(items: ICallToActionItem[]) => void` | — | Edit mode only. Fires after add/edit/remove with the new array; the consumer owns persistence. Never fires in view mode. |
| `editable` | `boolean` | `false` | Shows add/edit/remove chrome; item activation is disabled while editing. |
| `alignment` | `'start' \| 'center' \| 'end'` | `'start'` | Justification of the group. |
| `fullWidthWhenNarrow` | `boolean` | `true` | Stack and stretch items when the container is narrower than `narrowThreshold`. |
| `narrowThreshold` | `number` | `480` | Container width (px) below which items go full width. |
| `onAction` | `(actionId: string, item: ICallToActionItem) => void \| Promise<void>` | — | Host action resolver; authorization stays on the host. |
| `className` / `style` | — | — | Root element hooks. |

## Item contract (`ICallToActionItem`)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | `string` | Stable id; preserved across edits. |
| `type` | `'button' \| 'link'` | Fluent `Button` or semantic `Link`. |
| `label` | `string` | Required, trimmed, max 80 characters. |
| `icon` | `string` | Optional IconPicker icon name. |
| `size` | `'small' \| 'medium' \| 'large'` | Default `medium`. |
| `appearance` | Fluent appearances | Default `primary`; theme colors only. |
| `url` | `string` | Link only; protocol allowlist (`http(s)`, `mailto`, `tel`), max 2048. |
| `openInNewWindow` | `boolean` | Link only; forces `rel="noopener noreferrer"`. |
| `actionId` | `string` | Opaque id forwarded to `onAction`; max 128 characters. |

Serialization helpers: `sanitizeCallToActionItems`, `sanitizeCallToActionItem`,
`isSafeCallToActionUrl`, `createCallToActionItemId` are exported for hosts that
persist items.