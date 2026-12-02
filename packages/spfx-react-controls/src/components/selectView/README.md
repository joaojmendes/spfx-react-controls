# SelectView

A labelled menu button for switching between views (for example grid, list or board). It wraps
[`ButtonMenu`](../buttonMenu/README.md) in radio mode, so the button shows the selected option and
the menu marks it with a radio indicator.

## Features

- Single selection from a list of `IButtonMenuOption` items, with optional icons.
- Optional label above the button.
- Reports the initial selection through `onChange` when the control mounts.

## Usage

```tsx
import * as React from 'react';
import { GridRegular, ListRegular, BoardRegular } from '@fluentui/react-icons';
import { SelectView } from '@spteck/spfx-react-controls';

export const DocumentsViewSwitcher: React.FC = () => {
  const [view, setView] = React.useState('grid');

  return (
    <SelectView
      label="View"
      defaultKey={view}
      minWidth={120}
      options={[
        { key: 'grid', text: 'Grid', icon: <GridRegular /> },
        { key: 'list', text: 'List', icon: <ListRegular /> },
        { key: 'board', text: 'Board', icon: <BoardRegular /> },
      ]}
      onChange={setView}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/select-view`.

The control copies `options` and `defaultKey` into internal state when it mounts; later changes
to these props are ignored.

## Props

### `SelectView`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `IButtonMenuOption[]` | — | **Required.** Views to choose from. |
| `onChange` | `(value: string) => void` | — | **Required.** Called with the `key` of the selected option, including once on mount when an option matches `defaultKey`. |
| `defaultKey` | `string` | `'status'` | Key of the initially selected option. |
| `label` | `string` | — | Label rendered above the button. |
| `minWidth` | `number \| string` | — | Minimum width of the button. When set, `styles` is ignored. |
| `styles` | `React.CSSProperties` | — | Inline styles for the button root. Used only when `minWidth` is not set. |

The props interface is exported as `SelectViewProps`. See
[`ButtonMenu`](../buttonMenu/README.md) for the `IButtonMenuOption` fields.
