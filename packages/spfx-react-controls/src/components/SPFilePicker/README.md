# SPFilePicker

Renders a button that opens the Microsoft-hosted SharePoint and OneDrive File Picker (v8)
in a modal dialog or a popup window, and returns the picked items through `onPicked`. Use
it to let users choose existing files or folders from SharePoint or OneDrive.

## Features

- Default "Select from SharePoint" button, or any custom `trigger` element.
- Hosts the picker in a Fluent UI dialog (`iframe` target) or a popup window (`window` target).
- Single or multiple selection, files, folders, or both, and an optional extension filter.
- Token authentication (default) through the SPFx `AadTokenProviderFactory` or a custom
  `getToken` resolver; cookie authentication for pages hosted on SharePoint.
- `onCancel` and `onError` callbacks for closed pickers and failed launches.
- `useSPFilePicker` hook that runs the same workflow behind a custom surface.

## Usage

```tsx
import * as React from 'react';
import { SPFilePicker, type ISPFilePickerItem } from '@spteck/spfx-react-controls';

export const ContractPicker: React.FC = () => {
  const [files, setFiles] = React.useState<ISPFilePickerItem[]>([]);

  return (
    <>
      <SPFilePicker
        selectionMode="multiple"
        fileTypes={['docx', 'pdf']}
        onPicked={setFiles}
      />
      <ul>
        {files.map((file) => (
          <li key={file.id}>{file.name}</li>
        ))}
      </ul>
    </>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/sp-file-picker`.

The picker returns `id`, `parentReference.driveId`, and `@sharePoint.endpoint` for every
item; other properties depend on the item. Build a drive item URL with
`` `${item['@sharePoint.endpoint']}/drives/${item.parentReference?.driveId}/items/${item.id}` ``.

### Another site, OneDrive, or a custom trigger

```tsx
import { Button } from '@fluentui/react-components';
import { FolderOpenRegular } from '@fluentui/react-icons';

<SPFilePicker
  baseUrl="https://contoso-my.sharepoint.com"
  entry={{ oneDrive: {} }}
  itemsMode="folders"
  target="window"
  trigger={<Button icon={<FolderOpenRegular />}>Choose a folder</Button>}
  onPicked={(items) => console.info(items)}
  onCancel={() => console.info('Picker closed')}
  onError={(error) => console.error(error.code, error.message)}
/>;
```

The trigger receives an `onClick` handler that opens the picker, the merged `className`,
and `aria-disabled` when `disabled` is set. Its own `onClick` runs first; calling
`event.preventDefault()` there keeps the picker closed.

### Custom surface with `useSPFilePicker`

The hook builds the picker configuration, loads the picker page, and handles the
`authenticate`, `pick`, and `close` commands. For the `iframe` target, render the iframe
while `isOpen` is `true`.

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { useSPFilePicker } from '@spteck/spfx-react-controls';

export const InlinePicker: React.FC = () => {
  const { isOpen, isLoading, iframeRef, open, markLoaded } = useSPFilePicker({
    baseUrl: 'https://contoso.sharepoint.com/sites/legal',
    selectionMode: 'single',
    onPicked: (items) => console.info(items),
  });

  return (
    <>
      <Button onClick={open}>Pick a contract</Button>
      {isOpen && (
        <div style={{ position: 'relative', height: 680 }}>
          {isLoading && <span>Loading…</span>}
          <iframe
            ref={iframeRef}
            title="Select a file"
            onLoad={markLoaded}
            style={{ width: '100%', height: '100%', border: 0 }}
          />
        </div>
      )}
    </>
  );
};
```

The hook accepts the picker options of the component (`baseUrl`, `entry`,
`selectionMode`, `itemsMode`, `fileTypes`, `locale`, `authMode`, `app`, `scenario`, `raw`,
`target`, `getToken`, `onPicked`, `onCancel`, and `onError`), with `baseUrl` required. It
returns `isOpen`, `isLoading`, `error`, `iframeRef`, `open`, `close`, and `markLoaded`.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md))
  unless you pass `baseUrl` and either `getToken` or `authMode="cookie"`. The provider
  context supplies the default `baseUrl` (`pageContext.web.absoluteUrl`) and the token
  provider.
- The picker page is hosted by Microsoft at `{baseUrl}/_layouts/15/FilePicker.aspx`.
- In token mode the picker needs a SharePoint access token, not a Microsoft Graph token.
  Without `getToken`, the control requests it from the SPFx token provider for the origin
  of the requested resource (for example `https://contoso.sharepoint.com`). In SPFx,
  request the permission for the `Office 365 SharePoint Online` resource in
  `package-solution.json`.

