# ButtonMenu

A button that opens a dropdown menu of options or actions. Supports single selection (radio), multi-selection (checkbox), plain action items, headers, and dividers. Built on Fluent UI 9 `Menu` components.

## Import

```tsx
import { ButtonMenu } from '@spteck/spfx-react-controls';
import type { IButtonMenuOption, IButtonMenuProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/button-menu`.

## Props

### `IButtonMenuProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `options` | `IButtonMenuOption[]` | Yes | — | Menu options |
| `onSelected` | `(option: IButtonMenuOption) => void` | No | — | Called with the clicked option in `radio` and `item` modes |
| `onSelectionChange` | `(selectedOptions: IButtonMenuOption[]) => void` | No | — | Called with all checked options in `checkbox` mode |
| `value` | `IButtonMenuOption` | No | — | Selected option for `radio`/`item` modes. When it changes, the button follows it |
| `selectedKeys` | `string[]` | No | — | Checked keys for `checkbox` mode |
| `defaultItemType` | `"radio" \| "checkbox" \| "item" \| "divider" \| "header"` | No | `"radio"` | Item type for options that do not set `itemType` |
| `buttonText` | `string` | No | — | Fixed button text. When set, the button text does not follow the selection and no radio item stays checked. Use it for `checkbox` mode and action menus |
| `label` | `string` | No | — | Label of the wrapping Fluent `Field`, shown above the button. In icon-only mode it is also used as the button's `aria-label` |
| `icon` | `React.ReactElement` | No | — | Button icon. With no `buttonText`, the button renders icon-only. Without `icon`, the selected option's icon is shown |
| `apparence` | `"primary" \| "subtle" \| "outline" \| "transparent" \| "secondary"` | No | `"secondary"` | Fluent button appearance (the prop name is spelled `apparence`) |
| `shape` | `"circular" \| "square"` | No | `"circular"` | Fluent button shape |
| `size` | `"small" \| "medium" \| "large"` | No | `"medium"` | Fluent button size |
| `styles` | `React.CSSProperties \| IButtonMenuStyles` | No | — | Root `Field` styles (plain object) or slot styles for `root`, `menulist`, and `menuitem` |
| `onRenderItem` | `(option, defaultRender: () => React.ReactNode, helpers: IButtonMenuRenderHelpers) => React.ReactNode` | No | — | Custom renderer for `radio`, `checkbox`, and `item` options. Not called for headers and dividers |
| `theme` | `Theme` | No | — | Declared on the props interface but currently not used |

When there is no `buttonText`, the button shows the selected option's text. The initial selection is `value`, else the first selectable option with `selected: true`, else the first selectable option. If there is none, the localized "No data available" text is shown.

### `IButtonMenuOption`

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `key` | `string` | Yes | Unique key |
| `text` | `string` | Yes | Display text. For `header` items, the header text |
| `icon` | `React.ReactElement` | No | Item icon |
| `selected` | `boolean` | No | Initial selection when no `value` or `selectedKeys` is provided |
| `disabled` | `boolean` | No | Disables the item |
| `itemType` | `"radio" \| "checkbox" \| "item" \| "divider" \| "header"` | No | Overrides `defaultItemType` for this option |
| `secondaryContent` | `React.ReactNode` | No | Secondary text rendered at the end of the item |
| `description` | `string` | No | Not rendered by the default item renderer. Available to `onRenderItem` |
| `color` | `string` | No | Not rendered by the default item renderer. Available to `onRenderItem` |

### `IButtonMenuStyles`

| Prop | Type | Description |
| --- | --- | --- |
| `root` | `React.CSSProperties` | Styles for the wrapping Fluent `Field` |
| `menulist` | `React.CSSProperties` | Styles for the menu popover surface |
| `menuitem` | `React.CSSProperties` | Styles for each `radio`, `checkbox`, and `item` entry |

### `IButtonMenuRenderHelpers`

| Prop | Type | Description |
| --- | --- | --- |
| `isSelected` | `boolean` | Whether the option is part of the current selection |
| `isDisabled` | `boolean` | Whether the option is disabled |
| `itemType` | `ButtonMenuItemType` | Resolved item type |

## Examples

### Selection menu

