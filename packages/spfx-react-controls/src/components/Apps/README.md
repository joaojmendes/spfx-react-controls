# Apps

An app launcher that shows links as tiles or list rows, with a settings dialog where users add, edit,
remove, and reorder their own apps. Use it for "My apps" or quick-links web parts; your code stores the
changes reported by the callbacks.

## Features

- Tiles or list layout, switchable with the built-in view selector.
- `fixedItems` (for example, company-wide apps) always appear first and cannot be changed by users.
- Each app shows an image (`imageUrl`), an Iconify icon (`iconifyIcon`), a React element (`icon`), or
  the first letter of its title, on an optional background `color`.
- Opens apps in a new tab by default, or in the same tab with `openInNewTab: false`. `onAppClick` can
  cancel the navigation.
- Settings dialog: drag-and-drop or keyboard reordering, edit and remove actions, and an add/edit
  form with title, URL (required, `http` or `https`), description, image URL, icon picker, and color picker.
- Empty state when there are no apps.
- Ref handle to open the settings dialog or show the view selector from code.

## Usage

```tsx
import * as React from 'react';
import { Apps, AppsLayout, type IAppItem } from '@spteck/spfx-react-controls';

const companyApps: IAppItem[] = [
  {
    id: 'outlook',
    title: 'Outlook',
    description: 'Email and calendar',
    linkUrl: 'https://outlook.office.com',
    imageUrl: 'https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/png/outlook_48x1.png',
  },
];

export const MyApps: React.FC = () => {
  const [items, setItems] = React.useState<IAppItem[]>([
    {
      id: 'hr-portal',
      title: 'HR portal',
      description: 'Leave requests and payslips',
      linkUrl: 'https://contoso.sharepoint.com/sites/hr',
      iconifyIcon: 'fluent:people-team-24-regular',
      color: '#0f6cbd',
    },
  ]);

  return (
    <Apps
      items={items}
      fixedItems={companyApps}
      layout={AppsLayout.Tiles}
      density="compact"
      onItemAdd={(item) => setItems((current) => [...current, item])}
      onItemEdit={(item) => setItems((current) => current.map((app) => (app.id === item.id ? item : app)))}
      onItemDelete={(id) => setItems((current) => current.filter((app) => app.id !== id))}
      onItemsReorder={setItems}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/apps`.

Persist `items` (for example in a SharePoint list or the user's OneDrive) from the callbacks; the
control does not store them.

### Open the settings from code

```tsx
import type { IAppsHandle } from '@spteck/spfx-react-controls';

const appsRef = React.useRef<IAppsHandle>(null);

<Apps ref={appsRef} items={items} showSettings={false} showViewSelector={false} />;

appsRef.current?.openSettings();
appsRef.current?.activateViewSelector();
```

### Custom click handling

```tsx
<Apps
  items={items}
  onAppClick={(item) => {
    console.log('Opened', item.title);
    return item.linkUrl.startsWith('https://contoso.sharepoint.com') ? undefined : false;
  }}
/>
```

Return `false` to skip the default `window.open` call.

## Requirements

- Iconify icons are rendered with `@iconify/react`, which downloads icon data from the public Iconify
  API at runtime (`https://api.iconify.design`, with `https://api.simplesvg.com` and
  `https://api.unisvg.com` as fallbacks). This includes `iconifyIcon` values, the empty-state icon, and
  the labels of the edit form.
- The icon picker in the edit form loads collections and search results from
  `https://api.iconify.design` (see [IconPicker](../IconPicker/README.md)).
- `imageUrl` images are loaded from their URLs.

## Props

### `Apps`

`Apps` forwards an `IAppsHandle` ref.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `IAppItem[]` | — | **Required.** The user's apps. Update it from the callbacks. |
| `fixedItems` | `IAppItem[]` | `[]` | Apps always shown first; users cannot edit, remove, or reorder them. |
| `layout` | `AppsLayout` | `AppsLayout.Tiles` | Initial layout. Users can change it with the view selector. |
| `density` | `AppsDensity` | `'comfortable'` | Tile size: `'compact'` or `'comfortable'`. Does not affect list rows. |
| `showSettings` | `boolean` | `true` | Shows the settings button that opens the manage dialog. |
| `showViewSelector` | `boolean` | `true` | Initially shows the tiles/list view selector. |
| `onItemAdd` | `(item: IAppItem) => void` | — | Called when the user adds an app. The new `id` is `app-<timestamp>`. |
| `onItemEdit` | `(item: IAppItem) => void` | — | Called when the user saves changes to an app. |
| `onItemDelete` | `(id: string) => void` | — | Called with the `id` of the removed app. |
| `onItemsReorder` | `(items: IAppItem[]) => void` | — | Called with the reordered user apps (fixed items are not included). |
| `onAppClick` | `(item: IAppItem) => void \| boolean` | — | Called when an app is clicked or activated with `Enter` / `Space`. Return `false` to cancel navigation. |
| `className` | `string` | — | Class name on the root element. |

### `AppEditForm`

The add/edit form used in the settings dialog, exported for custom dialogs.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `draft` | `IAppItem` | — | **Required.** Initial values of the form. |
| `onSave` | `(item: IAppItem) => void` | — | **Required.** Called with the edited app. Saving requires a title and a valid `http`/`https` URL. |
| `onCancel` | `() => void` | — | **Required.** Called when the user cancels. |

## Types

### `IAppItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Unique app id. |
| `title` | `string` | — | **Required.** App name. |
| `linkUrl` | `string` | — | **Required.** URL opened when the app is clicked. |
| `description` | `string` | — | Secondary text. |
| `icon` | `React.ReactNode` | first letter of `title` | Icon element, used when there is no image or Iconify icon. |
| `iconifyIcon` | `string` | — | Iconify icon id, for example `'fluent:star-20-regular'`. |
| `color` | `string` | — | Background color of the icon (CSS color or Fluent UI token value). |
| `imageUrl` | `string` | — | Image shown instead of the icon, unless `preferIcon` is `true`. |
| `preferIcon` | `boolean` | `false` | When both `imageUrl` and `iconifyIcon` are set, shows the icon instead of the image. |
| `openInNewTab` | `boolean` | `true` | Opens the link in a new tab; `false` opens it in the same tab. |

### `IAppsHandle`

| Method | Description |
| --- | --- |
| `openSettings()` | Opens the settings dialog, even when `showSettings` is `false`. |
| `activateViewSelector()` | Shows the view selector, even when `showViewSelector` is `false`. |

### `AppsLayout`

| Value | Description |
| --- | --- |
| `AppsLayout.Tiles` (`'tiles'`) | Grid of tiles. |
| `AppsLayout.List` (`'list'`) | Vertical list of rows. |