| Request | Delegated permission |
| --- | --- |
| `POST {baseUrl}/_layouts/15/FilePicker.aspx` with a SharePoint access token (`authMode="token"`, default) | SharePoint `MyFiles.Read`. Uploading files or creating folders inside the picker needs `MyFiles.Write`. |
| `GET {baseUrl}/_layouts/15/FilePicker.aspx?auth=none` (`authMode="cookie"`) | None. Uses the signed-in user's SharePoint session. |

- Cookie mode only works when the host page is served from a Microsoft first-party domain,
  such as an SPFx web part on `*.sharepoint.com`, because SharePoint blocks framing from
  other origins. Use token mode for other hosts, such as `localhost`.
- The picker always runs with delegated permissions, so users only see files and folders
  they can already access.

## Props

### `SPFilePicker`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onPicked` | `(items: ISPFilePickerItem[]) => void` | — | **Required.** Called with the picked items when the user confirms a selection. |
| `baseUrl` | `string` | `pageContext.web.absoluteUrl` | SharePoint web URL used as the picker host, for example `https://contoso.sharepoint.com/sites/legal` or `https://contoso-my.sharepoint.com`. |
| `entry` | `ISPFilePickerEntry` | `{ sharePoint: {} }` | Picker entry point. Supply only one of `oneDrive`, `sharePoint`, or `site`. |
| `selectionMode` | `'single' \| 'multiple' \| 'pick'` | `'single'` | Selection mode passed to the picker. |
| `itemsMode` | `'files' \| 'folders' \| 'all'` | `'files'` | Kind of items that can be picked. |
| `fileTypes` | `string[]` | — | Allowed file extensions without the dot, for example `['docx', 'pdf']`. All types when omitted. |
| `locale` | `string` | `'en-us'` | Locale of the picker UI. |
| `authMode` | `'token' \| 'cookie'` | `'token'` | Authentication mode. See [Requirements](#requirements). |
| `app` | `string` | — | Hosting app identifier sent as the `app` query string parameter. |
| `scenario` | `string` | — | Picker scenario sent as the `scenario` query string parameter. |
| `raw` | `Partial<ISPFilePickerRawConfiguration>` | — | Advanced v8 configuration. Its top-level keys replace the generated ones. |
| `target` | `'iframe' \| 'window'` | `'iframe'` | Hosts the picker in a modal dialog or a 1080 × 680 popup window. |
| `getToken` | `(resource: string) => Promise<string>` | — | Returns a SharePoint access token for the requested resource. Replaces the SPFx token provider. |
| `onCancel` | `() => void` | — | Called when the picker is closed without a selection. |
| `onError` | `(error: ISPFilePickerError) => void` | — | Called when the picker workflow fails. |
| `trigger` | `ReactElement<ISPFilePickerTriggerProps>` | — | Custom trigger element that replaces the default button. |
| `buttonText` | `string` | localized (`Select from SharePoint`) | Text of the default trigger button. |
| `dialogTitle` | `string` | localized (`Select a file`) | Accessible title of the picker iframe. |
| `disabled` | `boolean` | `false` | Disables the trigger. The default button is also disabled while no `baseUrl` is available. |
| `dialogWidth` | `number` | `1080` | Dialog width in pixels (`iframe` target). |
| `dialogHeight` | `number` | `680` | Dialog and iframe height in pixels (`iframe` target). |
| `className` | `string` | — | Extra class applied to the trigger element. |

## Types

### `ISPFilePickerItem`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Drive item id. |
| `name` | `string` | Item name, when returned. |
| `webUrl` | `string` | Item URL, when returned. |
| `webDavUrl` | `string` | WebDAV URL, when returned. |
| `size` | `number` | Size in bytes, when returned. |
| `parentReference` | `{ driveId?: string }` | Parent reference with the drive id. |
| `@sharePoint.endpoint` | `string` | SharePoint API endpoint used to build drive item URLs. |

The type also allows any other property returned by the picker.

### `ISPFilePickerError`

`{ code: string; message: string }`. Codes raised by the control:

| Code | Raised when |
| --- | --- |
| `missingBaseUrl` | The picker opens without a `baseUrl`. |
| `popupBlocked` | The browser blocks the popup window (`window` target). |
| `launchFailed` | Loading the picker page fails, for example when no token is available. |
| `initializeTimeout` | The picker does not initialize within 15 seconds. |
| `unableToObtainToken` | A token requested by the picker cannot be resolved. |
| `unusableItem` | `onPicked` throws while handling the picked items. |
| `messageHandlingFailed` | A message from the picker cannot be handled. |