```tsx
import * as React from 'react';
import { ButtonMenu, type IButtonMenuOption } from '@spteck/spfx-react-controls';

const viewOptions: IButtonMenuOption[] = [
  { key: 'grid', text: 'Grid' },
  { key: 'list', text: 'List', selected: true },
  { key: 'board', text: 'Board' },
];

export function ViewPicker() {
  const [view, setView] = React.useState('list');

  return (
    <ButtonMenu
      label="View"
      options={viewOptions}
      value={viewOptions.find((option) => option.key === view)}
      onSelected={(option) => setView(option.key)}
    />
  );
}
```

### Action menu

```tsx
import { DeleteRegular, EditRegular, ShareRegular } from '@fluentui/react-icons';

<ButtonMenu
  buttonText="Actions"
  defaultItemType="item"
  options={[
    { key: 'edit', text: 'Edit', icon: <EditRegular /> },
    { key: 'share', text: 'Share', icon: <ShareRegular /> },
    { key: 'delete', text: 'Delete', icon: <DeleteRegular />, secondaryContent: 'Del' },
  ]}
  onSelected={(option) => {
    if (option.key === 'delete') deleteItem();
    if (option.key === 'edit') openEditDialog();
  }}
/>
```

### Icon-only menu

```tsx
import { MoreHorizontalRegular } from '@fluentui/react-icons';

<ButtonMenu
  icon={<MoreHorizontalRegular />}
  apparence="subtle"
  defaultItemType="item"
  options={[
    { key: 'view', text: 'View details' },
    { key: 'copy', text: 'Copy link' },
    { key: 'archive', text: 'Archive', disabled: true },
  ]}
  onSelected={(option) => handleMenuSelect(option.key)}
/>
```

### Multi-select filter

```tsx
const [statuses, setStatuses] = React.useState<string[]>(['active']);

<ButtonMenu
  buttonText="Status"
  defaultItemType="checkbox"
  options={[
    { key: 'active', text: 'Active' },
    { key: 'pending', text: 'Pending' },
    { key: 'archived', text: 'Archived', disabled: true },
  ]}
  selectedKeys={statuses}
  onSelectionChange={(selected) => setStatuses(selected.map((option) => option.key))}
/>
```

### Headers and dividers

Options after a `header` are grouped under it until the next header.

```tsx
<ButtonMenu
  buttonText="Layout"
  options={[
    { key: 'view-header', text: 'View', itemType: 'header' },
    { key: 'grid', text: 'Grid', itemType: 'radio' },
    { key: 'list', text: 'List', itemType: 'radio' },
    { key: 'divider-1', text: '', itemType: 'divider' },
    { key: 'actions-header', text: 'Actions', itemType: 'header' },
    { key: 'rename', text: 'Rename', itemType: 'item' },
    { key: 'archive', text: 'Archive', itemType: 'item' },
  ]}
  onSelected={(option) => console.log(option.key)}
/>
```

### Slot styles (root, menulist, and menuitem)

```tsx
<ButtonMenu
  options={viewOptions}
  onSelected={handleAction}
  styles={{
    root: { minWidth: 220 },
    menulist: {
      maxHeight: 240,
      overflowY: 'auto',
    },
    menuitem: {
      borderRadius: 6,
    },
  }}
/>
```

When `styles` is a plain object (for example `{ minWidth: 220 }`), it is applied to the root `Field` for backward compatibility.

### Custom item rendering

```tsx
import { MenuItem } from '@fluentui/react-components';

<ButtonMenu
  buttonText="Actions"
  defaultItemType="item"
  options={[
    { key: 'archive', text: 'Archive' },
    { key: 'delete', text: 'Delete', color: '#c50f1f' },
  ]}
  onSelected={handleAction}
  onRenderItem={(option, defaultRender) =>
    option.color ? (
      <MenuItem style={{ color: option.color }} onClick={() => handleAction(option)}>
        {option.text}
      </MenuItem>
    ) : (
      defaultRender()
    )
  }
/>
```

A custom element replaces the default item entirely, so it must handle its own click.

## Notes

- ButtonMenu wraps a Fluent `Field`, `Menu`, `MenuButton`, and `MenuList`.
- The menu popover is at least as wide as the `Field`.
- Use `apparence="subtle"` with an icon for compact toolbar overflow menus.
- In icon-only mode without `label`, the button's `aria-label` falls back to the selected option's text.
