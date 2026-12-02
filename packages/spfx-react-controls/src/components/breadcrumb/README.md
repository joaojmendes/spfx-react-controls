# Breadcrumb

A navigation breadcrumb that displays the current location within a hierarchy, with clickable items and an overflow menu for items that do not fit.

## Import

```tsx
import { Breadcrumb } from '@spteck/spfx-react-controls';
import type {
  IBreadcrumbItem,
  IBreadcrumbItemStyles,
  IBreadcrumbProps,
} from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/breadcrumb`.

## Props

### `IBreadcrumbProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `items` | `IBreadcrumbItem[]` | Yes | — | Breadcrumb items, from the root to the current page |
| `currentIndex` | `number` | No | `items.length - 1` | Index of the current item. It renders as bold, non-clickable text with `aria-current="page"` |
| `size` | `"small" \| "medium" \| "large"` | No | `"medium"` | Size of the item buttons, text, icons, and separators |
| `maxWidth` | `number \| string` | No | `"100%"` | Maximum width of the container |
| `styles` | `React.CSSProperties` | No | — | Inline styles for the container |
| `itemStyles` | `IBreadcrumbItemStyles` | No | — | Inline styles for item parts |
| `className` | `string` | No | — | Additional CSS class for the container |
| `theme` | `Theme` | No | — | Fluent UI theme for the overflow dropdown. When omitted, the dropdown is rendered without its own `FluentProvider` |

### `IBreadcrumbItem`

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Display text. Also used as the React key |
| `onClick` | `() => void` | No | Called when the item is clicked |
| `icon` | `JSX.Element` | No | Icon shown before the label |

### `IBreadcrumbItemStyles`

| Prop | Type | Description |
| --- | --- | --- |
| `button` | `React.CSSProperties` | Styles for item buttons and the overflow button |
| `text` | `React.CSSProperties` | Styles for item text |
| `icon` | `React.CSSProperties` | Styles for item icons and the overflow button icon |
| `separator` | `React.CSSProperties` | Styles for the chevron separators |

## Examples

### Basic navigation breadcrumb

```tsx
import { Breadcrumb, type IBreadcrumbItem } from '@spteck/spfx-react-controls';

const items: IBreadcrumbItem[] = [
  { label: 'Home', onClick: () => window.location.assign('https://contoso.sharepoint.com') },
  { label: 'Projects', onClick: () => window.location.assign('https://contoso.sharepoint.com/sites/projects') },
  { label: 'Alpha', onClick: () => window.location.assign('https://contoso.sharepoint.com/sites/projects/alpha') },
  { label: 'Settings' },
];

<Breadcrumb items={items} size="medium" />;
```

### With icons and SPA navigation

```tsx
import { useNavigate } from 'react-router-dom';
import { HomeRegular, FolderRegular } from '@fluentui/react-icons';
import { Breadcrumb } from '@spteck/spfx-react-controls';

function LibraryBreadcrumb() {
  const navigate = useNavigate();

  return (
    <Breadcrumb
      size="small"
      items={[
        { label: 'Home', icon: <HomeRegular />, onClick: () => navigate('/') },
        { label: 'Documents', icon: <FolderRegular />, onClick: () => navigate('/documents') },
        { label: 'Q3 Sales Report.docx' },
      ]}
    />
  );
}
```

### In a page header

```tsx
import { Breadcrumb, Stack, TypographyControl } from '@spteck/spfx-react-controls';

<Stack gap="xs">
  <Breadcrumb
    items={[
      { label: 'Library', onClick: openLibrary },
      { label: 'Documents' },
    ]}
  />
  <TypographyControl as="h1" fontSize="xl" fontWeight="semibold">
    Documents
  </TypographyControl>
</Stack>
```

## Notes

- Items before the current one render as transparent Fluent `Button`s separated by chevron icons.
- Overflow is estimated at 80px per item: items that do not fit in the container width (minus 50px) are moved, from the end of the list, into a "more" button that opens a dropdown. The container is observed with a `ResizeObserver` (debounced by 100ms).
- `currentIndex` refers to the position among the visible items. If the current item moves into the overflow dropdown, it is shown there as a normal entry.
- The overflow dropdown is rendered in a portal on `document.body` and closes on an outside mouse down or after an entry is clicked. Pass `theme` so Fluent token styles apply inside it.
