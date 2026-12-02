# GenericOverFlowMenu

A "+N items" menu button for Fluent UI 9 overflow layouts. Inside an `Overflow` container it lists
the items that no longer fit, rendered with your own `renderItem` function. Use it for toolbars,
tag lists, or action bars that must adapt to the available width.

## Features

- Generic over the item type: works with any items that have an `id`.
- Lists only the items currently hidden by the Fluent UI `Overflow` container.
- Renders nothing while all items fit.
- Localized button text ("+N items") and `aria-label` ("+N more items").

## Usage

```tsx
import { GenericOverFlowMenu } from '@spteck/spfx-react-controls';
import { Button, Overflow, OverflowItem } from '@fluentui/react-components';
import {
  CalendarRegular,
  ChatRegular,
  DocumentRegular,
  MailRegular,
  SettingsRegular,
} from '@fluentui/react-icons';

const actions = [
  { id: 'open', label: 'Open in SharePoint', icon: <DocumentRegular /> },
  { id: 'send', label: 'Send by email', icon: <MailRegular /> },
  { id: 'chat', label: 'Share in Teams chat', icon: <ChatRegular /> },
  { id: 'meeting', label: 'Schedule review', icon: <CalendarRegular /> },
  { id: 'settings', label: 'Library settings', icon: <SettingsRegular /> },
];

<Overflow>
  <div style={{ display: 'flex', flexWrap: 'nowrap', overflow: 'hidden', gap: 8 }}>
    {actions.map((action) => (
      <OverflowItem key={action.id} id={action.id}>
        <Button appearance="subtle" icon={action.icon}>
          {action.label}
        </Button>
      </OverflowItem>
    ))}
    <GenericOverFlowMenu
      items={actions}
      keyExtractor={(action) => action.id}
      renderItem={(action) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          {action.icon}
          {action.label}
        </span>
      )}
    />
  </div>
</Overflow>
```

Also available from the focused entry point `@spteck/spfx-react-controls/generic-overflow-menu`.

Render `GenericOverFlowMenu` inside the same Fluent UI `Overflow` container as the `OverflowItem`
elements, and make `keyExtractor(item)` return the same value as the matching `OverflowItem` `id`.
The control wraps each `renderItem` result in a `MenuItem` without a click handler, so put any
click behavior in the content you return from `renderItem`.

## Props

### `GenericOverFlowMenu`

The component is generic: `GenericOverFlowMenu<T extends { id: string }>`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `T[]` | — | **Required.** All items, including the ones currently visible. |
| `renderItem` | `(item: T) => React.ReactNode` | — | **Required.** Renders the content of an overflow menu item. |
| `keyExtractor` | `(item: T) => string` | — | **Required.** Returns the item key. Must match the `id` of the corresponding `OverflowItem`. |
