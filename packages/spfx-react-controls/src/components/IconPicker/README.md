# IconPicker

A popover icon picker opened from a trigger element. It browses and searches icon sets from
[Iconify](https://iconify.design) and returns the selected Iconify icon name, for example
`fluent:home-20-regular`. Use it when users choose an icon for a link, tile, or category.

## Features

- Built-in list of Iconify collections (`ICON_COLLECTIONS`), including Fluent, Fluent Color,
  Lucide, Material Symbols, MDI, and many more. Restrict or replace them with `collections`.
- "All icon sets" mode searches every Iconify collection by name.
- Inside a collection, pick a category or filter its icons by name.
- Icons load page by page as the grid scrolls; skeletons show while data loads.
- Uncontrolled by default, or controlled with `open` and `onOpenChange`.
- The popover closes after an icon is selected and focuses the search box when it opens.
- Labels come from the library localization strings and fall back to English.

## Usage

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Icon } from '@iconify/react';
import { IconPicker, getIconLabel } from '@spteck/spfx-react-controls';

export const QuickLinkIconField: React.FC = () => {
  const [icon, setIcon] = React.useState('fluent:home-20-regular');

  return (
    <IconPicker
      trigger={
        <Button icon={<Icon icon={icon} width={20} height={20} />}>
          {getIconLabel(icon)}
        </Button>
      }
      onIconSelect={setIcon}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/icon-picker`.

Render the returned name with the `Icon` component from `@iconify/react`.

### Restricting the collections

```tsx
import { IconPicker, ICON_COLLECTIONS } from '@spteck/spfx-react-controls';

const fluentOnly = ICON_COLLECTIONS.filter((c) => c.key === 'fluent' || c.key === 'fluent-color');

<IconPicker
  trigger={<Button>Choose icon</Button>}
  onIconSelect={setIcon}
  collections={fluentOnly}
  defaultCollection="fluent"
  popoverWidth={380}
  maxGridHeight={300}
  iconSize={24}
/>;
```

When `defaultCollection` is not set, the picker opens in "All icon sets" mode, which shows
icons only after the user types a search term.

## Requirements

- Icon lists, search results, and icon graphics are downloaded at runtime from the public
  Iconify API (`https://api.iconify.design`). Users need network access to that host:
  - `GET /collection?prefix={prefix}` loads a collection when it is first selected.
  - `GET /search?query={query}&limit=200` searches all collections (debounced by 350 ms).
  - The `Icon` component from `@iconify/react` downloads the SVG data of each displayed icon.

## Props

### `IconPicker`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onIconSelect` | `(iconName: string) => void` | — | **Required.** Called with the selected Iconify icon name. |
| `trigger` | `React.ReactElement` | — | **Required.** Element that opens the popover. It must accept a forwarded `ref` and an `onClick` handler, like a Fluent UI `Button`. |
| `open` | `boolean` | — | Open state for controlled mode. When omitted the picker manages its own state. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the popover opens or closes. |
| `positioning` | `PopoverProps['positioning']` | `'below-start'` | Fluent UI popover positioning. |
| `popoverWidth` | `number` | `320` | Popover width in pixels. |
| `maxGridHeight` | `number` | `240` | Maximum icon grid height in pixels before it scrolls. |
| `iconSize` | `number` | `28` | Icon width and height in pixels. |
| `searchPlaceholder` | `string` | `'Search icons…'` | Search box placeholder. Defaults to the localized string. |
| `collections` | `IIconCollection[]` | `ICON_COLLECTIONS` | Collections the user can switch between. |
| `defaultCollection` | `string` | All icon sets | Key of the collection selected each time the popover opens. |
| `className` | `string` | — | Class name on the popover surface. |
| `style` | `React.CSSProperties` | — | Inline style on the popover surface. |

## Types

### `IIconCollection`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique collection key. |
| `label` | `string` | — | **Required.** Name shown in the icon set dropdown. |
| `isColor` | `boolean` | — | **Required.** `true` for multicolor icon sets. |
| `apiPrefix` | `string` | — | Iconify prefix. When set and `categories` is empty, the collection is loaded from the Iconify API. |
| `categories` | `IIconCollectionCategory[]` | — | **Required.** Predefined categories. Pass `[]` to load them from the API. |

### `IIconCollectionCategory`

| Property | Type | Description |
| --- | --- | --- |
| `key` | `string` | Unique category key. |
| `label` | `string` | Short label. |
| `tooltip` | `string` | Category name shown in the category dropdown. |
| `icons` | `string[]` | Full Iconify icon names, for example `lucide:rocket`. |

## Utilities and hooks

| Export | Description |
| --- | --- |
| `getIconLabel(iconName)` | Returns a readable label, for example `home regular` for `fluent:home-20-regular`. |
| `matchesIconQuery(iconName, query)` | Case-insensitive check whether the icon name contains the query. |
| `useIconifyIcons(collection, allIconsLabel)` | Loads and caches the categories of a collection. Returns `{ effectiveCategories, loadingKey }`. |
| `useIconifySearch(query, enabled)` | Searches all Iconify collections. Returns `{ icons, loading }`. |
