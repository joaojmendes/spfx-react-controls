# CustomControlBar

A responsive, overflow-aware control bar/toolbar. Items that don't fit are automatically moved to a dropdown overflow menu. Each visible item is rendered via a custom render function for full control.

## Import

```tsx
import { CustomControlBar } from '@spteck/spfx-react-controls';
import type { ICustomControlBarProps, IControlItem } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/custom-control-bar`.

## Props

### `ICustomControlBarProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | `IControlItem[]` | Yes | — | Control items to display |
| `selectedItemId` | `string \| undefined` | Yes | — | ID of the selected item. Pass `undefined` when nothing is selected |
| `onSelectedItem` | `(itemId: string) => void` | Yes | — | Called with the item ID when an item (or an overflow menu entry) is selected |
| `renderControl` | `(item: IControlItem, isSelected: boolean, onClick: () => void) => JSX.Element` | Yes | — | Renders each item in the bar. Call `onClick` to select the item |

### `IControlItem`

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique item ID |
| `name` | `string` | Yes | Item name, shown in the overflow menu |
| `icon` | `JSX.Element \| string` | No | Item icon, shown in the overflow menu and available to `renderControl` |

## Examples

### Tab-style control bar

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import {
  CalendarRegular,
  DataBarVerticalRegular,
  GridRegular,
  ListRegular,
} from '@fluentui/react-icons';
import { CustomControlBar, type IControlItem } from '@spteck/spfx-react-controls';

const views: IControlItem[] = [
  { id: 'list', name: 'List view', icon: <ListRegular /> },
  { id: 'grid', name: 'Grid view', icon: <GridRegular /> },
  { id: 'calendar', name: 'Calendar', icon: <CalendarRegular /> },
  { id: 'chart', name: 'Chart', icon: <DataBarVerticalRegular /> },
];

export function ViewSelector() {
  const [selected, setSelected] = React.useState<string | undefined>('list');

  return (
    <CustomControlBar
      items={views}
      selectedItemId={selected}
      onSelectedItem={setSelected}
      renderControl={(item, isSelected, onClick) => (
        <Button
          shape="circular"
          appearance={isSelected ? 'primary' : 'secondary'}
          onClick={onClick}
          icon={item.icon as JSX.Element}
        >
          {item.name}
        </Button>
      )}
    />
  );
}
```

### Icon-only toolbar

```tsx
import { Button, Tooltip } from '@fluentui/react-components';

<CustomControlBar
  items={tools}
  selectedItemId={activeTool}
  onSelectedItem={setActiveTool}
  renderControl={(item, isSelected, onClick) => (
    <Tooltip content={item.name} relationship="label">
      <Button
        appearance={isSelected ? 'primary' : 'subtle'}
        icon={item.icon as JSX.Element}
        onClick={onClick}
      />
    </Tooltip>
  )}
/>
```

## Notes

- Built on the Fluent UI 9 `Overflow` component. Items that do not fit the container width are hidden from the bar and listed in a "more" (`...`) menu; the selected item has a higher overflow priority, so it stays visible longer.
- The root element has `role="toolbar"` with a localized `aria-label`, a 10px gap between items, and a 20px bottom margin.
- The `renderControl` function gives full control over how each item looks in the bar. Overflow menu entries always render as Fluent `MenuItem`s with the item's `icon` and `name`.
