# ListItemActivityMessage

Displays the recent activity feed of a SharePoint list item from Microsoft Graph: who
acted on the item (created, edited, commented, mentioned, shared, and so on) and when.

## Import

```tsx
import { ListItemActivityMessage } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/list-item-activity-message`.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. The control uses the SPFx Microsoft Graph client
  (`msGraphClientFactory`).

| Request | Delegated permission |
| --- | --- |
| `GET /sites/{siteId}/lists/{listId}/items/{itemId}/activities` | `Files.Read` (least privileged documented by Microsoft; `Sites.Read.All` is a higher-privileged alternative) |
| `GET /sites/{siteId}/lists/{listId}/items/{itemId}/getActivitiesByInterval(...)` (fallback, only when the first request returns `400` or `404`) | `Files.Read` |

## Props

### IActivityMessageProps

| Prop | Type | Required | Description |
| --- | --- | --- | --- |
| siteId | string | Yes | Microsoft Graph site id |
| listId | string | Yes | SharePoint list id |
| itemId | string | Yes | SharePoint list item id |
| currentUserEmail | string | Yes | Email of the signed-in user. Activities by this user show the localized "You" label. |
| strings | `{ [key: string]: string }` | No | Overrides the action labels. Keys are the action names in the table below. |
| context | BaseComponentContext | No | SPFx context override. Defaults to `SPFxControlsProvider`. |

## Action types

Each activity renders as "{actor} {action}", for example "Megan Bowen edited this". The
action label comes from the first action present on the Graph activity:

| Action | Default label |
| --- | --- |
| access | accessed this |
| comment | commented on this |
| create | created this |
| delete | deleted this |
| edit | edited this |
| mention | mentioned you in this |
| move | moved this |
| rename | renamed this |
| restore | restored this |
| share | shared this |
| version | versioned this |

The default labels are localized (`listItemActivity` strings).

## Examples

### Basic activity feed

```tsx
<ListItemActivityMessage
  siteId="contoso.sharepoint.com,2c712604-1370-44e7-a1f5-426573fda80a,2d2244c3-251a-49ea-93a8-39e1c3a060fe"
  listId="6b2f1c4e-2d0a-4f3b-9c55-0f3e7a1d8b21"
  itemId="42"
  currentUserEmail="megan.bowen@contoso.com"
/>
```

### With custom action labels

```tsx
<ListItemActivityMessage
  siteId={siteId}
  listId={listId}
  itemId={String(itemId)}
  currentUserEmail={currentUser.email}
  strings={{
    comment: 'left a comment',
    create: 'created this item',
    edit: 'made changes',
    share: 'shared with others',
  }}
/>
```

### In a document detail panel

```tsx
<RenderDrawer isOpen={isOpen} onOpenChange={setIsOpen} title="Document history">
  <ListItemActivityMessage
    siteId={siteId}
    listId={libraryId}
    itemId={docId}
    currentUserEmail={user.email}
  />
</RenderDrawer>
```

## Notes

- Calls the Microsoft Graph API: `GET /sites/{siteId}/lists/{listId}/items/{itemId}/activities`.
- Falls back to the legacy `getActivitiesByInterval` function endpoint when the tenant returns `400`/`404` for the `activities` navigation property.
- Activities are displayed in reverse chronological order (newest first).
- The "You" label is shown for activities by the currentUserEmail user.
- Renders a spinner while loading, "No activity yet." when the feed is empty, and "Unable to load the activity feed." when the request fails.
