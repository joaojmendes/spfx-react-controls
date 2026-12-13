# ShareDialog

Opens the SharePoint sharing dialog for a list item or file inside a Fluent UI dialog. The
control embeds the SharePoint page `_layouts/15/sharedialog.aspx`, so users get the same
sharing experience as in SharePoint.

## Features

- Loads the SharePoint share page for the item when `isOpen` is `true`.
- Closes when the user dismisses the dialog or when the share page sends its
  dismiss message.
- Resizes the embedded page when the share page reports a new height (400 px at start).

## Usage

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { ShareDialog } from '@spteck/spfx-react-controls';

export const ShareProposal: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Share</Button>
      <ShareDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        options={{
          siteUrl: 'https://contoso.sharepoint.com/sites/sales',
          listId: '6b2f1c4e-2d0a-4f3b-9c55-0f3e7a1d8b21',
          itemId: 18,
          name: 'Contoso proposal.docx',
        }}
      />
    </>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/share-dialog`.

## Requirements

- Does not need `SPFxControlsProvider`.
- The dialog loads a SharePoint page with the signed-in user's session. The user needs
  permission to share the item.

| Request | Delegated permission |
| --- | --- |
| `GET {siteUrl}/_layouts/15/sharedialog.aspx?listId={listId}&listItemId={itemId}&…` (in an iframe) | None (SharePoint page) |

- Messages from the share page (dismiss and resize) are only handled when the page has the
  same origin as the host page. Use the control on pages served from the same SharePoint
  host as `siteUrl`.

## Props

### `ShareDialog`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `isOpen` | `boolean` | — | **Required.** Shows the dialog and loads the share page. |
| `options` | `{ siteUrl?: string; listId?: string; itemId?: string \| number; name?: string }` | — | **Required.** Item to share. See the table below. |
| `onClose` | `() => void` | — | **Required.** Called when the dialog is dismissed or the share page closes. |

### `options`

| Property | Type | Description |
| --- | --- | --- |
| `siteUrl` | `string` | Absolute URL of the site that owns the item. |
| `listId` | `string` | GUID of the list or library that owns the item. |
| `itemId` | `string \| number` | Id of the list item. |
| `name` | `string` | Item name passed to the share page. |
