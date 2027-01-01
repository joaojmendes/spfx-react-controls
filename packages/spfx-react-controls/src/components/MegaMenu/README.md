# MegaMenu

Responsive, composable mega menu built with Fluent UI 9 `Overflow`, `Popover`,
`Menu`, and `OverlayDrawer`. Top-level items open panels with sections, link
lists, featured content, and footers. Use it for intranet or portal navigation
that needs more than a flat list of links.

## Features

- Top-level items render as Fluent buttons. An item opens a popover panel when it has `panel`, `featuredContent`, `panelFooter`, `items`, or `sections`.
- Items that do not fit move into a "more" overflow menu. Overflowed items with a panel open it as a submenu.
- Below `mobileBreakpoint` (viewport width) the desktop bar is replaced by a menu button that opens a start-side drawer with an accordion of items.
- Controlled (`selectedKey`) or uncontrolled (`defaultSelectedKey`) selection. A top-level item is shown as selected when its key, or the key of any nested link, matches.
- Nested links (`IMegaMenuLinkItem.items`) render indented under their parent link.
- `renderTrigger`, `renderPanel`, `renderSection`, and `renderLink` let you replace or wrap the default rendering.
- Open panels and the mobile drawer close on window resize. Selecting a link closes its panel.
- Default accessible labels come from the library localization strings.

## Usage

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import {
  AppGeneric24Regular,
  CalendarLtr24Regular,
  News24Regular,
  People24Regular,
} from '@fluentui/react-icons';
import { MegaMenu, type IMegaMenuItem } from '@spteck/spfx-react-controls';

const items: IMegaMenuItem[] = [
  { key: 'home', text: 'Home' },
  {
    key: 'resources',
    text: 'Resources',
    icon: <AppGeneric24Regular />,
    sections: [
      {
        key: 'communication',
        title: 'Communication',
        description: 'News and events across Contoso.',
        items: [
          {
            key: 'news',
            text: 'News',
            description: 'Company announcements and updates.',
            icon: <News24Regular />,
            href: 'https://contoso.sharepoint.com/sites/news',
          },
          {
            key: 'events',
            text: 'Events',
            description: 'Town halls, trainings, and meetups.',
            icon: <CalendarLtr24Regular />,
            href: 'https://contoso.sharepoint.com/sites/events',
          },
        ],
      },
      {
        key: 'people',
        title: 'People',
        items: [
          {
            key: 'directory',
            text: 'Employee directory',
            icon: <People24Regular />,
            href: 'https://contoso.sharepoint.com/sites/hr/SitePages/Directory.aspx',
            target: '_blank',
          },
        ],
      },
    ],
  },
];

