# ListItemAttachments

Lists, uploads, and removes the attachments of a SharePoint list item through the
SharePoint REST API. Use it in list item forms, including "new item" forms where the
item does not exist yet.

## Features

- Three layouts: thumbnail tiles (default), a details list, and a compact details list.
- Image attachments render as thumbnails in tile mode; other files show a file-type icon.
- Add files with the file picker or by dragging them onto the control.
- Open (same tab or new tab) and download actions on every attachment.
- Deletes ask for confirmation and move the attachment to the site recycle bin.
- New item mode: without an `itemId`, picked files are staged in memory and uploaded
  later through the `uploadAttachments(itemId)` handle.
- Rejects files larger than `maxFileSize` and batches that exceed `maxAttachments`.
- Shows errors in a dismissible message bar and reports them through `onError`.

## Usage

```tsx
import * as React from 'react';
import { AttachmentsDisplayMode, ListItemAttachments } from '@spteck/spfx-react-controls';

export const ProjectAttachments: React.FC = () => (
  <ListItemAttachments
    listId="6b2f1c4e-2d0a-4f3b-9c55-0f3e7a1d8b21"
    itemId={12}
    label="Attachments"
    description="Drag files here or browse to attach documents to this item."
    displayMode={AttachmentsDisplayMode.Tiles}
    openAttachmentsInNewWindow
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/list-item-attachments`.

### New item forms

When `itemId` is `0` or omitted, picked files are kept in memory. After the host
creates the item, call `uploadAttachments(itemId)` on the ref to upload the staged files
and reload the list.

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import {
  ListItemAttachments,
  type IListItemAttachmentsHandle,
} from '@spteck/spfx-react-controls';

const REQUESTS_LIST_ID = '6b2f1c4e-2d0a-4f3b-9c55-0f3e7a1d8b21';

export const NewRequestForm: React.FC<{ createItem: () => Promise<number> }> = ({
  createItem,
}) => {
  const attachmentsRef = React.useRef<IListItemAttachmentsHandle>(null);

  const handleSave = async (): Promise<void> => {
    const itemId = await createItem();
    await attachmentsRef.current?.uploadAttachments(itemId);
  };

  return (
    <>
      <ListItemAttachments
        ref={attachmentsRef}
        listId={REQUESTS_LIST_ID}
        label="Attachments"
        description="Pick the files now. They are uploaded when the request is saved."
      />
      <Button appearance="primary" onClick={() => void handleSave()}>
        Save request
      </Button>
    </>
  );
};
```

If `itemId` changes to a saved item while staged files remain, the header also shows an
action that uploads them.

### Tracking item changes

`onAttachmentChange` receives the list item, read again from SharePoint after each add or
delete, so forms that track the item `ETag` can refresh it.

```tsx
<ListItemAttachments
  listId={REQUESTS_LIST_ID}
  itemId={12}
  displayMode={AttachmentsDisplayMode.DetailsList}
  maxAttachments={5}
  maxFileSize={10 * 1024 * 1024}
  onAttachmentChange={(item) => setItem(item)}
  onError={(error) => console.error(error.message)}
/>
```

### Data hook

`useListItemAttachments` exposes the same data layer for custom UIs. It accepts
`context`, `listId`, `itemId`, `webUrl`, `maxFileSize`, `maxAttachments`,
`onAttachmentChange`, and `onError`, and returns `files`, `pendingFiles`, `isLoading`,
`isBusy`, `error`, `reload`, `addFiles`, `deleteFile`, `uploadPending`, and `clearError`.
The hook applies no size limit unless `maxFileSize` is set.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`.
- SharePoint REST calls run as the signed-in user and need no API permission request.
  SharePoint applies the user's permissions on the list, so adding or deleting attachments
  requires edit rights on the item.

| Request | Delegated permission |
| --- | --- |
| `GET {webUrl}/_api/web/lists(@listId)/items(@itemId)/AttachmentFiles` | None (SharePoint REST) |
| `POST {webUrl}/_api/web/lists(@listId)/items(@itemId)/AttachmentFiles/add(FileName='{name}')` | None (SharePoint REST) |
| `POST {webUrl}/_api/web/lists(@listId)/items(@itemId)/AttachmentFiles/getByFileName('{name}')/RecycleObject` | None (SharePoint REST) |
| `GET {webUrl}/_api/web/lists(@listId)/items(@itemId)` (refreshes the item after a change) | None (SharePoint REST) |

## Props

### `ListItemAttachments`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `listId` | `string` | — | **Required.** GUID of the list that owns the item. |
| `itemId` | `number` | — | Id of the list item. When `0` or omitted, files are staged until `uploadAttachments(itemId)` is called. |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `webUrl` | `string` | `pageContext.web.absoluteUrl` | Absolute URL of the site that owns the list. |
| `label` | `string` | localized | Header text, also used as the main text of the empty placeholder. |
| `description` | `string` | localized | Description shown on the empty placeholder. |
| `displayMode` | `AttachmentsDisplayMode` | `AttachmentsDisplayMode.Tiles` | Rendering mode. |
| `disabled` | `boolean` | `false` | Disables uploads and deletions. |
| `openAttachmentsInNewWindow` | `boolean` | `false` | Opens attachments in a new browser tab. Use it inside Microsoft Teams. |
| `maxFileSize` | `number` | `262144000` (250 MB) | Maximum size, in bytes, of a single attachment. Larger files are skipped. |
| `maxAttachments` | `number` | — | Maximum number of attachments on the item, including staged files. |
| `onAttachmentChange` | `(itemData: unknown) => void` | — | Called with the refreshed list item after an attachment is added or removed. |
| `onError` | `(error: Error) => void` | — | Called when loading, uploading, or deleting fails. |
| `strings` | `Partial<IListItemAttachmentsStrings>` | — | Overrides for the localized strings. |
| `className` | `string` | — | Extra class applied to the root element. |
| `style` | `React.CSSProperties` | — | Inline styles applied to the root element. |
| `ref` | `React.Ref<IListItemAttachmentsHandle>` | — | Imperative handle. |

## Types

### `AttachmentsDisplayMode`

| Member | Value | Description |
| --- | --- | --- |
| `Tiles` | `'tiles'` | Thumbnail tiles. |
| `DetailsList` | `'list'` | Rows with file icon, name, size, modified date, and actions. |
| `DetailsListCompact` | `'listCompact'` | Same as `DetailsList` with a reduced row height. |

### `IListItemAttachmentsHandle`

| Member | Type | Description |
| --- | --- | --- |
| `uploadAttachments` | `(itemId: number) => Promise<void>` | Uploads every staged file to the item, then reloads the attachments. |
| `refresh` | `() => Promise<void>` | Reloads the attachments from SharePoint. |

### `IListItemAttachmentFile`

| Property | Type | Description |
| --- | --- | --- |
| `FileName` | `string` | File name, including the extension. |
| `ServerRelativeUrl` | `string` | Server-relative URL of the attachment. |
| `Length` | `number` | File size in bytes, when available. |
| `TimeLastModified` | `string` | ISO date of the last modification, when available. |
