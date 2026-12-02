# ChoiceGroup

A single-choice selector that renders each option as a tile with a radio indicator, an
icon or image, and a label. Use it when the choices benefit from a visual preview, such
as layouts, views, or themes.

## Features

- Tiles wrap automatically; size them with `tileWidth` and `tileHeight`.
- Each option shows an Iconify icon id, a React element, or an image URL.
- Disable the whole group or individual options.
- Keyboard support: tiles are focusable and select with `Enter` or `Space`.
- Exposes `role="radiogroup"` and `role="radio"` with `aria-checked` and `aria-disabled`.

## Usage

```tsx
import * as React from 'react';
import { ChoiceGroup } from '@spteck/spfx-react-controls';
import type { IChoiceGroupOption } from '@spteck/spfx-react-controls';

const options: IChoiceGroupOption[] = [
  { key: 'list', text: 'List', icon: 'fluent:list-24-regular' },
  { key: 'grid', text: 'Grid', icon: 'fluent:grid-24-regular' },
  { key: 'board', text: 'Board', icon: 'fluent:table-simple-24-regular' },
  { key: 'locked', text: 'Timeline', icon: 'fluent:timeline-24-regular', disabled: true },
];

export const LayoutChoice: React.FC = () => {
  const [selected, setSelected] = React.useState('grid');

  return (
    <ChoiceGroup
      label="Layout"
      options={options}
      selectedKey={selected}
      onChange={(key) => setSelected(key)}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/choice-group`.

The control is controlled: it does not keep its own selection. Update `selectedKey` in
`onChange` to move the selection. `onChange` is not called when the already selected
option is clicked.

### Image tiles

```tsx
const themes: IChoiceGroupOption[] = [
  { key: 'contoso', text: 'Contoso', imageUrl: 'https://contoso.sharepoint.com/SiteAssets/theme-contoso.png' },
  { key: 'fabrikam', text: 'Fabrikam', imageUrl: 'https://contoso.sharepoint.com/SiteAssets/theme-fabrikam.png' },
];

<ChoiceGroup
  label="Site theme"
  options={themes}
  selectedKey="contoso"
  onChange={(key) => console.log(key)}
  tileWidth={150}
  tileHeight={130}
/>;
```

When an option has both `icon` and `imageUrl`, the icon is shown unless `preferImage` is `true`.

## Requirements

- String `icon` values are rendered with `@iconify/react`, which downloads icon data from the
  public Iconify API (`https://api.iconify.design`) at runtime. Pass a React element instead
  to avoid the request.
- Images set with `imageUrl` are loaded from the given URL.

## Props

### `ChoiceGroup`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `IChoiceGroupOption[]` | — | **Required.** Options to render as tiles. |
| `selectedKey` | `string` | — | Key of the selected option. |
| `onChange` | `(key: string, option: IChoiceGroupOption) => void` | — | Called when the user selects a different option. |
| `label` | `string` | — | Label rendered above the tiles; also used as the group `aria-label`. |
| `tileWidth` | `number \| string` | `140` | Tile width. Numbers are pixels. |
| `tileHeight` | `number \| string` | `120` | Tile height. Numbers are pixels. |
| `disabled` | `boolean` | `false` | Disables all options. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |

## Types

### `IChoiceGroupOption`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique option key. |
| `text` | `string` | — | **Required.** Label shown below the icon or image. |
| `icon` | `string \| React.ReactNode` | — | Iconify icon id (for example `fluent:grid-24-regular`) or a React element. |
| `imageUrl` | `string` | — | URL of an image shown in the tile (64 × 64 px). |
| `preferImage` | `boolean` | — | Show `imageUrl` instead of `icon` when both are set. |
| `disabled` | `boolean` | — | Disables this option. |
