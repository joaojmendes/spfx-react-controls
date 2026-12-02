# Navigation

A data-driven side navigation built on the Fluent UI 9 `NavDrawer` family. Pass an array of items
and get nav links, collapsible categories, section headers, an app item, and an optional header
and footer. Use it for the main navigation of a single-page SPFx application.

## Features

- Renders `NavDrawer` with `NavDrawerHeader`, `NavDrawerBody` and `NavDrawerFooter`, inline or as
  an overlay.
- Items with `children` become collapsible categories; items with `isSectionHeader` become
  non-collapsible section headers.
- `AppItem` (with `href`) or `AppItemStatic` at the top of the drawer.
- Controlled or uncontrolled selection and open categories.
- Router-agnostic: items are not rendered as links. Selecting an item calls
  `onNavigate(key, href)`, so you can call your router (for example React Router `navigate`).
- No custom CSS overrides; styling comes from the Fluent UI components.

## Usage

```tsx
import * as React from 'react';
import { Navigation } from '@spteck/spfx-react-controls';
import type { INavItem } from '@spteck/spfx-react-controls';
import { Badge, Hamburger } from '@fluentui/react-components';
import {
  BoardRegular,
  CalendarRegular,
  HomeRegular,
  Library24Regular,
  MailRegular,
  SettingsRegular,
} from '@fluentui/react-icons';

const items: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular />, href: '/dashboard' },
  { key: 'mail', name: 'Mail', icon: <MailRegular />, href: '/mail' },
  { key: 'calendar', name: 'Calendar', icon: <CalendarRegular />, href: '/calendar' },
  {
    key: 'projects',
    name: 'Projects',
    icon: <BoardRegular />,
    children: [
      { key: 'proj-active', name: 'Active', href: '/projects/active' },
      { key: 'proj-archived', name: 'Archived', href: '/projects/archived' },
    ],
  },
  { key: 'settings', name: 'Settings', icon: <SettingsRegular />, href: '/settings' },
];

export const AppShell: React.FC = () => {
  const [open, setOpen] = React.useState(true);
  const [selectedKey, setSelectedKey] = React.useState('dashboard');

  return (
    <div style={{ display: 'flex', height: 480 }}>
      <Navigation
        open={open}
        items={items}
        selectedKey={selectedKey}
        defaultOpenCategories={['projects']}
        header={<Hamburger onClick={() => setOpen((value) => !value)} />}
        appItem={{ name: 'Contoso Intranet', icon: <Library24Regular /> }}
        footer={<Badge appearance="outline">v1.0.0</Badge>}
        onNavigate={(key) => setSelectedKey(key)}
      />
      <main style={{ flex: 1, padding: 16 }}>Selected: {selectedKey}</main>
    </div>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/navigation`.

### Routing

```tsx
import { useNavigate } from 'react-router-dom';

const navigate = useNavigate();

<Navigation items={items} onNavigate={(key, href) => href && navigate(href)} />
```

### Section headers

```tsx
import { BoardRegular, DocumentRegular, HomeRegular } from '@fluentui/react-icons';

const items: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular /> },
  {
    key: 'workspace',
    name: 'Workspace',
    isSectionHeader: true,
    children: [
      { key: 'ws-projects', name: 'Projects', icon: <BoardRegular /> },
      { key: 'ws-docs', name: 'Documents', icon: <DocumentRegular /> },
    ],
  },
];
```

### Controlled categories

When a selected sub-item is inside a closed category, pass the category key in
`selectedCategoryKey` so the category header is highlighted too.

```tsx
const [openCategories, setOpenCategories] = React.useState<string[]>(['projects']);

<Navigation
  items={items}
  selectedKey={selectedKey}
  selectedCategoryKey={items.find((i) => i.children?.some((c) => c.key === selectedKey))?.key}
  openCategories={openCategories}
  onCategoryToggle={(key) =>
    setOpenCategories((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
  }
  onNavigate={(key) => setSelectedKey(key)}
/>
```

## Props

### `Navigation`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `INavItem[]` | — | **Required.** Navigation items. |
| `open` | `boolean` | `true` | Whether the drawer is open. |
| `defaultOpen` | `boolean` | — | Passed to `NavDrawer`. Has no effect because `open` always has a value. |
| `drawerType` | `'inline' \| 'overlay'` | `'inline'` | `'inline'` renders next to the content; `'overlay'` renders on top of it. |
| `size` | `'small' \| 'medium' \| 'large' \| 'full'` | `'small'` | Drawer size. |
| `appItem` | `INavAppItem` | — | App identity rendered at the top of the drawer body. |
| `header` | `React.ReactNode` | — | Content of `NavDrawerHeader`, typically a `Hamburger`. The header is omitted when not set. |
| `footer` | `React.ReactNode` | — | Content of `NavDrawerFooter`. The footer is omitted when not set. |
| `selectedKey` | `string` | — | Controlled selected item key. |
| `defaultSelectedKey` | `string` | — | Initially selected item key (uncontrolled). |
| `selectedCategoryKey` | `string` | — | Controlled selected category key. |
| `onNavigate` | `(key: string, href?: string) => void` | — | Called when an item is selected, with its `key` and `href`. |
| `multiple` | `boolean` | `true` | Allows several categories to be open at the same time. |
| `density` | `'small' \| 'medium'` | `'medium'` | Vertical density of the items. |
| `defaultOpenCategories` | `string[]` | — | Category keys open initially (uncontrolled). |
| `openCategories` | `string[]` | — | Controlled open category keys. |
| `onCategoryToggle` | `(categoryKey: string) => void` | — | Called when a category is opened or closed. |
| `className` | `string` | — | Additional CSS class for the drawer. |
| `style` | `React.CSSProperties` | — | Inline styles for the drawer. `flexShrink: 0` is applied first so an inline drawer is not squeezed in a flex parent. |

## Types

### `INavItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique key, used as the Fluent UI `Nav` value. |
| `name` | `string` | — | **Required.** Display label. |
| `icon` | `React.ReactElement` | — | Icon rendered before the label. |
| `href` | `string` | — | Target passed to `onNavigate`. It is not rendered as a link. |
| `disabled` | `boolean` | — | Declared on the type but not applied by `Navigation`. |
| `isSectionHeader` | `boolean` | `false` | Renders the item as a `NavSectionHeader` followed by its `children` as top-level items. A child with its own `children` renders as a category. |
| `children` | `INavItem[]` | — | Renders the item as a collapsible `NavCategory`. Children with an `icon` render as `NavItem`, children without one as `NavSubItem`. Only one level of nesting is rendered. |

### `INavAppItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | — | **Required.** App name. |
| `icon` | `React.ReactElement` | — | Icon rendered before the name. |
| `href` | `string` | — | When set, renders a clickable `AppItem` link; otherwise renders `AppItemStatic`. |

## Helpers

### `useNavigationStyles`

Optional style helper returning two class names: `root` (`width: 100%`) and `sectionHeader`
(small, uppercase, muted text). `Navigation` does not use them itself.
