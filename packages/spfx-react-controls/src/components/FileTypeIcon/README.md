# FileTypeIcon

Shows the modern Microsoft 365 file type icon for a file, an extension, or an
item such as a folder, list, or news post. It uses the full Fluent UI file type
icon set (`@fluentui/react-file-type-icons`): 94 icons covering 531 file
extensions, the same icons used by OneDrive, SharePoint, and Teams.

## Features

- Picks the icon from a file name, path, or URL (query strings and hashes are ignored)
- Any of the 94 icons by name, including items without an extension, such as
  `folder`, `sharedfolder`, `splist`, `sponews`, `loopworkspace`, `planner`, and
  `pbidashboard`
- Unknown or missing extensions show the generic file icon
- All Fluent sizes: 16, 20, 24, 32, 40, 48, 64, and 96 pixels
- Sharp SVG artwork at every display scale, including dedicated 1.5x artwork at 150%
- Accepts every `img` attribute and event (`onClick`, `onDoubleClick`, `title`, `loading`, and more)
- Utilities to get the icon name or URL without rendering the control

## Usage

```tsx
import { FileTypeIcon } from '@spteck/spfx-react-controls';

<FileTypeIcon path="https://contoso.sharepoint.com/Shared Documents/Budget.xlsx" />
<FileTypeIcon extension="pptx" size={48} />
<FileTypeIcon iconName="folder" size={32} />
<FileTypeIcon iconName="pbidashboard" size={96} alt="Sales dashboard" />
```

The icon is chosen from `iconName`, then `extension`, then `path`.

### Accessibility

The `alt` text defaults to the file extension (for example `xlsx`) or the icon
name. Pass a better description when the icon is the only content, or `alt=""`
when the file name is shown next to it.

```tsx
<FileTypeIcon path={file.name} size={20} alt="" />
```

## Utilities

```ts
import {
  FILE_TYPE_ICONS,
  getFileTypeIconName,
  getFileTypeIconUrl,
} from '@spteck/spfx-react-controls';

getFileTypeIconName({ path: 'Contract.pdf' }); // "pdf"
getFileTypeIconUrl({ extension: 'docx', size: 48 }); // ".../item-types/48/docx.svg"
FILE_TYPE_ICONS; // [{ name: "accdb", extensions: ["accdb", "mdb"] }, ...]
```

## Hosting

Icons are loaded as images from Microsoft's Fluent CDN
(`FILE_TYPE_ICON_CDN_BASE_URL`). SharePoint's Content Security Policy only
restricts scripts, so no tenant configuration is needed. To self-host, copy the
`item-types` folders (for example `48/docx.svg` and `48_1.5x/docx.svg`) and set
`baseUrl` to their location.

Extensions follow Microsoft 365. For example, `.ts` shows the video icon
(MPEG transport stream), as in OneDrive.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `path` | `string` | | File name, path, or URL. The icon is picked from its extension. |
| `extension` | `string` | | File extension, with or without the leading dot. Takes precedence over `path`. |
| `iconName` | `FileTypeIconName` | | A specific icon. Takes precedence over `extension` and `path`. |
| `size` | `16 \| 20 \| 24 \| 32 \| 40 \| 48 \| 64 \| 96` | `16` | Icon size in pixels. |
| `baseUrl` | `string` | Fluent CDN | URL of the `item-types` folder. |
| `alt` | `string` | Extension or icon name | Accessible text. |
| ...`img` props | | | `className`, `style`, `title`, `loading`, `onClick`, and every other `img` attribute. |

## Migrating from PnP FileTypeIcon

| PnP | FileTypeIcon |
| --- | --- |
| `type={IconType.font}` / `type={IconType.image}` | Not needed. Always the modern SVG icon. |
| `path` | `path` |
| `size={ImageSize.small}` / `normal` / `medium` / `large` | `size={16}` / `20` / `48` / `96` |
| `application={ApplicationType.Word}` | `iconName="docx"` |
| `ApplicationType.Excel` / `CSV` | `iconName="xlsx"` / `"csv"` |
| `ApplicationType.PowerPoint` / `OneNote` | `iconName="pptx"` / `"one"` |
| `ApplicationType.Access` / `Project` / `Publisher` / `Visio` | `iconName="accdb"` / `"mpp"` / `"pub"` / `"vsdx"` |
| `ApplicationType.PDF` / `Mail` / `Image` / `HTML` | `iconName="pdf"` / `"email"` / `"photo"` / `"html"` |
| `ApplicationType.Code` / `CSS` / `SASS` | `iconName="code"` |
| `ApplicationType.ASPX` | `iconName="spo"` |
| `ApplicationType.PowerApps` | No Fluent icon. Shows `genericfile`. |
| `onClick`, `onDoubleClick`, `onMouseEnter`, `onMouseLeave`, `onMouseOver`, `onMouseUp` | Same props |