export const IntranetMenu: React.FC = () => (
  <MegaMenu
    brand="Contoso Intranet"
    items={items}
    defaultSelectedKey="home"
    actions={
      <Button appearance="primary" size="small">
        Request access
      </Button>
    }
    onItemSelect={(item) => {
      if (item.key === 'home') {
        window.location.assign('https://contoso.sharepoint.com/sites/intranet');
      }
    }}
    onLinkSelect={(link, parentItem) => console.log(parentItem.key, link.key)}
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/mega-menu`.

### Custom rendering

Use `renderTrigger`, `renderPanel`, `renderSection`, and `renderLink` when an
item needs a fully custom Fluent or React Controls composition. Each callback
receives the item, a `defaultRender` function, and a render context.

```tsx
import { Link } from '@fluentui/react-components';

<MegaMenu
  items={items}
  renderPanel={(item, defaultRender, { isMobile }) => (
    <>
      {defaultRender()}
      {!isMobile && item.key === 'resources' && (
        <Link href="https://contoso.sharepoint.com/sites/intranet/SitePages/Resources.aspx">
          View all resources
        </Link>
      )}
    </>
  )}
/>;
```

### Behavior notes

- On the desktop bar, a top-level item without a panel renders as a button and does not navigate to its `href`. Handle navigation in `onItemSelect` or `item.onClick`. The overflow menu and the mobile drawer render such items as links when `href` is set.
- When `panel` is set, it replaces the generated panel body; `featuredContent`, `sections`, and `items` are ignored and only `panelFooter` is added below it. Otherwise the panel renders `featuredContent`, then `sections`, then `items`, then `panelFooter`.
- `renderTrigger` is used only for triggers on the desktop bar, not for overflow menu entries or the mobile drawer. For items with a panel, the returned element becomes the Fluent `PopoverTrigger` child.
- Items with `visible: false` are not rendered.
- In the mobile header, `brand` takes the space that `actions` and the menu button leave, and is clipped when it does not fit. Give long brand text an ellipsis (for example `truncate` and `wrap={false}` on `TypographyControl`), and let `actions` wrap if there can be many of them.

## Props

### `MegaMenu`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IMegaMenuItem[]` | — | **Required.** Top-level menu items. |
| `brand` | `ReactNode` | — | Content shown at the start of the bar and in the mobile header. |
| `actions` | `ReactNode` | — | Content shown at the end of the bar and in the mobile header. |
| `selectedKey` | `string` | — | Controlled selected key. Matches top-level item keys or link keys. |
| `defaultSelectedKey` | `string` | — | Initial selected key when uncontrolled. Clicking a leaf item or a link then updates the selection. |
| `onItemSelect` | `(item: IMegaMenuItem, event: MouseEvent<HTMLElement>) => void` | — | Called when a top-level item without a panel is clicked. |
| `onLinkSelect` | `(item: IMegaMenuLinkItem, parentItem: IMegaMenuItem, event: MouseEvent<HTMLElement>) => void` | — | Called when a link inside a panel is clicked. |
| `className` | `string` | — | Class name added to the root element. |
| `styles` | `CSSProperties \| IMegaMenuStyles` | — | Root inline styles, or per-slot styles when an `IMegaMenuStyles` object is passed. |
| `ariaLabel` | `string` | Localized ("Mega menu") | Accessible label of the navigation landmark. |
| `mobileMenuLabel` | `string` | Localized ("Menu") | Label of the mobile menu button and drawer title. |
| `closeMobileMenuLabel` | `string` | Localized ("Close menu") | Label of the drawer close button. |
| `overflowMenuLabel` | `string` | Localized ("more menu items") | Text after the hidden item count on the overflow button. |
| `panelWidth` | `CSSProperties["width"]` | `760` | Width of desktop panels. |
| `panelMaxHeight` | `CSSProperties["maxHeight"]` | `"70vh"` | Maximum height of desktop panels. |
| `mobileBreakpoint` | `number` | `768` | Viewport width in pixels below which the mobile drawer is used. |
| `triggerAppearance` | `"primary" \| "secondary" \| "subtle" \| "transparent" \| "outline"` | `"subtle"` | Appearance of the top-level trigger buttons. |
| `triggerShape` | `"rounded" \| "circular" \| "square"` | `"rounded"` | Shape of the top-level trigger buttons. |
| `triggerSize` | `"small" \| "medium" \| "large"` | `"medium"` | Size of the top-level trigger buttons. |
| `popoverProps` | `Partial<Omit<PopoverProps, "children">>` | — | Extra props for the desktop panel `Popover`. Default positioning is below, aligned to start, with a 4px offset. |
| `renderTrigger` | `(item, defaultRender: () => ReactElement, context: IMegaMenuRenderContext) => ReactElement` | — | Custom trigger renderer for the desktop bar. |
| `renderPanel` | `(item, defaultRender: () => ReactNode, context: IMegaMenuRenderContext) => ReactNode` | — | Custom panel body renderer. |
| `renderSection` | `(section, defaultRender: () => ReactNode, context: IMegaMenuSectionRenderContext) => ReactNode` | — | Custom section renderer. |
| `renderLink` | `(item, defaultRender: () => ReactNode, context: IMegaMenuLinkRenderContext) => ReactNode` | — | Custom link renderer. Nested child links are still rendered below the result. |

## Types

### `IMegaMenuItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique key. |
| `text` | `ReactNode` | — | Trigger label. |
| `description` | `ReactNode` | — | Declared on the type but not rendered by the default trigger or panel. |
| `icon` | `ReactElement` | — | Trigger icon. |
| `badge` | `ReactNode` | — | Content shown after the trigger label. |
| `href` | `string` | — | Link URL for items without a panel. Used in the overflow menu and mobile drawer only. |
| `target` | `string` | — | Link target. `_blank` adds `rel="noreferrer"`. |
| `disabled` | `boolean` | — | Disables the item. |
| `visible` | `boolean` | — | Set to `false` to hide the item. |
| `ariaLabel` | `string` | — | Accessible label for the trigger. Defaults to `text` when it is a string. |
| `panel` | `ReactNode` | — | Fully custom panel body. |
| `panelFooter` | `ReactNode` | — | Content shown at the bottom of the panel. |
| `featuredContent` | `ReactNode` | — | Content shown at the top of the generated panel. |
| `items` | `IMegaMenuLinkItem[]` | — | Links shown in the panel outside of sections. |
| `sections` | `IMegaMenuSection[]` | — | Panel sections, laid out in wrapping columns. |
| `overflowPriority` | `number` | `2` when selected, otherwise `1` | Fluent overflow priority. Higher values stay visible longer. |
| `data` | `unknown` | — | Custom payload for your own handlers. |
| `onClick` | `(item: IMegaMenuItem, event: MouseEvent<HTMLElement>) => void` | — | Called before `onItemSelect` when a top-level item without a panel is clicked. |

### `IMegaMenuSection`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique key. |
| `title` | `ReactNode` | — | Section heading. |
| `description` | `ReactNode` | — | Text under the heading, clamped to two lines. |
| `content` | `ReactNode` | — | Custom content shown before the section links. |
| `footer` | `ReactNode` | — | Content shown after the section links. |
| `items` | `IMegaMenuLinkItem[]` | — | Section links. |

### `IMegaMenuLinkItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique key. |
| `text` | `ReactNode` | — | Link title. |
| `description` | `ReactNode` | — | Secondary text, clamped to two lines. |
| `icon` | `ReactElement` | — | Icon shown before the text. |
| `badge` | `ReactNode` | — | Content shown after the text. |
| `href` | `string` | — | Link URL. |
| `target` | `string` | — | Link target. `_blank` adds `rel="noreferrer"`. |
| `disabled` | `boolean` | — | Disables the link. |
| `ariaLabel` | `string` | — | Accessible label. |
| `content` | `ReactNode` | — | Replaces the default icon, text, description, and badge layout. |
| `items` | `IMegaMenuLinkItem[]` | — | Nested child links. |
| `data` | `unknown` | — | Custom payload for your own handlers. |
| `onClick` | `(item: IMegaMenuLinkItem, event: MouseEvent<HTMLElement>) => void` | — | Called before `onLinkSelect`. |

### `IMegaMenuStyles`

| Property | Type | Description |
| --- | --- | --- |
| `root` | `CSSProperties` | Root element. |
| `desktopNav` | `CSSProperties` | Desktop navigation bar. |
| `mobileNav` | `CSSProperties` | Mobile header bar. |
| `panel` | `CSSProperties` | Panel container (desktop, overflow, and mobile). |
| `drawer` | `CSSProperties` | Mobile `OverlayDrawer`. |

### Render contexts

`IMegaMenuRenderContext` has `isMobile`, `isOverflowItem`, `isSelected`,
`hasPanel` (all `boolean`), and `close: () => void`.
`IMegaMenuSectionRenderContext` adds `parentItem: IMegaMenuItem`.
`IMegaMenuLinkRenderContext` adds `parentItem`, `section?: IMegaMenuSection`,
and `depth: number` (`0` for top-level links).

The folder also exports the type aliases `MegaMenuTriggerAppearance`,
`MegaMenuTriggerShape`, and `MegaMenuTriggerSize`, and constants such as
`DEFAULT_MEGA_MENU_MOBILE_BREAKPOINT`, `DEFAULT_MEGA_MENU_PANEL_WIDTH`, and
`DEFAULT_MEGA_MENU_PANEL_MAX_HEIGHT`.
