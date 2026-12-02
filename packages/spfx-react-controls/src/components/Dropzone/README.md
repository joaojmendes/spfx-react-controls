# Dropzone

A drag-and-drop file area built on [`react-dropzone`](https://react-dropzone.js.org) and
styled with Fluent UI 9 tokens. Users drop files or click to pick them; the control filters
them by type, size, and count. `DropzoneFullScreen` shows the same drop target as a
full-window overlay when files are dragged into the page.

## Features

- Accept and reject files by MIME type, maximum size, maximum count, or a custom validator.
- `Dropzone.Idle`, `Dropzone.Accept`, and `Dropzone.Reject` render content for each drag state.
- Loading overlay with a Fluent UI `Spinner`, and a disabled state.
- Opens the file dialog on click or `Space` / `Enter`, or from code through `openRef`.
- Outline or filled appearance and a custom border radius.
- MIME type constants for images, PDF, Word, Excel, PowerPoint, and more.
- Labels come from the library localization strings and fall back to English.

## Usage

```tsx
import * as React from 'react';
import { ArrowUploadRegular } from '@fluentui/react-icons';
import { Dropzone, Stack, TypographyControl, MS_WORD_MIME_TYPE, PDF_MIME_TYPE } from '@spteck/spfx-react-controls';
import type { FileWithPath } from '@spteck/spfx-react-controls';

export const ContractUpload: React.FC = () => {
  const [uploading, setUploading] = React.useState(false);

  const handleDrop = async (files: FileWithPath[]): Promise<void> => {
    setUploading(true);
    try {
      await uploadToContracts(files); // your upload to the Contoso "Contracts" library
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dropzone
      onDrop={(files) => void handleDrop(files)}
      onReject={(rejections) => console.warn(rejections)}
      accept={[...PDF_MIME_TYPE, ...MS_WORD_MIME_TYPE]}
      maxSize={10 * 1024 * 1024}
      maxFiles={5}
      loading={uploading}
      aria-label="Upload contracts"
    >
      <Dropzone.Idle>
        <Stack direction="vertical" gap="s" alignItems="center">
          <ArrowUploadRegular style={{ fontSize: 48 }} />
          <TypographyControl>Drag PDF or Word files here, or click to select</TypographyControl>
        </Stack>
      </Dropzone.Idle>
      <Dropzone.Accept>
        <TypographyControl>Drop to upload</TypographyControl>
      </Dropzone.Accept>
      <Dropzone.Reject>
        <TypographyControl>Only PDF and Word files up to 10 MB</TypographyControl>
      </Dropzone.Reject>
    </Dropzone>
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/dropzone`.

### Opening the file dialog from a button

```tsx
import { Button } from '@fluentui/react-components';

const openRef = React.useRef<() => void>();

<>
  <Dropzone onDrop={handleFiles} openRef={openRef} activateOnClick={false}>
    <Dropzone.Idle>Drop files here</Dropzone.Idle>
  </Dropzone>
  <Button onClick={() => openRef.current?.()}>Browse files</Button>
</>;
```

### Full-screen drop target

```tsx
import { Dropzone, DropzoneFullScreen, IMAGE_MIME_TYPE } from '@spteck/spfx-react-controls';

<DropzoneFullScreen onDrop={handleImages} accept={IMAGE_MIME_TYPE}>
  <Dropzone.Idle>Drop images anywhere to add them to the gallery</Dropzone.Idle>
  <Dropzone.Reject>Only images are accepted</Dropzone.Reject>
</DropzoneFullScreen>;
```

The overlay is rendered in a portal only while files are dragged over the page. Clicking it
does not open the file dialog.

## Props

### `Dropzone`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `onDrop` | `(files: FileWithPath[]) => void` | — | **Required.** Called with the accepted files. |
| `onDropAny` | `(files: FileWithPath[], fileRejections: FileRejection[]) => void` | — | Called on every drop or selection with accepted and rejected files. |
| `onReject` | `(fileRejections: FileRejection[]) => void` | — | Called with the files that failed the restrictions. |
| `accept` | `Accept \| string[]` | All types | Accepted types, as a `react-dropzone` `Accept` object (`{ 'image/*': ['.png'] }`) or an array of MIME types. |
| `multiple` | `boolean` | `true` | Allows more than one file. |
| `maxSize` | `number` | `Infinity` | Maximum file size in bytes. |
| `maxFiles` | `number` | — | Maximum number of files per drop or selection. |
| `name` | `string` | — | `name` of the internal file input, for form submission. |
| `disabled` | `boolean` | `false` | Disables the dropzone. |
| `loading` | `boolean` | `false` | Shows a loading overlay and disables the dropzone. |
| `openRef` | `React.RefObject<(() => void) \| undefined>` | — | Receives a function that opens the file dialog. |
| `activateOnClick` | `boolean` | `true` | Opens the file dialog on click. |
| `activateOnDrag` | `boolean` | `true` | Enables drag and drop. |
| `activateOnKeyboard` | `boolean` | `true` | Opens the file dialog with `Space` or `Enter`. |
| `dragEventsBubbling` | `boolean` | `true` | When `false`, drag events do not propagate to parent elements. |
| `onDragEnter` | `(event: React.DragEvent<HTMLElement>) => void` | — | Called on `dragenter`. |
| `onDragLeave` | `(event: React.DragEvent<HTMLElement>) => void` | — | Called on `dragleave`. |
| `onDragOver` | `(event: React.DragEvent<HTMLElement>) => void` | — | Called on `dragover`. |
| `onFileDialogCancel` | `() => void` | — | Called when the file dialog is closed without a selection. |
| `onFileDialogOpen` | `() => void` | — | Called when the file dialog opens. |
| `preventDropOnDocument` | `boolean` | `true` | Prevents files dropped outside the dropzone from opening in the browser. |
| `useFsAccessApi` | `boolean` | `true` | Uses the File System Access API for the file dialog when available. |
| `getFilesFromEvent` | `(event: DropEvent) => Promise<Array<File \| DataTransferItem>>` | — | Custom file extraction. |
| `validator` | `<T extends File>(file: T) => FileError \| FileError[] \| null` | — | Custom validation. Return `null` when the file is valid. |
| `enablePointerEvents` | `boolean` | `false` | Enables pointer events on the inner content. |
| `spinnerProps` | `Partial<SpinnerProps>` | — | Props for the loading `Spinner`. |
| `inputProps` | `React.InputHTMLAttributes<HTMLInputElement>` | — | Props for the internal file input. |
| `appearance` | `'outline' \| 'filled'` | `'outline'` | Visual appearance. |
| `borderRadius` | `string` | — | Border radius of the dropzone. |
| `aria-label` | `string` | `'Drop files here or click to select'` | Accessible label. Defaults to the localized string. |
| `className` | `string` | — | Class name on the root element. |
| `styles` | `React.CSSProperties` | — | Inline style on the root element. |
| `children` | `React.ReactNode` | — | Content of the dropzone. |
| `ref` | `React.Ref<HTMLDivElement>` | — | Ref to the root element. |

### `Dropzone.Idle`, `Dropzone.Accept`, and `Dropzone.Reject`

Also exported as `DropzoneIdle`, `DropzoneAccept`, and `DropzoneReject`. Each renders its
children only in one state: no file is being dragged (`Idle`), the dragged files are
accepted (`Accept`), or at least one is rejected (`Reject`). They must be used inside a
`Dropzone` or `DropzoneFullScreen`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | **Required.** Content for the state. |

### `DropzoneFullScreen`

Accepts every `Dropzone` prop except `activateOnClick`, plus:

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `active` | `boolean` | `true` | Listens for files dragged over the document. |
| `zIndex` | `React.CSSProperties['zIndex']` | `9999` | Z-index of the overlay. |

## MIME type constants

| Export | Contents |
| --- | --- |
| `MIME_TYPES` | Map of extensions to MIME types: `png`, `gif`, `jpeg`, `svg`, `webp`, `avif`, `heic`, `heif`, `mp4`, `zip`, `rar`, `7z`, `csv`, `pdf`, `doc`, `docx`, `xls`, `xlsx`, `ppt`, `pptx`, `exe`. |
| `IMAGE_MIME_TYPE` | PNG, GIF, JPEG, SVG, WebP, AVIF, HEIC, and HEIF. |
| `PDF_MIME_TYPE` | PDF. |
| `MS_WORD_MIME_TYPE` | DOC and DOCX. |
| `MS_EXCEL_MIME_TYPE` | XLS and XLSX. |
| `MS_POWERPOINT_MIME_TYPE` | PPT and PPTX. |
| `EXE_MIME_TYPE` | Windows executables. |

`Accept`, `FileError`, `FileRejection`, `FileWithPath`, and `DropEvent` are re-exported from
`react-dropzone`. `useDropzoneContext()` returns the current `{ accept, reject, idle }` state
inside a dropzone.
