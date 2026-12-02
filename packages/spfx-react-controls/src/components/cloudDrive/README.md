# CloudDrive

A cloud drive summary card: the drive name and owner, a storage usage chart, and
an **Open Drive** action. It is provider-agnostic — pass any drive that matches
`ICloudDriveInfo` (OneDrive, Google Drive, Dropbox, Box, or a SharePoint
document library).

## Features

- Shows the drive name, owner, and provider.
- Renders a storage chart from the drive `quota` (used, remaining, total).
- Built-in loading skeleton and error state with retry.
- Optional custom open action; falls back to `window.open(driveInfo.webUrl)`.

## Usage

```tsx
import * as React from 'react';
import { CloudDrive } from '@spteck/spfx-react-controls';
import type { ICloudDriveInfo } from '@spteck/spfx-react-controls';

export const MyDrive: React.FC<{ drive: ICloudDriveInfo }> = ({ drive }) => (
  <CloudDrive driveInfo={drive} onOpen={() => window.open(drive.webUrl, '_blank')} />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/cloud-drive`.

## Requirements

- No SPFx context is required. The control renders whatever `driveInfo` you pass.
- Load the drive yourself (for example with `useGraphAPI` and `/me/drive`) and map
  it to `ICloudDriveInfo`.

## Props

### `CloudDrive`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `driveInfo` | `ICloudDriveInfo \| null` | — | Drive information to display. |
| `isLoading` | `boolean` | `false` | When `true` and `driveInfo` is absent, renders skeleton placeholders. |
| `error` | `string` | — | Error message shown in place of the component. |
| `onRetry` | `() => void` | — | Called when the user clicks **Retry** in the error state. |
| `onOpen` | `() => void` | opens `driveInfo.webUrl` | Called when the user clicks **Open Drive**. |
| `openLabel` | `string` | `'Open Drive'` | Label for the open action button. |
| `theme` | `Theme` | — | Fluent UI theme forwarded to the storage chart. |
| `className` | `string` | — | Extra class on the root element. |

### `ICloudDriveInfo`

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | **Required.** Drive identifier from the provider API. |
| `name` | `string` | **Required.** Human-readable drive name. |
| `driveType` | `string` | **Required.** Drive type (for example `personal`, `business`, `documentLibrary`). |
| `provider` | `string` | Provider slug (for example `onedrive`, `googledrive`). |
| `owner` | `{ user?: { displayName: string; email: string } }` | Owner information. |
| `quota` | `{ deleted: number; remaining: number; state: string; total: number; used: number }` | Storage quota in bytes. |
| `webUrl` | `string` | URL to open the drive in the provider's web interface. |
| `createdDateTime` | `string` | ISO 8601 creation timestamp. |
| `lastModifiedDateTime` | `string` | ISO 8601 last-modified timestamp. |

### `CloudDriveSkeleton`

Renders the loading placeholder used by `CloudDrive`. Exported for custom layouts.
